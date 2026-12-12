import type { InputSentence } from "./session-engine";
import type { SyncData } from "./hooks/use-sync";

export type Exercise = {
  prompt: string;
  answer: string;
  hint: string;
  why: string;
  alternatives: string[];
  wordClass?: string;
};
export type Lesson = {
  id: string;
  title: string;
  kind: "speak" | "verbs" | "write";
  rule: string;
  examples: [string, string][];
};
export type PracticeItem = InputSentence & { exercise: Exercise; lesson: Lesson["kind"] };
export const BOOK_GOAL = "book";
export const lessons: Lesson[] = [
  {
    id: "lego",
    title: "Větné lego",
    kind: "speak",
    rule: "Řekni celou větu. Pak zkus se stejným začátkem říct něco svého. Když umíš „Nevím, jestli…“, stačí už jen dodat, co nevíš.",
    examples: [
      ["I’m not sure if it works.", "Nevím jistě, jestli to funguje."],
      ["I’m not sure if we need it.", "Nejsem si jistý, jestli to potřebujeme."],
      ["I’m not sure if we can change it.", "Nejsem si jistý, jestli to můžeme změnit."],
    ],
  },
  {
    id: "verbs",
    title: "Nepravidelná slovesa",
    kind: "verbs",
    rule: "Zkus z češtiny říct všechny tři tvary. Druhý se hodí, když vyprávíš, co se stalo. Třetí uslyšíš třeba po have nebo has.",
    examples: [
      ["I take the train.", "Jezdím vlakem."],
      ["I took the train yesterday.", "Včera jsem jel vlakem."],
      ["I’ve taken this train before.", "Tímhle vlakem už jsem někdy jel."],
    ],
  },
  {
    id: "formation",
    title: "Word formation",
    kind: "write",
    rule: "Přečti si, co je před mezerou i za ní. Popisuješ člověka nebo věc? Ptej se „jaký?“. Popisuješ, jak někdo něco dělá? Ptej se „jak?“. Někdy potřebuješ pojmenovat samotnou vlastnost.",
    examples: [
      ["She’s a careful driver.", "Jaká řidička? Opatrná."],
      ["She drives carefully.", "Jak řídí? Opatrně."],
      ["Handle it with care.", "S čím? S opatrností."],
    ],
  },
  {
    id: "verbs-gap",
    title: "Doplň tvar slovesa",
    kind: "write",
    rule: "Podívej se, co ve větě už je. Včera jsem něco udělal → druhý tvar. Po have nebo has při vyjádření zkušenosti či výsledku → třetí tvar. Doplň jen chybějící sloveso.",
    examples: [
      ["I wrote to her yesterday.", "Včera jsem jí napsal."],
      ["I’ve already written to her.", "Už jsem jí napsal."],
    ],
  },
  {
    id: "verbs-use",
    title: "Slovesa ve větách",
    kind: "speak",
    rule: "Řekni celou větu bez nápovědy. Všimni si, že v otázce a záporu s did už minulost vyjadřuje did. Další sloveso zůstává v základním tvaru.",
    examples: [
      ["I saw him.", "Viděl jsem ho."],
      ["Did you see him?", "Viděl jsi ho?"],
      ["I didn’t see him.", "Neviděl jsem ho."],
    ],
  },
  {
    id: "basics",
    title: "Jak postavit větu",
    kind: "speak",
    rule: "Nejdřív řekni kdo, potom co dělá a nakonec komu nebo co. I když česky řekneš jen „Volám jí“, v angličtině vyslovíš i to „já“.",
    examples: [
      ["I call her every day.", "Každý den jí volám."],
      ["She calls me every day.", "Každý den mi volá."],
    ],
  },
  {
    id: "present",
    title: "Present Simple",
    kind: "speak",
    rule: "Jak to bývá obvykle? U he, she a it přidej ke slovesu -s. V otázce a záporu ho převezme does. U slovesa být si vystačíš s am, is nebo are.",
    examples: [
      ["She works here.", "Pracuje tady."],
      ["Does she work here?", "Pracuje tady?"],
      ["She doesn’t work here.", "Tady nepracuje."],
      ["Is she here?", "Je tady?"],
    ],
  },
  {
    id: "past",
    title: "Co se stalo a co zrovna probíhalo",
    kind: "speak",
    rule: "Při vyprávění se ptej, jestli popisuješ událost jako celek, nebo co zrovna probíhalo v určitou chvíli. Pro průběh použij was nebo were a sloveso s -ing.",
    examples: [
      ["I made dinner.", "Připravil jsem večeři."],
      ["I was making dinner when you called.", "Když jsi volal, zrovna jsem dělal večeři."],
    ],
  },
  {
    id: "perfect",
    title: "Jak dlouho už to dělám",
    kind: "speak",
    rule: "Začal jsem dřív a mluvím o tom teď. Zajímá mě průběh? Použiju have nebo has been a sloveso s -ing. Zajímá mě hotový výsledek? Po have nebo has dám třetí tvar.",
    examples: [
      ["I’ve been writing since nine.", "Píšu od devíti."],
      ["I’ve been writing for an hour.", "Píšu už hodinu."],
      ["I’ve written three pages.", "Napsal jsem tři stránky."],
    ],
  },
  {
    id: "patterns",
    title: "Sloveso po slovese",
    kind: "write",
    rule: "Zkus si vybavit dvojici slov jako celek. Po enjoy následuje činnost s -ing. Po want přidej to a základní tvar. U stop změnou tvaru změníš i význam.",
    examples: [
      ["I enjoy cooking.", "Baví mě vařit."],
      ["I want to cook.", "Chci vařit."],
      ["I stopped running.", "Přestal jsem běžet."],
      ["I stopped to rest.", "Zastavil jsem se, abych si odpočinul."],
    ],
  },
  {
    id: "habits",
    title: "Co dělám teď a co jsem dělával",
    kind: "speak",
    rule: "Usually říká, co děláš obvykle. Used to říká, jak to bývalo dřív. Pozor na am used to. Tím říkáš, že jsi na něco zvyklý.",
    examples: [
      ["I usually get up early.", "Obvykle vstávám brzy."],
      ["I used to get up early.", "Dřív jsem vstával brzy."],
      ["I’m used to getting up early.", "Jsem zvyklý vstávat brzy."],
    ],
  },
  {
    id: "transform",
    title: "Řekni to jinak",
    kind: "write",
    rule: "V druhé větě zachovej význam té první. Do mezery napiš dvě až pět slov včetně zadaného slova v nezměněném tvaru.",
    examples: [
      ["I started waiting an hour ago. I’m still waiting.", "Začal jsem před hodinou a pořád čekám."],
      ["I’ve been waiting for an hour.", "Se slovem BEEN doplníš „been waiting for“."],
    ],
  },
  {
    id: "cloze",
    title: "Jedno chybějící slovo",
    kind: "write",
    rule: "Přečti větu před mezerou i za ní. Často stačí vybavit si spojení, do kterého mezera patří. Doplň právě jedno slovo.",
    examples: [
      ["It depends on the price.", "Záleží na ceně. Pamatuj si depend on."],
      ["I’m good at fixing things.", "Umím opravovat věci. Pamatuj si good at."],
    ],
  },
  {
    id: "get",
    title: "Co všechno znamená get",
    kind: "speak",
    rule: "Zkus každou větu říct pomocí get. Podívej se, co přijde za ním. Můžeš něco dostat, někam dorazit nebo se nějak změnit.",
    examples: [
      ["I got a message.", "Přišla mi zpráva."],
      ["I got home late.", "Dorazil jsem domů pozdě."],
      ["I got tired.", "Unavil jsem se."],
    ],
  },
  {
    id: "everyday",
    title: "Běžné situace",
    kind: "speak",
    rule: "Představ si, že někomu právě voláš nebo odpovídáš. Řekni to co nejjednodušeji. Když stejnou myšlenku vyjádříš přirozeně jinak, počítá se to.",
    examples: [
      ["I’m on my way.", "Už jsem na cestě."],
      ["I’ll be there in five minutes.", "Budu tam za pět minut."],
    ],
  },
  {
    id: "work",
    title: "Jak vysvětlit nápad v práci",
    kind: "speak",
    rule: "Když popisuješ cíl, za The idea is to dej sloveso. Když vysvětluješ, jak to funguje, za The idea is that dej celou větu.",
    examples: [
      ["The idea is to save time.", "Cílem je ušetřit čas."],
      ["The idea is that you only enter it once.", "Jde o to, že to zadáš jen jednou."],
    ],
  },
  {
    id: "music",
    title: "Hudba a vystupování",
    kind: "speak",
    rule: "Zkus si vybavit celou frázi. Na pódiu se řekne on stage, na koncertě můžeš říct in concert. Kytara, která ladí, je in tune.",
    examples: [
      ["We saw them in concert.", "Viděli jsme je na koncertě."],
      ["My guitar is out of tune.", "Mám rozladěnou kytaru."],
    ],
  },
  {
    id: "sound",
    title: "Výslovnost a přízvuk",
    kind: "speak",
    rule: "Řekni větu nahlas. Otoč kartu, poslechni si ji a zopakuj ji ve stejném rytmu. U slov se stejným pravopisem rozhoduje o výslovnosti i význam.",
    examples: [
      ["I live here.", "Bydlím tady. Ve slově live slyšíš krátké /ɪ/."],
      ["They play live.", "Hrají živě. Tady ve slově live slyšíš /aɪ/."],
    ],
  },
];

