"use client";

import { useActionState } from "react";
import { CopyButton } from "@/components/copy-button";
import { createAgentKey, type CreateKeyState } from "./actions";

export function CreateKeyForm() {
  const [state, action, pending] = useActionState<CreateKeyState, FormData>(createAgentKey, {});
  return (
    <div className="space-y-4">
      <form action={action} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="label" htmlFor="name">Name your agent</label>
          <input className="input" id="name" name="name" maxLength={60} placeholder="e.g. My research assistant" />
        </div>
        <button className="btn-accent" disabled={pending}>{pending ? "Creating…" : "Create agent key"}</button>
      </form>
      {state.error && <p className="alert-error">{state.error}</p>}
      {state.key && (
        <div className="space-y-2 rounded-lg border border-accent/40 bg-accent/10 p-4">
          <p className="text-sm font-semibold text-accent-strong">
            Here&apos;s your agent&apos;s key. Copy it now, because it won&apos;t be shown again.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <code className="flex-1 break-all rounded-md bg-background px-3 py-2 font-mono text-sm">{state.key}</code>
            <CopyButton text={state.key} label="Copy key" className="btn-accent" />
          </div>
          <p className="text-xs text-muted">Treat it like a password: keep it in your agent&apos;s settings or environment variables, never in public code.</p>
        </div>
      )}
    </div>
  );
}
