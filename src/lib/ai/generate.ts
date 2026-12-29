import OpenAI from "openai";
import { llmConfig, llmEnabled } from "@/lib/env";
import { estimateTokens } from "@/lib/cost";
import { mockGenerateSite } from "@/lib/ai/mock";
import { parseModelHtml } from "@/lib/ai/parser";
import { buildGenerateMessages } from "@/lib/ai/prompts";
import { wrapUserPrompt } from "@/lib/safety/prompt-guard";
import { sanitizeSiteHtml } from "@/lib/safety/sanitize";
import { getTemplate } from "@/lib/templates";

export type GenerateOutput = {
  html: string;
  raw: string;
  model: string;
  promptTokens: number;
  completionTokens: number;
  mocked: boolean;
};

export async function generateSite(options: {
  prompt: string;
  currentHtml?: string | null;
  templateId?: string | null;
}): Promise<GenerateOutput> {
  const template = getTemplate(options.templateId);
  const wrapped = wrapUserPrompt(options.prompt);

  if (!llmEnabled()) {
    const html = sanitizeSiteHtml(
      mockGenerateSite({
        prompt: options.prompt,
        currentHtml: options.currentHtml,
        templateId: options.templateId,
      }),
    );
    return {
      html,
      raw: html,
      model: "folio-mock",
      promptTokens: estimateTokens(options.prompt),
      completionTokens: estimateTokens(html),
      mocked: true,
    };
  }

  const config = llmConfig();
  const client = new OpenAI({
    apiKey: config.apiKey,
    baseURL: config.baseURL,
  });

  const completion = await client.chat.completions.create({
    model: config.model,
    temperature: 0.6,
    messages: buildGenerateMessages({
      prompt: wrapped,
      currentHtml: options.currentHtml,
      templateHtml: template?.html,
    }),
  });

  const raw = completion.choices[0]?.message?.content ?? "";
  const parsed = parseModelHtml(raw);
  if (!parsed.ok) {
    throw new Error(parsed.error);
  }

  return {
    html: sanitizeSiteHtml(parsed.html),
    raw,
    model: config.model,
    promptTokens:
      completion.usage?.prompt_tokens ?? estimateTokens(options.prompt),
    completionTokens:
      completion.usage?.completion_tokens ?? estimateTokens(raw),
    mocked: false,
  };
}
