package server

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"slices"
	"strconv"
	"strings"
	"testing"

	"github.com/Autumn-27/artex/db"
)

func TestExplorationGraphMetadataOnlyPG(t *testing.T) {
	dsn, _, err := db.DSN()
	if err != nil {
		db.SkipPGUnavailable(t, err)
	}
	d, err := db.Open(dsn)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = d.Close() })
	createTask := func(sources ...int64) *db.Task {
		t.Helper()
		task, err := d.CreateTaskWithOptions("Graph fixture", "Graph fixture", db.TaskCreateOptions{SourceTaskIDs: sources})
		if err != nil {
			t.Fatal(err)
		}
		t.Cleanup(func() {
			if err := d.DeleteTask(task.ID); err != nil {
				t.Error(err)
			}
		})
		return task
	}
	source := createTask()
	current := createTask(source.ID)
	store := d.Exploration(current.ExplorationID)
	sourceStore := d.Exploration(source.ExplorationID)
	const payloadMarker = "graph-private-fixture"
	const originMarker = "graph-origin-fixture"
	addNode := func(s *db.ExplorationStore, kind, state string, members ...int64) int64 {
		t.Helper()
		payload := map[string]any{"summary": payloadMarker, "provenance": "unverified"}
		if kind == db.KindDigest {
			// One member has no edge in the response, as can happen with a bounded graph snapshot.
			payload["member_ids"] = map[string][]int64{"facts": members}
		}
		nodeID, err := s.AddNode(kind, payload, 4, state, originMarker, nil)
		if err != nil {
			t.Fatal(err)
		}
		return nodeID
	}
	fact := addNode(store, db.KindFact, "confirmed")
	digest := addNode(store, db.KindDigest, "active", fact, 999999999)
	inherited := addNode(sourceStore, db.KindFact, "confirmed")
	if err := store.Link(digest, db.RelCovers, fact); err != nil {
		t.Fatal(err)
	}
	id := strconv.FormatInt(current.ID, 10)
	s := &Server{m: &Manager{pg: d, tasks: map[string]*Task{id: {ID: id, Store: store}}}, jwtKey: []byte("graph-fixture-key")}
	h := s.Handler()
	token, err := signJWT(s.jwtKey)
	if err != nil {
		t.Fatal(err)
	}
	send := func(task, credential string) *httptest.ResponseRecorder {
		req := httptest.NewRequest(http.MethodGet, "/api/exploration/graph?task="+task, nil)
		if credential != "" {
			req.Header.Set("Authorization", "Bearer "+credential)
		}
		rec := httptest.NewRecorder()
		h.ServeHTTP(rec, req)
		return rec
	}
	if rec := send(id, ""); rec.Code != http.StatusUnauthorized {
		t.Fatalf("unauthenticated status = %d, want 401", rec.Code)
	}
	if rec := send("999999999", token); rec.Code != http.StatusOK || strings.TrimSpace(rec.Body.String()) != `{"edges":[],"nodes":[]}` {
		t.Fatalf("missing task response: %d %s", rec.Code, rec.Body)
	}
	rec := send(id, token)
	if rec.Code != http.StatusOK || rec.Header().Get("Content-Type") != "application/json" {
		t.Fatalf("graph response: %d %s", rec.Code, rec.Body)
	}
	var graph struct {
		Nodes []map[string]any `json:"nodes"`
		Edges []EdgeDTO        `json:"edges"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &graph); err != nil {
		t.Fatal(err)
	}
	for _, marker := range []string{payloadMarker, originMarker} {
		if strings.Contains(rec.Body.String(), marker) {
			t.Errorf("graph response contains private fixture marker %q", marker)
		}
	}
	byID := make(map[string]map[string]any)
	for _, n := range graph.Nodes {
		for k := range n {
			if !slices.Contains([]string{"id", "type", "state", "priority", "ts", "source_task_id", "inherited", "unverified", "member_count"}, k) {
				t.Errorf("graph node contains unexpected field %q", k)
			}
		}
		nodeID, _ := n["id"].(string)
		byID[nodeID] = n
	}
	if n := byID[i64s(fact)]; n["type"] != "fact" || n["state"] != "confirmed" || n["priority"] != float64(4) || n["unverified"] != true || n["ts"] == "" || n["ts"] == nil {
		t.Errorf("local fact metadata missing: %v", n)
	}
	if n := byID[i64s(digest)]; n["type"] != "digest" || n["state"] != "active" || n["member_count"] != float64(2) {
		t.Errorf("digest metadata missing: %v", n)
	}
	if n := byID[i64s(inherited)]; n["inherited"] != true || n["source_task_id"] != strconv.FormatInt(source.ID, 10) || n["unverified"] != true {
		t.Errorf("inherited fact metadata missing: %v", n)
	}
	if !slices.Contains(graph.Edges, EdgeDTO{Src: i64s(digest), Dst: i64s(fact), Rel: "covers"}) {
		t.Errorf("digest membership edge missing: %v", graph.Edges)
	}
}