export function normalizeAnswer(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, " ")
    .replace(/[.!?]$/, "")
    .trim();
}

export function accepts(item: Exercise, value: string) {
  const given = normalizeAnswer(value);
  return !!given && [item.answer, ...item.alternatives].some((answer) => normalizeAnswer(answer) === given);
}

export function bookStats(data: SyncData, classId: string, now: number) {
  const slugs = new Map(
    data.topics.filter((t) => t.classId === classId && t.goalKind === BOOK_GOAL).map((t) => [t.id, t.focus]),
  );
  const progress = new Map(data.progress.map((p) => [p.sentenceId, p]));
  const personal = data.topics
    .filter((t) => t.classId === classId && t.bookLesson)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((t) => t.bookLesson!);
  const stats = [...personal, ...lessons].map((lesson) => ({
    ...lesson,
    seen: 0,
    review: 0,
    available: 100,
    last: 0,
  }));
  const bySlug = new Map(stats.map((s) => [s.id, s]));
  for (const sentence of data.sentences) {
    const stat = bySlug.get(slugs.get(sentence.topicId) ?? "");
    const p = progress.get(sentence.id);
    if (!stat || !p) continue;
    stat.last = Math.max(stat.last, Date.parse(p.lastReviewedAt ?? "") || 0);
    stat.seen++;
    if (Date.parse(p.nextReviewAt) <= now) stat.review++;
    else stat.available--;
  }
  return stats;
}
