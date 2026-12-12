"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  Layers,
  Mic,
  PenLine,
  Plus,
  BookOpen,
  ListChecks,
} from "lucide-react";
import { bookStats, type Lesson } from "@/lib/book";
import type { SyncData } from "@/lib/hooks/use-sync";

function useReviewTime() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const refresh = () => setNow(Date.now());
    const timer = setInterval(refresh, 60000);
    window.addEventListener("focus", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  return now;
}

const filters = ["Vše", "Kartičky", "Psaní"] as const;

export function BookHome({ data, classId }: { data: SyncData; classId: string }) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("Vše");
  const now = useReviewTime();
  const stats = bookStats(data, classId, now);
  const mix = stats
    .filter((s) => s.available)
    .sort((a, b) => b.review - a.review || b.last - a.last)
    .slice(0, 3);
  const size = mix.reduce((n, s) => n + Math.min(Math.floor(15 / mix.length), s.available), 0);
  const selected = stats.filter((l) => filter === "Vše" || (filter === "Psaní") === (l.kind === "write"));
  const other = [
    { href: "/classes/" + classId, icon: Layers, name: "Moje témata" },
    { href: "/classes/" + classId + "/new", icon: Plus, name: "Nové téma" },
    { href: "/quizzes?classId=" + classId, icon: ListChecks, name: "Kvízy" },
    { href: "/classes/" + classId + "/articles", icon: BookOpen, name: "Články" },
  ];
  return (
    <main className="book w-full max-w-2xl mx-auto px-5 sm:px-8 pb-14 pt-16" lang="cs">
      <Link href="/classes" className="inline-flex gap-2 items-center text-xl h-9 tracking-tight font-medium">
        Angličtina <ChevronDown size={17} />
      </Link>
      {size > 0 && (
        <Link
          href={"/learn/review?classId=" + classId + "&book=" + mix.map((l) => l.id).join(",")}
          className="book-mix relative isolate overflow-hidden block mt-6 rounded-[26px] p-6 text-white bg-[#173ede]"
        >
          <svg
            className="absolute -z-10 -right-7 top-0 h-full w-[45%] opacity-40"
            viewBox="0 0 170 200"
            fill="none"
            stroke="white"
            aria-hidden="true"
          >
            {Array.from({ length: 10 }, (_, i) => (
              <rect
                key={i}
                x="35"
                y="34"
                width="100"
                height="132"
                rx="14"
                transform={`rotate(${i * 5 - 24} 108 168)`}
                opacity={0.24 + i * 0.075}
              />
            ))}
          </svg>
          <p className="text-[11px] font-semibold tracking-[.15em] uppercase text-blue-100">
            {size} úloh · {mix.reduce((n, l) => n + Math.min(l.review, Math.floor(15 / mix.length)), 0)} k
            opakování
          </p>
          <h1 className="text-4xl tracking-[-.055em] my-2">Dnešní mix</h1>
          <p className="text-sm text-blue-50 max-w-[74%]">{mix.map((l) => l.title).join(" · ")}</p>
          <span className="inline-flex items-center gap-6 bg-white text-[#173ede] rounded-full mt-6 px-5 py-3 text-sm font-medium">
            Začít trénink <ArrowRight size={17} />
          </span>
        </Link>
      )}
      <nav className="grid grid-cols-4 mt-5 mb-9">
        {other.map(({ href, icon: Icon, name }) => (
          <Link className="flex items-center flex-col text-xs text-center gap-2" key={href} href={href}>
            <span className="rounded-full bg-primary/8 text-primary p-3">
              <Icon size={19} />
            </span>
            {name}
          </Link>
        ))}
      </nav>
      <div className="flex items-baseline justify-between">
        <h2 className="text-2xl tracking-tight">Učebnice</h2>
        <span className="text-sm text-muted-foreground">{stats.length} lekcí</span>
      </div>
      <div className="flex gap-2 mt-4 mb-2">
        {filters.map((name) => (
          <button
            key={name}
            onClick={() => setFilter(name)}
            aria-pressed={name === filter}
            className="rounded-full px-4 py-2 text-sm cursor-pointer bg-muted aria-pressed:bg-foreground aria-pressed:text-background"
          >
            {name}
          </button>
        ))}
      </div>
      <div className="divide-y divide-border">
        {selected.map((l) => {
          const Icon = l.kind === "write" ? PenLine : l.kind === "verbs" ? Layers : Mic;
          return (
            <Link
              key={l.id}
              href={`/book/${l.id}?classId=${classId}`}
              className="flex items-center py-4 gap-4 group"
            >
              <span
                className={`grid size-10 shrink-0 place-items-center rounded-xl ${l.kind === "write" ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" : "text-primary bg-primary/8"}`}
              >
                <Icon size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-medium leading-tight tracking-tight">{l.title}</h3>
                <p className="text-xs text-muted-foreground mt-1">
                  {l.kind === "write" ? "Psaní" : "Kartičky"} · {l.seen} / 100{" "}
                  {l.review ? " · " + l.review + " k opakování" : ""}
                </p>
              </div>
              <ChevronRight className="text-muted-foreground group-hover:text-primary" size={18} />
            </Link>
          );
        })}
      </div>
    </main>
  );
}

export function LessonActions({
  lesson,
  data,
  classId,
}: {
  lesson: Lesson;
  data: SyncData;
  classId: string;
}) {
  const now = useReviewTime();
  const stats = bookStats(data, classId, now).find((l) => l.id === lesson.id)!;
  const href = "/learn/review?classId=" + classId + "&book=" + lesson.id;
  return (
    <div className="space-y-3">
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>Procvičeno {stats.seen} / 100</span>
        <span>{stats.review} k opakování</span>
      </div>
      <div className="rounded-full bg-primary/10 h-1">
        <div className="h-full bg-primary rounded-full" style={{ width: stats.seen + "%" }} />
      </div>
      {stats.available ? (
        <>
          <Link
            href={href}
            className="mt-6 flex items-center justify-between bg-primary text-primary-foreground rounded-full px-6 py-4"
          >
            {lesson.kind === "write" ? "Doplňovat" : "Trénovat"} · {Math.min(stats.available, 15)}{" "}
            <ArrowRight size={20} />
          </Link>
          {stats.available > 15 && (
            <Link
              className="text-primary text-sm flex justify-center items-center gap-1 py-2"
              href={href + "&all=1"}
            >
              Všechny dostupné úlohy ({stats.available}) <ArrowUpRight size={15} />
            </Link>
          )}
        </>
      ) : (
        <p className="mt-4">Pro dnešek hotovo. Další kolo se otevře při opakování.</p>
      )}
    </div>
  );
}
