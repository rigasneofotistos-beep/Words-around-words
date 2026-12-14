// Shared data types. Used by the app AND by scripts/build-data.ts.
// Rule: an unknown value is `null`, never 0.

export type SourceRef = {
  id: string; // key in sources.json
  url: string;
  retrieved: string; // ISO date, e.g. "2026-12-14"
};

export type Quantity = {
  value: number | null;
  unit: string;
  sigma: number | null; // 1-sigma uncertainty, if the source gives one
  source: SourceRef;
  ref?: string; // source's own reference code, e.g. "SAT441"
  derived?: boolean; // computed by us from other quantities (see `note`)
  approximate?: boolean; // source gives only a rounded value ("about 150 km")
  note?: string; // English note for teachers / the Sources page
};

export type ClaimKind = 'observed' | 'inferred' | 'hypothesis';

export type Moon = {
  id: string;
  planet: PlanetId;
  jplName: string;
  group: 'major' | 'notable';
  physical: {
    meanRadius: Quantity;
    gm: Quantity;
    density: Quantity;
    surfaceGravity: Quantity;
  };
  orbit: {
    semiMajorAxis: Quantity;
    eccentricity: Quantity;
    inclination: Quantity;
    period: Quantity;
    frame: string | null; // reference plane of the inclination: "Laplace", "ecliptic", ...
    epoch: string | null;
  };
  discovery: {
    year: number | null;
    yearText: string | null;
    discoverer: string | null;
    knownSinceAntiquity: boolean;
    source: SourceRef;
  };
};

export type PlanetId =
  | 'mercury'
  | 'venus'
  | 'earth'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'uranus'
  | 'neptune';

export type Planet = {
  id: PlanetId;
  order: number; // 1 = Mercury
  meanRadius: Quantity;
  mass: Quantity; // in 10^24 kg
  gm: Quantity;
  rotationPeriod: Quantity; // sidereal, days (negative = retrograde, as JPL gives it)
  orbitalPeriod: Quantity; // sidereal, years
  moonCount: {
    value: number | null;
    asOf: string; // date we retrieved the source
    sourceLastUpdated: string | null; // date the source page states, if any
    source: SourceRef;
    note?: string;
  };
};

export type SourceEntry = {
  id: string;
  url: string;
  title: string;
  retrieved: string | null;
};
