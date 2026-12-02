import type { Metadata } from "next";
import { uploadStateIcon } from "@stateglyph/core";

import { AsyncOutcomesDemo } from "@/components/async-outcomes-demo";
import { CopyButton } from "@/components/copy-button";
import { HighlightedCode } from "@/components/highlighted-code";

export const metadata: Metadata = {
  title: "Async Outcomes — StateGlyph",
  description:
    "Handling timeouts, unknown outcomes, and server status verification with StateGlyph.",
};

const uploadExample = `import { useState } from "react";
import { SaveStateIcon, type SaveStateIconProps } from "@stateglyph/react";

type Status = SaveStateIconProps["state"];

const MESSAGES: Record<Status, string> = {
  idle: "Ready to save.",
  saving: "Saving your note…",
  checking: "Checking whether your note was saved…",
  "outcome-unknown":
    "We didn't hear back from the server. Your note may have been saved.",
  saved: "Note saved.",
  error: "Couldn't save your note. Please try again.",
};

export function SaveNoteButton({ text }: { text: string }) {
  const [status, setStatus] = useState<Status>("idle");

  // One key per save attempt. Reusing it on retry means the server can
  // ignore a duplicate instead of saving the note twice.
  const [key, setKey] = useState(() => crypto.randomUUID());

  async function save() {
    setStatus("saving");
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Idempotency-Key": key },
        body: text,
        signal: AbortSignal.timeout(5000), // give up waiting after 5s
      });
      if (res.ok) {
        setStatus("saved");
        setKey(crypto.randomUUID());
      } else {
        setStatus("error");
      }
    } catch (err) {
      const timedOut =
        err instanceof DOMException && err.name === "TimeoutError";
      // A timeout is NOT a failure: the server may have finished the save.
      setStatus(timedOut ? "outcome-unknown" : "error");
    }
  }

  async function checkStatus() {
    setStatus("checking");
    try {
      const res = await fetch(\`/api/notes/status?key=\${key}\`);
      const { saved } = await res.json();
      if (saved) {
        setStatus("saved");
        setKey(crypto.randomUUID());
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("outcome-unknown"); // still can't tell, so stay honest
    }
  }

  return (
    <div>
      <button
        onClick={save}
        disabled={status === "saving" || status === "checking"}
      >
        <SaveStateIcon state={status} /> Save note
      </button>

      <p role="status">{MESSAGES[status]}</p>

      {status === "outcome-unknown" && (
        <button onClick={checkStatus}>Check if it saved</button>
      )}
      {status === "error" && <button onClick={save}>Try again</button>}
    </div>
  );
}`;

const states = Object.entries(uploadStateIcon.states);

export default function AsyncOutcomesPage() {
  return (
    <>
      <div className="border-b border-[#2b2e2c] pb-10">
        <p className="font-mono text-xs text-[#7e837e]">Guide</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.045em] sm:text-5xl">
          Handling Unknown Upload Outcomes
        </h1>
        <p className="mt-5 max-w-2xl text-sm leading-7 text-[#a6aaa5]">
          When an upload or save request times out, the client stops waiting for
          a response — but the server may have already received and committed
          the operation. Showing a confirmed error misleads the user and
          encourages duplicate retries.
        </p>
      </div>

      <section className="border-b border-[#2b2e2c] py-10">
        <h2 className="text-2xl font-semibold tracking-[-0.03em]">
          Interactive demo
        </h2>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[#929792]">
          Compare a normal upload or confirmed rejection against a timeout where
          the server actually succeeded or failed in the background.
        </p>
        <div className="mt-6">
          <AsyncOutcomesDemo />
        </div>
      </section>

      <section className="border-b border-[#2b2e2c] py-10">
        <h2 className="text-2xl font-semibold tracking-[-0.03em]">
          State semantics
        </h2>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[#929792]">
          Both{" "}
          <code className="rounded bg-[#1b1d1c] px-1.5 py-0.5 font-mono text-[11px] text-[#c5c8c3]">
            UploadStateIcon
          </code>{" "}
          and{" "}
          <code className="rounded bg-[#1b1d1c] px-1.5 py-0.5 font-mono text-[11px] text-[#c5c8c3]">
            SaveStateIcon
          </code>{" "}
          separate unconfirmed timeouts from active verification and confirmed
          outcomes:
        </p>

        <div className="mt-6 overflow-x-auto rounded-md border border-[#343735]">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#2b2e2c] bg-[#171918]">
                <th className="whitespace-nowrap px-5 py-3 text-left font-mono text-[10px] uppercase tracking-wider text-[#666b67]">
                  State
                </th>
                <th className="whitespace-nowrap px-5 py-3 text-left font-mono text-[10px] uppercase tracking-wider text-[#666b67]">
                  Accessible label
                </th>
                <th className="whitespace-nowrap px-5 py-3 text-left font-mono text-[10px] uppercase tracking-wider text-[#666b67]">
                  Motion
                </th>
                <th className="px-5 py-3 text-left font-mono text-[10px] uppercase tracking-wider text-[#666b67]">
                  Meaning
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2b2e2c]">
              {states.map(([name, meta]) => (
                <tr key={name} className="bg-[#1a1c1b]">
                  <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs text-[#d9dbd7]">
                    {name}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-xs text-[#a6aaa5]">
                    {meta.label}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs text-[#7e837e]">
                    {"continuous" in meta && meta.continuous
                      ? "spinning"
                      : "static"}
                  </td>
                  <td className="px-5 py-3.5 text-[#929792]">
                    {meta.description}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="py-10">
        <h2 className="text-2xl font-semibold tracking-[-0.03em]">
          Application pattern
        </h2>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[#929792]">
          StateGlyph renders the visual and accessible state while your
          application owns{" "}
          <code className="rounded bg-[#1b1d1c] px-1.5 py-0.5 font-mono text-[11px] text-[#c5c8c3]">
            AbortSignal.timeout()
          </code>
          , idempotency keys, and server status verification:
        </p>

        <div className="mt-6 overflow-hidden rounded-md border border-[#343735] bg-[#101211]">
          <div className="flex items-center justify-between border-b border-[#2b2e2c] px-5 py-3">
            <span className="font-mono text-[10px] text-[#7e837e]">
              save-note-button.tsx
            </span>
            <CopyButton value={uploadExample} />
          </div>
          <pre className="overflow-x-auto p-6 font-mono text-xs leading-7 text-[#d9dbd7] sm:text-sm">
            <HighlightedCode code={uploadExample} language="tsx" />
          </pre>
        </div>
      </section>
    </>
  );
}
