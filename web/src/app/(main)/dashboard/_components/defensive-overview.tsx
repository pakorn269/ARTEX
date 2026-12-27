"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

import { ReadErrorNotice } from "@/components/read-error-notice";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { t } from "@/i18n";
import { api } from "@/lib/api";
import { formatShortDateTime } from "@/lib/format";
import { POLL } from "@/lib/query/client";
import { queryKeys } from "@/lib/query/keys";
import { approvalActorLabels, retestStatusLabels, retestVerdictLabels } from "@/lib/status";
import type { FindingQuery } from "@/lib/types";

function FindingReviewHistory({ findingId }: { findingId: string }) {
  const history = useQuery({
    queryKey: queryKeys.findingRetests(findingId),
    queryFn: () => api.findingRetests(findingId),
    refetchInterval: 15_000,
    ...POLL,
  });

  return (
    <div className="mt-2 rounded-md border bg-muted/30 p-2 text-xs">
      {history.isError && <ReadErrorNotice error={history.error} onRetry={() => void history.refetch()} />}
      {history.isPending && <p role="status">{t("Loading…")}</p>}
      {history.isSuccess && history.data.length === 0 && <p>{t("No retest records")}</p>}
      {!!history.data?.length && (
        <ol className="space-y-1.5">
          {history.data.slice(0, 3).map((row) => {
            const ts = row.finished_at ?? row.created_at;
            return (
              <li key={row.id} className="flex flex-wrap items-center justify-between gap-x-3">
                <span>
                  {row.status === "completed" && row.verdict
                    ? retestVerdictLabels[row.verdict]
                    : retestStatusLabels[row.status]}
                </span>
                <time className="text-muted-foreground" dateTime={ts}>
                  {formatShortDateTime(ts, { year: true, seconds: false })}
                </time>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

function RemediationOverview({ company }: { company?: string }) {
  const [expanded, setExpanded] = useState<string>();
  const filters: FindingQuery = { company, page: 1, pageSize: 6, sort: "time" };
  const findings = useQuery({
    queryKey: queryKeys.findingsPage(filters),
    queryFn: () => api.findingsPage(filters),
    refetchInterval: 15_000,
    ...POLL,
  });

  return (
    <Card className="min-w-0 gap-3">
      <CardHeader>
        <CardTitle role="heading" aria-level={2}>{t("Remediation status")}</CardTitle>
        <CardDescription>{t("Recent findings")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {findings.isError && <ReadErrorNotice error={findings.error} onRetry={() => void findings.refetch()} />}
        {findings.isPending && <p role="status" className="text-sm text-muted-foreground">{t("Loading…")}</p>}
        {findings.isSuccess && findings.data.items.length === 0 && (
          <p className="text-sm text-muted-foreground">{t("No findings")}</p>
        )}
        {!!findings.data?.items.length && (
          <ul className="divide-y">
            {findings.data.items.map((finding) => {
              const id = finding.finding_id;
              const name = finding.name || finding.vulnclass;
              const open = !!id && expanded === id;
              return (
                <li key={id ?? finding.id} className="py-2">
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
                    <div className="min-w-0 grow basis-40 wrap-anywhere text-sm font-medium">
                      {id ? (
                        <Link className="hover:underline" href={`/function/findings/detail?id=${encodeURIComponent(id)}`}>
                          {name}
                        </Link>
                      ) : name}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <StatusBadge domain="severity" value={finding.severity} />
                      <StatusBadge domain="finding" value={finding.status} />
                    </div>
                  </div>
                  {id && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      className="mt-1"
                      aria-expanded={open}
                      onClick={() => setExpanded(open ? undefined : id)}
                    >
                      {t("Retest history")}
                    </Button>
                  )}
                  {id && open && <FindingReviewHistory findingId={id} />}
                </li>
              );
            })}
          </ul>
        )}
        <Link href="/function/findings" className="text-sm font-medium text-primary hover:underline">
          {t("Findings")}
        </Link>
      </CardContent>
    </Card>
  );
}

function ApprovalOverview() {
  const reviews = useQuery({
    queryKey: ["approvalHistorySummary"],
    queryFn: api.approvalHistorySummary,
    refetchInterval: 15_000,
    ...POLL,
  });

  return (
    <Card className="min-w-0 gap-3">
      <CardHeader>
        <CardTitle role="heading" aria-level={2}>{t("Approval Records")}</CardTitle>
        <CardDescription>{t("Recent approvals across all companies")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {reviews.isError && <ReadErrorNotice error={reviews.error} onRetry={() => void reviews.refetch()} />}
        {reviews.isPending && <p role="status" className="text-sm text-muted-foreground">{t("Loading…")}</p>}
        {reviews.isSuccess && reviews.data.length === 0 && (
          <p className="text-sm text-muted-foreground">{t("No approval records")}</p>
        )}
        {!!reviews.data?.length && (
          <ol className="divide-y">
            {reviews.data.map((review) => {
              const pending = review.status === "pending";
              const ts = pending ? review.created_at : review.decided_at;
              const actor = review.decided_by
                ? approvalActorLabels[review.decided_by] ?? t("Not recorded")
                : t("Legacy");
              return (
                <li key={review.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 py-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium">#{review.id}</span>
                    <StatusBadge domain="approval" value={review.status} />
                    {!pending && (
                      <span className="text-xs text-muted-foreground" aria-label={`${t("Decided by")} ${actor}`}>
                        {actor}
                      </span>
                    )}
                  </div>
                  {ts && (
                    <time className="text-xs text-muted-foreground" dateTime={ts}>
                      {pending ? t("Requested at") : t("Decided at")}{" "}
                      {formatShortDateTime(ts, { year: true, seconds: false })}
                    </time>
                  )}
                </li>
              );
            })}
          </ol>
        )}
        <Link href="/system/intercept/approvals" className="text-sm font-medium text-primary hover:underline">
          {t("View audit records")}
        </Link>
      </CardContent>
    </Card>
  );
}

export function DefensiveOverview({ company }: { company?: string }) {
  return (
    <section className="grid min-w-0 gap-3 lg:grid-cols-2">
      <RemediationOverview key={company ?? "all"} company={company} />
      <ApprovalOverview />
    </section>
  );
}
