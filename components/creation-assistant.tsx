"use client";

import { Loader2, Sparkles } from "lucide-react";
import { CREATION_LEVELS } from "@/lib/creation-level";

export type CreationMode = "ai" | "details";

type Props = {
  mode: CreationMode;
  onModeChange: (mode: CreationMode) => void;
  prompt: string;
  onPromptChange: (value: string) => void;
  level: string;
  onLevelChange: (value: string) => void;
  onPrepare: () => void;
  isPreparing: boolean;
  error: boolean;
  ready: boolean;
  subject: string;
};

export function CreationAssistant({ mode, onModeChange, prompt, onPromptChange, level, onLevelChange, onPrepare, isPreparing, error, ready, subject }: Props) {
  return <div className="space-y-5">
    <div className="grid grid-cols-2 gap-1 rounded-full bg-card p-1" role="group" aria-label="Setup method">
      <button type="button" aria-pressed={mode === "ai"} onClick={() => onModeChange("ai")}
        className={`rounded-full px-3 py-2.5 text-sm transition-colors ${mode === "ai" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>Describe to AI</button>
      <button type="button" aria-pressed={mode === "details"} onClick={() => onModeChange("details")}
        className={`rounded-full px-3 py-2.5 text-sm transition-colors ${mode === "details" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>Fill in details</button>
    </div>
    {mode === "ai" && <div className="space-y-3">
      <label htmlFor="creation-prompt" className="block text-sm">What would you like to practice?</label>
      <textarea id="creation-prompt" value={prompt} onChange={(event) => onPromptChange(event.target.value)}
        maxLength={1000} rows={5} placeholder={`Describe the ${subject} you want in your own words…`}
        className="w-full resize-y rounded-2xl border border-border/50 bg-card px-4 py-3 text-sm text-foreground" />
      <p className="text-xs text-muted-foreground">Describe the goal in any language. AI will fill in the settings for you to review before anything is created.</p>
      <button type="button" onClick={onPrepare} disabled={prompt.trim().length < 5 || isPreparing}
        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm text-primary-foreground disabled:opacity-50">
        {isPreparing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
        {isPreparing ? "Preparing settings…" : "Prepare settings"}
      </button>
      {error && <p role="alert" className="text-xs text-muted-foreground">Couldn’t prepare the settings. Please try again.</p>}
    </div>}
    {mode === "details" && ready && <p role="status" className="text-sm text-muted-foreground">Settings are ready. Review them below, then create the {subject}.</p>}
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">Level</p>
      <div className="flex flex-wrap gap-2">{CREATION_LEVELS.map((value) => <button key={value} type="button"
        aria-pressed={level === value} onClick={() => onLevelChange(value)}
        className={`rounded-full px-3 py-1.5 text-xs transition-colors ${level === value ? "bg-primary text-primary-foreground" : "bg-card hover:bg-primary/10"}`}>{value}</button>)}</div>
    </div>
  </div>;
}
