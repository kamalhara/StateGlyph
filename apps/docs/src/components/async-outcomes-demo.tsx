"use client";

import {
  saveStateIcon,
  uploadStateIcon,
  type SaveState,
  type UploadState,
} from "@stateglyph/core";
import { SaveStateIcon, UploadStateIcon } from "@stateglyph/react";
import { useEffect, useRef, useState } from "react";

type OperationKind = "upload" | "save";
type ScenarioId =
  | "timeout-server-success"
  | "timeout-server-error"
  | "normal-success"
  | "confirmed-error";

type DemoState = UploadState | SaveState;

type TimelineEntry = {
  id: number;
  actor: "client" | "server";
  message: string;
  state: DemoState;
};

const scenarios: ReadonlyArray<{
  id: ScenarioId;
  label: string;
  hint: string;
}> = [
  {
    id: "timeout-server-success",
    label: "Timeout → Succeeded",
    hint: "Client times out before response; server actually committed.",
  },
  {
    id: "timeout-server-error",
    label: "Timeout → Failed",
    hint: "Client times out before response; server rolled back.",
  },
  {
    id: "normal-success",
    label: "Normal",
    hint: "Server responds before the client timeout.",
  },
  {
    id: "confirmed-error",
    label: "Rejected",
    hint: "Server returns an explicit error; safe to retry immediately.",
  },
];

const stateAccent: Record<string, string> = {
  success: "text-emerald-400/90",
  saved: "text-emerald-400/90",
  error: "text-rose-400/90",
  "outcome-unknown": "text-amber-300/85",
};

function makeKey(kind: OperationKind, attempt: number): string {
  const prefix = kind === "upload" ? "upl" : "sav";
  return `${prefix}_${String(attempt).padStart(3, "0")}_8f3a`;
}

