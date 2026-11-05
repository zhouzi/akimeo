import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import type { ReleveSimulateurOfficiel } from "../__fixtures__/releves-simulateur-officiel";
import { creerFoyersDeTest } from "../__fixtures__/foyers-de-test";
import {
  FUSEAU_RELEVES,
  garderLesRelevesInchanges,
  serialiserReleves,
} from "../__fixtures__/releves-simulateur-officiel";

function relever(
  date: Date,
  impotSurLeRevenuNet: (description: string) => number = () => 1000,
): ReleveSimulateurOfficiel[] {
  vi.useFakeTimers({ now: date, toFake: ["Date"] });

  return creerFoyersDeTest(date).map(([description, foyer]) => ({
    description,
    dateReleve: date,
    foyer,
    resultatOfficiel: {
      impotSurLeRevenuNet: impotSurLeRevenuNet(description),
      montantQuiVousSeraRembourse: 0,
    },
  }));
}

describe("les relevés du simulateur officiel", () => {
  beforeAll(() => {
    vi.stubEnv("TZ", FUSEAU_RELEVES);

    return () => {
      vi.unstubAllEnvs();
    };
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("créent les mêmes foyers de test tout au long de l'année", () => {
    const enJanvier = relever(new Date("2026-01-01T12:00:00+01:00"));
    const enDecembre = relever(new Date("2026-12-31T12:00:00+01:00"));

    expect(enDecembre.map(({ foyer }) => foyer)).toEqual(
      enJanvier.map(({ foyer }) => foyer),
    );
  });

  it("changent les foyers de test au changement d'année", () => {
    const en2026 = relever(new Date("2026-12-31T23:30:00+01:00"));
    const en2027 = relever(new Date("2027-01-01T00:30:00+01:00"));

    expect(en2027.map(({ foyer }) => foyer)).not.toEqual(
      en2026.map(({ foyer }) => foyer),
    );
  });

  it("laissent le fichier intact quand rien n'a changé", () => {
    const anciens = relever(new Date("2026-03-10T10:00:00+01:00"));
    const nouveaux = relever(new Date("2026-03-17T10:00:00+01:00"));

    expect(
      serialiserReleves(garderLesRelevesInchanges(anciens, nouveaux)),
    ).toBe(serialiserReleves(anciens));
  });

  it("prennent la date du nouveau relevé quand le résultat officiel change", () => {
    const anciens = relever(new Date("2026-03-10T10:00:00+01:00"));
    const nouveaux = relever(
      new Date("2026-03-17T10:00:00+01:00"),
      (description) => (description === anciens[1]!.description ? 2000 : 1000),
    );

    expect(garderLesRelevesInchanges(anciens, nouveaux)).toEqual([
      anciens[0],
      nouveaux[1],
      ...anciens.slice(2),
    ]);
  });

  it("prennent la date du nouveau relevé quand le foyer change", () => {
    const anciens = relever(new Date("2026-12-10T10:00:00+01:00"));
    const nouveaux = relever(new Date("2027-01-05T10:00:00+01:00"));

    expect(garderLesRelevesInchanges(anciens, nouveaux)).toEqual(nouveaux);
  });

  it("gardent les nouveaux relevés quand il n'y en avait pas", () => {
    const nouveaux = relever(new Date("2026-03-17T10:00:00+01:00"));

    expect(garderLesRelevesInchanges([], nouveaux)).toEqual(nouveaux);
  });
});
