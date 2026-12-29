"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { trackClient } from "@/lib/analytics/client";

type ProjectPayload = {
  id: string;
  title: string;
  prompt: string;
  html: string;
  slug: string | null;
  published: boolean;
};

export function EditorApp({
  project,
  plan,
}: {
  project?: ProjectPayload | null;
  plan: "free" | "pro";
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [prompt, setPrompt] = useState(project?.prompt || params.get("prompt") || "");
  const [followUp, setFollowUp] = useState("");
  const [html, setHtml] = useState(project?.html || "");
  const [title, setTitle] = useState(project?.title || "Untitled folio");
  const [projectId, setProjectId] = useState(project?.id || "");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [surveyOpen, setSurveyOpen] = useState(false);
  const templateId = params.get("template") || undefined;

  const preview = useMemo(() => html, [html]);

  useEffect(() => {
    if (project || html) return;
    const pending =
      prompt ||
      sessionStorage.getItem("folio_pending_prompt") ||
      "";
    if (!pending) return;
    void generate(pending, false);
    // First load only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function generate(nextPrompt: string, editing: boolean) {
    if (!editing) setPrompt(nextPrompt);
    setBusy(true);
    setError(null);
    setStatus(editing ? "Revising the proof…" : "Setting the page…");
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: nextPrompt,
          currentHtml: editing ? html : undefined,
          templateId: editing ? undefined : templateId,
          projectId: projectId || undefined,
        }),
      });
      const data = (await response.json()) as {
        error?: string;
        html?: string;
        paywall?: boolean;
      };
      if (!response.ok) {
        if (data.paywall) trackClient("paywall_shown", { plan });
        throw new Error(data.error || "Generation failed.");
      }
      setHtml(data.html || "");
      if (!editing && title === "Untitled folio") {
        setTitle(nextPrompt.slice(0, 72));
      }
      setStatus("Proof ready.");
      trackClient("generate", { editing });
      if (!localStorage.getItem("folio_survey_done")) setSurveyOpen(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed.");
      setStatus(null);
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(projectId ? `/api/projects/${projectId}` : "/api/projects", {
        method: projectId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, prompt, html, templateId }),
      });
      const data = (await response.json()) as { error?: string; project?: ProjectPayload };
      if (!response.ok || !data.project) throw new Error(data.error || "Save failed.");
      setProjectId(data.project.id);
      setStatus("Saved.");
      trackClient("save", { projectId: data.project.id });
      router.replace(`/editor/${data.project.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setBusy(false);
    }
  }

  async function publish() {
    if (!projectId) {
      setError("Save the project before publishing.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/projects/${projectId}/publish`, { method: "POST" });
      const data = (await response.json()) as { error?: string; slug?: string };
      if (!response.ok) throw new Error(data.error || "Publish failed.");
      setStatus(`Published at /p/${data.slug}`);
      trackClient("publish", { slug: data.slug || "" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Publish failed.");
    } finally {
      setBusy(false);
    }
  }

  async function answerSurvey(score: number) {
    await fetch("/api/survey", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ score }),
    });
    localStorage.setItem("folio_survey_done", "1");
    setSurveyOpen(false);
  }

  return (
    <div className="grid min-h-[calc(100vh-73px)] md:grid-cols-[360px_1fr]">
      <aside className="border-b border-rule bg-sheet p-4 md:border-b-0 md:border-r">
        <label className="text-sm text-plate" htmlFor="title">
          Title
        </label>
        <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <label className="mt-4 block text-sm text-plate" htmlFor="brief">
          Brief
        </label>
        <Textarea id="brief" value={prompt} onChange={(e) => setPrompt(e.target.value)} />
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="stamp" disabled={busy} onClick={() => generate(prompt, Boolean(html))}>
            {html ? "Regenerate" : "Generate"}
          </Button>
          <Button variant="outline" disabled={busy || !html} onClick={save}>
            Save
          </Button>
          <Button variant="default" disabled={busy || !html} onClick={publish}>
            Publish
          </Button>
        </div>
        <label className="mt-6 block text-sm text-plate" htmlFor="follow">
          Follow-up edit
        </label>
        <Textarea
          id="follow"
          value={followUp}
          onChange={(e) => setFollowUp(e.target.value)}
          placeholder="Make the headline shorter and add Saturday hours."
        />
        <Button
          className="mt-3"
          variant="outline"
          disabled={busy || !html || !followUp.trim()}
          onClick={() => generate(followUp, true)}
        >
          Apply edit
        </Button>
        {status ? <p className="mt-4 text-sm text-plate">{status}</p> : null}
        {error ? <p className="mt-2 text-sm text-stamp">{error}</p> : null}
        {busy ? <p className="mt-2 text-sm text-plate">Working…</p> : null}
        {surveyOpen ? (
          <div className="mt-6 sheet p-4">
            <p className="font-medium">How close is this to what you had in mind?</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5].map((score) => (
                <Button key={score} variant="outline" onClick={() => answerSurvey(score)}>
                  {score}
                </Button>
              ))}
            </div>
          </div>
        ) : null}
      </aside>
      <section className="bg-paper p-4">
        {preview ? (
          <iframe
            title="Live preview"
            sandbox=""
            srcDoc={preview}
            className="motion-ink-proof h-[70vh] w-full border border-ink bg-white md:h-[calc(100vh-120px)]"
          />
        ) : (
          <div className="flex h-[70vh] items-center justify-center border border-dashed border-rule text-plate">
            {busy ? "The press is setting type…" : "Generate a page to see the proof."}
          </div>
        )}
      </section>
    </div>
  );
}
