import type { Exercise } from "./book";
import verbs from "../content/english/verbs.json";
import verbs_gap from "../content/english/verbs-gap.json";
import verbs_use from "../content/english/verbs-use.json";
import lego from "../content/english/lego.json";
import formation from "../content/english/formation.json";
import present from "../content/english/present.json";
import past from "../content/english/past.json";
import perfect from "../content/english/perfect.json";
import habits from "../content/english/habits.json";
import patterns from "../content/english/patterns.json";
import get from "../content/english/get.json";
import transform from "../content/english/transform.json";
import everyday from "../content/english/everyday.json";
import work from "../content/english/work.json";
import music from "../content/english/music.json";
import sound from "../content/english/sound.json";
import cloze from "../content/english/cloze.json";
import basics from "../content/english/basics.json";

export const exercises: Record<string, Exercise[]> = {
  verbs: verbs,
  "verbs-gap": verbs_gap,
  "verbs-use": verbs_use,
  lego: lego,
  formation: formation,
  present: present,
  past: past,
  perfect: perfect,
  habits: habits,
  patterns: patterns,
  get: get,
  transform: transform,
  everyday: everyday,
  work: work,
  music: music,
  sound: sound,
  cloze: cloze,
  basics: basics,
};