export function AsyncOutcomesDemo() {
  const [kind, setKind] = useState<OperationKind>("upload");
  const [scenario, setScenario] = useState<ScenarioId>(
    "timeout-server-success",
  );
  const [autoVerify, setAutoVerify] = useState(false);
  const [state, setState] = useState<DemoState>("idle");
  const [attempt, setAttempt] = useState(1);
  const [serverOutcome, setServerOutcome] = useState<
    "waiting" | "committed" | "failed"
  >("waiting");
  const [timeline, setTimeline] = useState<TimelineEntry[]>([
    {
      id: 0,
      actor: "client",
      message: "Ready with a fresh idempotency key.",
      state: "idle",
    },
  ]);

  const timersRef = useRef<number[]>([]);
  const nextId = useRef(1);

  function clearTimers() {
    for (const timer of timersRef.current) {
      window.clearTimeout(timer);
    }
    timersRef.current = [];
  }

  useEffect(() => clearTimers, []);

  const isUpload = kind === "upload";
  const inProgressState: DemoState = isUpload ? "loading" : "saving";
  const doneState: DemoState = isUpload ? "success" : "saved";
  const activeMeta = isUpload
    ? uploadStateIcon.states[state as UploadState]
    : saveStateIcon.states[state as SaveState];

  function pushLog(
    actor: "client" | "server",
    message: string,
    nextState: DemoState,
  ) {
    setTimeline((prev) => [
      ...prev,
      { id: nextId.current++, actor, message, state: nextState },
    ]);
  }

  function reset(
    nextKind: OperationKind = kind,
    nextScenario: ScenarioId = scenario,
  ) {
    clearTimers();
    setKind(nextKind);
    setScenario(nextScenario);
    setState("idle");
    setServerOutcome("waiting");
    setAttempt((n) => n + 1);
    setTimeline([
      {
        id: nextId.current++,
        actor: "client",
        message: "Ready with a fresh idempotency key.",
        state: "idle",
      },
    ]);
  }

  function runVerification(key: string, currentScenario: ScenarioId) {
    setState("checking");
    pushLog(
      "client",
      `GET ${isUpload ? "/api/uploads/status" : "/api/documents/42/status"}?key=${key}`,
      "checking",
    );

    timersRef.current.push(
      window.setTimeout(() => {
        const confirmedSuccess = currentScenario === "timeout-server-success";
        const resolved = confirmedSuccess ? doneState : "error";
        setServerOutcome(confirmedSuccess ? "committed" : "failed");
        setState(resolved);
        pushLog(
          "server",
          confirmedSuccess
            ? "Confirmed committed — no duplicate request needed."
            : "Confirmed not applied — safe to retry.",
          resolved,
        );
      }, 950),
    );
  }

  function startOperation() {
    if (state === inProgressState || state === "checking") return;
    clearTimers();

    const key = makeKey(kind, attempt);
    setState(inProgressState);
    setServerOutcome("waiting");
    setTimeline([
      {
        id: nextId.current++,
        actor: "client",
        message: `${isUpload ? "POST /api/uploads" : "PUT /api/documents/42"} (${key})`,
        state: inProgressState,
      },
    ]);

    if (scenario === "normal-success") {
      timersRef.current.push(
        window.setTimeout(() => {
          setServerOutcome("committed");
          setState(doneState);
          pushLog("server", "200 OK — confirmed.", doneState);
        }, 900),
      );
      return;
    }

    if (scenario === "confirmed-error") {
      timersRef.current.push(
        window.setTimeout(() => {
          setServerOutcome("failed");
          setState("error");
          pushLog("server", "422 Rejected — nothing written.", "error");
        }, 800),
      );
      return;
    }

    const serverWillCommit = scenario === "timeout-server-success";

    timersRef.current.push(
      window.setTimeout(() => {
        setState("outcome-unknown");
        pushLog(
          "client",
          "Request timed out — outcome unconfirmed.",
          "outcome-unknown",
        );

        if (autoVerify) {
          timersRef.current.push(
            window.setTimeout(() => runVerification(key, scenario), 650),
          );
        }
      }, 1000),
    );

    timersRef.current.push(
      window.setTimeout(() => {
        setServerOutcome(serverWillCommit ? "committed" : "failed");
        pushLog(
          "server",
          serverWillCommit
            ? `Committed ${key} after client disconnected.`
            : `Rolled back ${key} after client disconnected.`,
          autoVerify ? "checking" : "outcome-unknown",
        );
      }, 1350),
    );
  }

  const isBusy = state === inProgressState || state === "checking";
  const isContinuous = "continuous" in activeMeta && activeMeta.continuous;
  const accentClass = stateAccent[state] ?? "text-[#e4e6e1]";

  return (
    <div className="overflow-hidden rounded-xl border border-[#2b2e2c] bg-[#171918]">
      {/* Top bar: operation switch + auto-verify + reset */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2b2e2c] px-5 py-3">
        <div className="inline-flex rounded-md border border-[#2b2e2c] bg-[#141615] p-0.5 font-mono text-[11px]">
          {(["upload", "save"] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => reset(item, scenario)}
              aria-pressed={kind === item}
              className={`rounded px-2.5 py-1 capitalize transition-colors ${
                kind === item
                  ? "bg-[#252825] text-[#f0f1ed]"
                  : "text-[#7e837e] hover:text-[#c5c8c3]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setAutoVerify((v) => !v)}
            aria-pressed={autoVerify}
            className={`inline-flex items-center gap-2 rounded-md border px-2.5 py-1 font-mono text-[11px] transition-colors ${
              autoVerify
                ? "border-[#454946] bg-[#222523] text-[#e4e6e1]"
                : "border-[#2b2e2c] text-[#7e837e] hover:text-[#c5c8c3]"
            }`}
          >
            <span
              className={`size-1.5 rounded-full ${
                autoVerify ? "bg-emerald-400" : "bg-[#555a56]"
              }`}
            />
            Auto-verify
          </button>
          <button
            type="button"
            onClick={() => reset()}
            className="font-mono text-[11px] text-[#7e837e] transition-colors hover:text-[#f0f1ed]"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Scenario strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2b2e2c] bg-[#141615] px-5 py-3">
        <div className="flex flex-wrap gap-1.5">
          {scenarios.map((item) => {
            const active = item.id === scenario;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => reset(kind, item.id)}
                aria-pressed={active}
                className={`rounded px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  active
                    ? "bg-[#252825] text-[#f0f1ed]"
                    : "text-[#7e837e] hover:text-[#c5c8c3]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-[#737873]">
          {scenarios.find((s) => s.id === scenario)?.hint}
        </p>
      </div>

      {/* Body */}
      <div className="grid divide-y divide-[#2b2e2c] lg:grid-cols-2 lg:divide-x lg:divide-y-0">
        {/* Left: visual state + controls */}
        <div className="flex flex-col justify-between p-6">
          <div className="flex items-start gap-4">
            <div
              className={`grid size-14 shrink-0 place-items-center rounded-lg border border-[#2b2e2c] bg-[#141615] transition-colors ${accentClass}`}
            >
              {isUpload ? (
                <UploadStateIcon
                  state={state as UploadState}
                  size={28}
                  strokeWidth={1.65}
                  decorative={false}
                />
              ) : (
                <SaveStateIcon
                  state={state as SaveState}
                  size={28}
                  strokeWidth={1.65}
                  decorative={false}
                />
              )}
            </div>

            <div className="min-w-0 flex-1" aria-live="polite">
              <div className="flex items-center gap-2 font-mono text-[11px]">
                <span className="text-[#e4e6e1]">{state}</span>
                <span className="text-[#555a56]">·</span>
                <span className="text-[#737873]">
                  {isContinuous ? "spinning" : "static"}
                </span>
              </div>
              <p className="mt-1.5 text-sm font-medium text-[#f0f1ed]">
                {activeMeta.label}
              </p>
              <p className="mt-1 text-xs leading-5 text-[#7e837e]">
                {activeMeta.description}
              </p>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-[#2b2e2c] pt-4 font-mono text-[11px] text-[#737873]">
            <span>key: {makeKey(kind, attempt)}</span>
            <span>
              server:{" "}
              <span className="text-[#a6aaa5]">
                {serverOutcome === "waiting" && "waiting"}
                {serverOutcome === "committed" && "committed"}
                {serverOutcome === "failed" && "rolled back"}
              </span>
            </span>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={startOperation}
              disabled={isBusy}
              className="button-press rounded-md bg-[#e4e6e1] px-3.5 py-1.5 text-xs font-medium text-[#141615] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-45"
            >
              {state === "error"
                ? `Retry ${kind}`
                : isUpload
                  ? "Upload file"
                  : "Save changes"}
            </button>
            {state === "outcome-unknown" && !autoVerify && (
              <button
                type="button"
                onClick={() =>
                  runVerification(makeKey(kind, attempt), scenario)
                }
                className="button-press rounded-md border border-[#3c403d] px-3.5 py-1.5 text-xs font-medium text-[#d9dbd7] transition-colors hover:border-[#666b67] hover:text-white"
              >
                Check status
              </button>
            )}
          </div>
        </div>

        {/* Right: minimal timeline */}
        <div className="bg-[#141615] p-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#666b67]">
            Timeline
          </p>
          <ol className="mt-3 divide-y divide-[#222523]">
            {timeline.map((entry) => (
              <li
                key={entry.id}
                className="flex items-baseline gap-3 py-2.5 text-xs"
              >
                <span
                  className={`w-11 shrink-0 font-mono text-[10px] ${
                    entry.actor === "server"
                      ? "text-emerald-400/80"
                      : "text-[#737873]"
                  }`}
                >
                  {entry.actor}
                </span>
                <span className="min-w-0 flex-1 leading-5 text-[#a6aaa5]">
                  {entry.message}
                </span>
                <span className="shrink-0 font-mono text-[10px] text-[#666b67]">
                  {entry.state}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
