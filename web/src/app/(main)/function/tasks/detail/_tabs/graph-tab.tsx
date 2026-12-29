"use client";

import * as React from "react";

import { digestMemberIds, ExplorationGraph } from "@/components/exploration-graph";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api";
import { isUnverifiedFact } from "@/lib/dreamer";
import { setVisibleInterval } from "@/lib/polling";
import type { Edge, ExplorationGraphNode, TaskNode } from "@/lib/types";

function graphMetadata(
  node: ExplorationGraphNode & Partial<Pick<TaskNode, "origin" | "payload">>,
): ExplorationGraphNode {
  const { id, type, state, priority, ts, source_task_id, inherited, origin, payload } = node;
  return {
    id,
    type,
    state,
    priority,
    ts,
    source_task_id,
    inherited,
    unverified:
      node.unverified ??
      (isUnverifiedFact({ id, type, state, priority, ts, origin: origin ?? "", payload }) || undefined),
    member_count: node.member_count ?? (digestMemberIds({ type, payload }).length || undefined),
  };
}

export function GraphTab({ taskId }: { taskId: string }) {
  const [nodes, setNodes] = React.useState<ExplorationGraphNode[]>([]);
  const [edges, setEdges] = React.useState<Edge[]>([]);
  // Signature of the previous graph data: polling skips setState on identical data to avoid
  // rebuilding the whole graph (so dragging is not jarred by the 20s poll). Only render-affecting fields count.
  const sigRef = React.useRef("");

  React.useEffect(() => {
    let cancelled = false;
    sigRef.current = ""; // task switch: force the next refresh
    const load = () => {
      api
        .explorationGraph(taskId)
        .then((g) => {
          if (cancelled) return;
          // Keep the tab metadata-only even if an older backend returns full nodes.
          const ns = (g.nodes ?? []).map(graphMetadata);
          const es = g.edges ?? [];
          const sig = JSON.stringify([ns, es.map((e) => [e.src, e.dst, e.rel])]);
          if (sig === sigRef.current) return; // unchanged → do not rebuild
          sigRef.current = sig;
          setNodes(ns);
          setEdges(es);
        })
        .catch(() => {
          /* keep last good data */
        });
    };
    load();
    const stopPolling = setVisibleInterval(load, 20000);
    return () => {
      cancelled = true;
      stopPolling();
    };
  }, [taskId]);

  return (
    <Card>
      <CardContent className="p-0">
        <ExplorationGraph nodes={nodes} edges={edges} taskId={taskId} className="h-[72vh]" />
      </CardContent>
    </Card>
  );
}
