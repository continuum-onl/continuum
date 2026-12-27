import type { Language } from "@/contexts/LanguageContext";

export type LangDict = Record<string, string>;
export type Module = Record<Language, LangDict>;

import * as insights from "./insights";
import * as billing from "./billing";
import * as entity from "./entity";
import * as editor from "./editor";
import * as time from "./time";
import * as graph from "./graph";
import * as misc from "./misc";
import * as dashboard from "./dashboard";
import * as auth from "./auth";
import * as lists from "./lists";
import * as pwa from "./pwa";
import * as landing from "./landing";
import * as score from "./score";
import * as about from "./about";
import * as updater from "./updater";
import * as resilience from "./resilience";
import * as shortcuts from "./shortcuts";

const modules: Module[] = [
  insights.dict,
  billing.dict,
  entity.dict,
  editor.dict,
  time.dict,
  graph.dict,
  misc.dict,
  dashboard.dict,
  auth.dict,
  lists.dict,
  pwa.dict,
  landing.dict,
  score.dict,
  about.dict,
  updater.dict,
  shortcuts.dict,
  resilience.dict,
];



export function mergeModules(lang: Language): LangDict {
  const out: LangDict = {};
  for (const m of modules) Object.assign(out, m[lang] ?? {});
  return out;
}
