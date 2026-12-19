// Hand-written content (text, claims, missions, images). Numbers do NOT live here:
// all physical/orbital values come from src/data/*.json (built from JPL tables).
// Every claim and fact needs a `source` URL. `review` tracks the owner's approval.

import type { ClaimKind } from '../data/types';

export type Levels = { explorer: string; scientist: string };
export type Bi<T> = { en: T; el: T };
export type Review = 'proposed' | 'approved';

export type MoonTag = 'rocky' | 'icy' | 'ocean' | 'volcanic' | 'atmosphere' | 'irregular';

export type MissionKind = 'flyby' | 'orbiter' | 'lander' | 'crewed' | 'remote' | 'enRoute' | 'planned';

export type Mission = {
  name: string; // proper name, same in both languages
  years?: string;
  kind: MissionKind;
  agency?: string;
  note?: Bi<string>;
  source: string;
};

export type Claim = {
  id: string;
  kind: ClaimKind;
  review: Review;
  text: Bi<Levels>;
  source: string;
  extraSources?: string[];
  /** Owner asked to look at this again later (sources disagree or are thin). */
  recheck?: boolean;
};

export type InteriorLayerKey =
  | 'innerCore'
  | 'outerCore'
  | 'ironCore'
  | 'rockyCore'
  | 'rockyMantle'
  | 'mantle'
  | 'highPressureIce'
  | 'ocean'
  | 'iceShell'
  | 'crust';

export type Interior = {
  review: Review;
  /** Layers from the centre outwards. r = outer edge as a fraction of the drawing radius (NOT to scale). */
  layers: { key: InteriorLayerKey; r: number; evidence: ClaimKind }[];
  source: string;
  extraSources?: string[];
};

export type MoonContent = {
  id: string;
  tags: MoonTag[];
  image: string | null; // id in images.json
  summary: Bi<Levels>;
  missions: Mission[];
  claims: Claim[];
  didYouKnow: { text: Bi<string>; source: string }[];
  interior: Interior | null; // null = no evidence -> no schematic
};

export type ImageColour = 'true' | 'approxTrue' | 'enhanced' | 'false' | 'monochrome' | 'unstated';

export type ImageRecord = {
  id: string; // PIA or NASA ID
  moon: string;
  title: string;
  mission: string;
  instrument?: string;
  credit: string; // exactly as the source page writes it
  colour: ImageColour;
  colourNote: Bi<string>; // what the source page says about colour, in plain words
  alt: Bi<string>;
  pageUrl: string;
  imageUrl: string; // original full-size file
  file: string; // local path under public/, produced by npm run images:build
  dateAdded?: string;
};

// ---- Mission pages (src/content/missions.json) ----
// Every fact lists the keys of its sources (in the mission's `src` map). A fact is shown on the
// public site only with two or more independent pages behind it; one-source facts stay
// `review: "proposed"` and appear only in dev mode with a draft badge, for the owner to check.

/** "YYYY", "YYYY-MM" or "YYYY-MM-DD" (UTC). Precision = what both sources agree on. */
export type PartialDate = string;

export type MissionEventKind = 'launch' | 'flyby' | 'orbit' | 'probe' | 'landing' | 'milestone' | 'end';

export type MissionEvent = {
  id: string;
  date: PartialDate;
  kind: MissionEventKind;
  /** Body for the colour of the dot: a planet id, or 'other'. */
  body: string;
  planned?: boolean;
  label: Bi<string>;
  note?: Bi<string>;
  src: string[];
  review: Review;
};

export type MissionStatus = 'active' | 'ended' | 'enRoute' | 'unclear';

export type MissionContent = {
  slug: string;
  /** Mission names used in the moon content files that belong to this page. */
  names: string[];
  title: string;
  agency: Bi<string>;
  status: { value: MissionStatus; note?: Bi<string>; src: string[]; review: Review };
  aims: { text: Bi<string>; src: string[]; review: Review };
  events: MissionEvent[];
  /** Highlights reuse approved moon claims (already checked against two sources) or carry their own sources. */
  highlights: ({ moon: string; claim: string } | { text: Bi<string>; src: string[]; review: Review })[];
  /** Open questions for the owner (sources disagree etc.). Shown only in dev mode. */
  ownerNotes?: string[];
  src: Record<string, string>;
};
