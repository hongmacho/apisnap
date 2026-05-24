"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Snapshot } from "@/lib/schema";
import { diffLines, formatJson, DiffLine } from "@/lib/diff";

export default function DiffPage() {
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [leftId, setLeftId] = useState<string>("");
  const [rightId, setRightId] = useState<string>("");
  const [diff, setDiff] = useState<DiffLine[] | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/snapshots");
      const json = await res.json();
      if (json.success) {
        setSnapshots(json.data);
        if (json.data.length >= 2) {
          setLeftId(String(json.data[1].id));
          setRightId(String(json.data[0].id));
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function computeDiff() {
    const left = snapshots.find((s) => String(s.id) === leftId);
    const right = snapshots.find((s) => String(s.id) === rightId);
    if (!left || !right) return;
    setDiff(diffLines(formatJson(left.responseBody), formatJson(right.responseBody)));
  }

  const addedCount = diff?.filter((l) => l.type === "added").length ?? 0;
  const removedCount = diff?.filter((l) => l.type === "removed").length ?? 0;

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading snapshots…</p>;
  }

  if (snapshots.length < 2) {
    return (
      <div className="max-w-2xl mx-auto text-center py-16 space-y-3">
        <p className="text-muted-foreground">
          You need at least 2 snapshots to compare.
        </p>
        <Link href="/" className="text-sm text-primary underline underline-offset-2">
          Capture a snapshot →
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Compare Snapshots</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Select two snapshots to diff their response bodies.
        </p>
      </div>

      <div className="flex items-end gap-4 flex-wrap">
        <div className="flex flex-col gap-1">
          <label className="text-xs text-muted-foreground">Base (Left)</label>
          <select
            value={leftId}
            onChange={(e) => { setLeftId(e.target.value); setDiff(null); }}
            className="border rounded px-3 py-2 bg-background text-sm min-w-64"
          >
            {snapshots.map((s) => (
              <option key={s.id} value={String(s.id)}>
                #{s.id} {s.name} — {s.statusCode}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs text-muted-foreground">Compare (Right)</label>
          <select
            value={rightId}
            onChange={(e) => { setRightId(e.target.value); setDiff(null); }}
            className="border rounded px-3 py-2 bg-background text-sm min-w-64"
          >
            {snapshots.map((s) => (
              <option key={s.id} value={String(s.id)}>
                #{s.id} {s.name} — {s.statusCode}
              </option>
            ))}
          </select>
        </div>
        <button
          onClick={computeDiff}
          disabled={leftId === rightId}
          className="bg-primary text-primary-foreground rounded px-5 py-2 text-sm font-medium disabled:opacity-50"
        >
          Compare
        </button>
      </div>

      {diff && (
        <div className="space-y-3">
          <div className="flex gap-4 text-sm">
            <span className="text-green-600 font-medium">+{addedCount} added</span>
            <span className="text-red-600 font-medium">-{removedCount} removed</span>
          </div>
          {addedCount === 0 && removedCount === 0 ? (
            <div className="border rounded-lg p-4 text-sm text-muted-foreground text-center">
              Responses are identical.
            </div>
          ) : (
            <pre className="border rounded-lg p-4 text-xs font-mono overflow-auto max-h-[600px] bg-muted/30 leading-5">
              {diff.map((line, i) => (
                <div
                  key={i}
                  className={
                    line.type === "added"
                      ? "bg-green-50 text-green-800"
                      : line.type === "removed"
                      ? "bg-red-50 text-red-800"
                      : "text-muted-foreground"
                  }
                >
                  <span className="select-none w-4 inline-block mr-2 text-center">
                    {line.type === "added" ? "+" : line.type === "removed" ? "-" : " "}
                  </span>
                  {line.text}
                </div>
              ))}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
