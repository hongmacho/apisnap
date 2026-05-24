"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Snapshot } from "@/lib/schema";
import { formatJson } from "@/lib/diff";

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

interface FormState {
  name: string;
  url: string;
  method: Method;
  headers: string;
  requestBody: string;
}

const INITIAL_FORM: FormState = {
  name: "",
  url: "",
  method: "GET",
  headers: "",
  requestBody: "",
};

const METHODS: Method[] = ["GET", "POST", "PUT", "PATCH", "DELETE"];

function statusColor(code: number): string {
  if (code < 300) return "text-green-600";
  if (code < 400) return "text-yellow-600";
  return "text-red-600";
}

export default function HomePage() {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Snapshot | null>(null);
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [listLoading, setListLoading] = useState(true);

  const loadSnapshots = useCallback(async () => {
    try {
      const res = await fetch("/api/snapshots");
      const json = await res.json();
      if (json.success) setSnapshots(json.data);
    } finally {
      setListLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSnapshots();
  }, [loadSnapshots]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    let parsedHeaders: Record<string, string> = {};
    if (form.headers.trim()) {
      try {
        parsedHeaders = JSON.parse(form.headers);
      } catch {
        setError("Headers must be valid JSON");
        setLoading(false);
        return;
      }
    }

    try {
      const res = await fetch("/api/snapshots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          url: form.url,
          method: form.method,
          headers: parsedHeaders,
          requestBody: form.requestBody || undefined,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        setError(json.error ?? "Request failed");
      } else {
        setResult(json.data);
        await loadSnapshots();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setLoading(false);
    }
  }

  const noBodyMethods: Method[] = ["GET"];
  const showBody = !noBodyMethods.includes(form.method);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Capture API Response</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Send a request and save the response as a snapshot for later comparison.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex gap-2">
          <select
            value={form.method}
            onChange={(e) => update("method", e.target.value as Method)}
            className="border rounded px-3 py-2 bg-background text-sm w-28"
          >
            {METHODS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <input
            type="url"
            placeholder="https://api.example.com/endpoint"
            value={form.url}
            onChange={(e) => update("url", e.target.value)}
            required
            className="border rounded px-3 py-2 bg-background text-sm flex-1"
          />
        </div>

        <input
          type="text"
          placeholder="Snapshot name (e.g. Get users v1)"
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
          required
          className="border rounded px-3 py-2 bg-background text-sm w-full"
        />

        <div>
          <label className="block text-xs text-muted-foreground mb-1">
            Request Headers (JSON, optional)
          </label>
          <textarea
            placeholder='{"Authorization": "Bearer token"}'
            value={form.headers}
            onChange={(e) => update("headers", e.target.value)}
            rows={2}
            className="border rounded px-3 py-2 bg-background text-sm w-full font-mono resize-none"
          />
        </div>

        {showBody && (
          <div>
            <label className="block text-xs text-muted-foreground mb-1">
              Request Body (optional)
            </label>
            <textarea
              placeholder='{"key": "value"}'
              value={form.requestBody}
              onChange={(e) => update("requestBody", e.target.value)}
              rows={4}
              className="border rounded px-3 py-2 bg-background text-sm w-full font-mono resize-none"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="bg-primary text-primary-foreground rounded px-6 py-2 text-sm font-medium disabled:opacity-50"
        >
          {loading ? "Sending…" : "Send & Snapshot"}
        </button>
      </form>

      {error && (
        <div className="border border-red-300 bg-red-50 text-red-700 rounded p-3 text-sm">
          {error}
        </div>
      )}

      {result && (
        <div className="border rounded-lg p-4 space-y-3">
          <div className="flex items-center gap-4 text-sm">
            <span className={`font-bold text-base ${statusColor(result.statusCode)}`}>
              {result.statusCode}
            </span>
            <span className="text-muted-foreground">{result.durationMs}ms</span>
            <span className="text-muted-foreground">ID #{result.id}</span>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-1">Response Body</p>
            <pre className="bg-muted rounded p-3 text-xs overflow-auto max-h-64 font-mono">
              {formatJson(result.responseBody)}
            </pre>
          </div>
        </div>
      )}

      <div>
        <h2 className="text-lg font-semibold mb-3">Recent Snapshots</h2>
        {listLoading ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : snapshots.length === 0 ? (
          <p className="text-sm text-muted-foreground">No snapshots yet.</p>
        ) : (
          <div className="space-y-2">
            {snapshots.map((snap) => (
              <div
                key={snap.id}
                className="border rounded-lg p-3 flex items-center gap-4 text-sm"
              >
                <span className="font-mono text-xs text-muted-foreground w-6">
                  #{snap.id}
                </span>
                <span className={`font-semibold w-16 ${statusColor(snap.statusCode)}`}>
                  {snap.statusCode}
                </span>
                <span className="text-xs text-muted-foreground w-8">{snap.method}</span>
                <span className="flex-1 font-medium truncate">{snap.name}</span>
                <span className="text-xs text-muted-foreground truncate max-w-xs">
                  {snap.url}
                </span>
                <span className="text-xs text-muted-foreground">{snap.durationMs}ms</span>
              </div>
            ))}
          </div>
        )}
        {snapshots.length >= 2 && (
          <div className="mt-4">
            <Link
              href="/diff"
              className="text-sm text-primary underline underline-offset-2"
            >
              Compare two snapshots →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
