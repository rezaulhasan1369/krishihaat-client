import { a } from "./bn/a";
import { b } from "./bn/b";
import { c } from "./bn/c";
import { d } from "./bn/d";
import { e } from "./bn/e";

/** Bangla dictionary keyed by the exact English source string. */
export const bn = { ...a, ...b, ...c, ...d, ...e } as const;
export type BnKey = keyof typeof bn;
