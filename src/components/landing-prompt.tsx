"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const EXAMPLES = [
  "A cedar architecture studio in Port Townsend",
  "Night-market photographs by Ada Okonkwo",
  "A ferry timetable from Anacortes to Rook Island",
];

export function LandingPrompt({
  signedIn,
  templateId,
}: {
  signedIn: boolean;
  templateId?: string;
}) {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");
  const [error, setError] = useState<string | null>(null);

  function go(nextPrompt: string) {
    const value = nextPrompt.trim();
    if (!value) {
      setError("Describe the page you want to set.");
      return;
    }
    sessionStorage.setItem("folio_pending_prompt", value);
    if (templateId) sessionStorage.setItem("folio_pending_template", templateId);
    const params = new URLSearchParams({ prompt: value });
    if (templateId) params.set("template", templateId);
    router.push(signedIn ? `/editor?${params}` : `/sign-up?${params}`);
  }

  return (
    <div className="sheet p-4 md:p-6">
      <label htmlFor="prompt" className="mb-2 block text-sm text-plate">
        Describe the page
      </label>
      <Textarea
        id="prompt"
        value={prompt}
        onChange={(event) => setPrompt(event.target.value)}
        placeholder="A one-page site for a neighborhood bakery that still mills its own rye."
      />
      {error ? <p className="mt-2 text-sm text-stamp">{error}</p> : null}
      <div className="mt-4 flex flex-wrap gap-2">
        {EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            className="rounded-[4px] border border-rule px-3 py-1 text-left text-xs text-plate hover:border-ink hover:text-ink"
            onClick={() => {
              setPrompt(example);
              go(example);
            }}
          >
            {example}
          </button>
        ))}
      </div>
      <div className="mt-4">
        <Button variant="stamp" type="button" onClick={() => go(prompt)}>
          Generate the page
        </Button>
      </div>
    </div>
  );
}
