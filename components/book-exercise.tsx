"use client";

import { useState } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import { accepts, type Exercise } from "@/lib/book";
import { ActionButton } from "./action-button";
import type { Grade } from "@/lib/spaced-repetition";

export function VerbAnswer({ item }: { item: Exercise }) {
  const forms = item.answer.split(" · ");
  const base = forms[0];
  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">{item.prompt}</p>
      <dl className="divide-y">
        {forms.map((form, i) => (
          <div key={i} className="flex items-center justify-between py-2 gap-3">
            <dt className="text-sm text-muted-foreground">{["Základ", "Minulý čas", "Příčestí"][i]}</dt>
            <dd className="text-[1.65rem] font-medium tracking-tight" lang="en">
              {form}
            </dd>
          </div>
        ))}
      </dl>
      {base === "read" && <p>Vyslov /riːd/ · /red/ · /red/</p>}
      {base === "get" && <p>V americké angličtině také gotten.</p>}
      {base === "burn" && <p>Oba minulé tvary mohou být i burned.</p>}
      <div>
        <p className="font-medium" lang="en">
          {item.hint}
        </p>
        <p className="text-sm mt-1 text-muted-foreground">{item.why}</p>
      </div>
    </div>
  );
}

export function SentenceAnswer({ item }: { item: Exercise }) {
  const start = item.hint ? item.answer.indexOf(item.hint) : -1;
  return (
    <div className="space-y-5">
      <p lang="en" className="text-[1.65rem] leading-snug tracking-tight">
        {start < 0 ? (
          item.answer
        ) : (
          <>
            {item.answer.slice(0, start)}
            <strong className="font-medium text-primary">{item.hint}</strong>
            {item.answer.slice(start + item.hint.length)}
          </>
        )}
      </p>
      <p className="text-sm text-muted-foreground">{item.prompt}</p>
      <p className="border-t pt-4 text-[15px] leading-relaxed">{item.why}</p>
    </div>
  );
}

export function WrittenExercise({
  item,
  onGrade,
  onReveal,
  replay,
  repeat,
}: {
  item: Exercise;
  onGrade: (grade: Grade) => void;
  onReveal: () => void;
  replay: React.ReactNode;
  repeat: boolean;
}) {
  const [value, setValue] = useState("");
  const [checked, setChecked] = useState(false);
  const correct = accepts(item, value);
  const [before, after] = item.prompt.split("___");
  const keyword = item.prompt.includes("\n");
  function check() {
    if (checked) return;
    setChecked(true);
    onReveal();
  }
  return (
    <form
      className="mt-7 space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (checked) onGrade(correct ? (repeat ? 2 : 1) : 5);
        else if (value.trim()) check();
      }}
    >
      <div className="rounded-3xl bg-card p-6 space-y-5">
        <div className="flex justify-between gap-2 flex-wrap text-sm items-center">
          <span className="text-muted-foreground">
            {keyword
              ? "Zachovej význam · 2 až 5 slov"
              : item.hint
                ? "Doplň správný tvar"
                : "Doplň jedno slovo"}
          </span>
          {item.hint && (
            <span className="text-primary rounded-lg bg-primary/10 font-medium px-3 py-1 tracking-wide">
              {item.hint}
            </span>
          )}
        </div>
        <p className="text-2xl leading-relaxed tracking-tight whitespace-pre-line" lang="en">
          {before}
          {checked ? (
            <strong className="text-primary font-medium">{correct ? value.trim() : item.answer}</strong>
          ) : (
            <span
              className="inline-block w-19 border-b-2 border-primary align-baseline"
              aria-label="mezera"
            />
          )}
          {after}
        </p>
        {!checked && (
          <input
            autoFocus
            aria-label="Odpověď"
            enterKeyHint="done"
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            maxLength={100}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="Napiš odpověď"
            className="block rounded-xl px-4 py-3 bg-muted w-full text-lg select-text outline-none focus:ring-2 focus:ring-primary"
          />
        )}
        {checked && (
          <div role="status" className="border-t pt-4 space-y-3">
            {correct ? (
              <p className="inline-flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                <Check size={18} /> Správně
              </p>
            ) : (
              <div className="flex gap-2 items-center flex-wrap break-all">
                <X className="text-red-500" size={18} />
                {value.trim() && (
                  <>
                    <del className="text-muted-foreground">{value}</del>
                    <ArrowRight size={16} />
                  </>
                )}
                <strong>{item.answer}</strong>
              </div>
            )}
            {item.wordClass && (
              <p className="text-sm font-medium">
                {item.hint.toLowerCase()} → {item.answer} · {item.wordClass}
              </p>
            )}
            <p className="leading-relaxed">{item.why}</p>
            {item.alternatives.length > 0 && (
              <p className="text-sm text-muted-foreground">Platí i {item.alternatives.join(", ")}</p>
            )}
            {replay}
          </div>
        )}
      </div>
      <ActionButton autoFocus={checked} disabled={!checked && !value.trim()} icon={<ArrowRight size={18} />}>
        {checked ? (correct ? "Pokračovat" : "Vrátit do kola a pokračovat") : "Zkontrolovat"}
      </ActionButton>
      {!checked && (
        <button
          type="button"
          className="w-full cursor-pointer text-sm text-muted-foreground py-2"
          onClick={() => {
            setValue("");
            check();
          }}
        >
          Nevím, ukázat řešení
        </button>
      )}
    </form>
  );
}
