import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { creerFoyersDeTest } from "../__fixtures__/foyers-de-test";
import {
  FUSEAU_RELEVES,
  lireReleves,
} from "../__fixtures__/releves-simulateur-officiel";
import { calculerIRDu } from "../calculer-ir-du";

const releves = lireReleves();

// Le calcul et les foyers de test dépendent du jour (l'âge des enfants, par
// exemple) : on se replace au jour du relevé, dans son fuseau.
function auJourDuReleve(dateReleve: Date) {
  vi.useFakeTimers({ now: dateReleve, toFake: ["Date"] });
}

describe("calculerIRDu, comparé au simulateur officiel", () => {
  beforeAll(() => {
    vi.stubEnv("TZ", FUSEAU_RELEVES);

    return () => {
      vi.unstubAllEnvs();
    };
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("a un relevé à jour pour chaque foyer de test", () => {
    expect(releves).toHaveLength(creerFoyersDeTest().length);

    for (const [index, releve] of releves.entries()) {
      auJourDuReleve(releve.dateReleve);
      expect([releve.description, releve.foyer]).toEqual(
        creerFoyersDeTest()[index],
      );
    }
  });

  it.each(releves.map((releve) => [releve.description, releve] as const))(
    "%s",
    (_description, { dateReleve, foyer, resultatOfficiel }) => {
      auJourDuReleve(dateReleve);

      const expected =
        resultatOfficiel.impotSurLeRevenuNet -
        resultatOfficiel.montantQuiVousSeraRembourse;

      expect(calculerIRDu(foyer)).toBeApproximatelyEqual(expected);
    },
  );
});
