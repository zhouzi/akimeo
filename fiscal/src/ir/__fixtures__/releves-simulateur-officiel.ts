import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Foyer } from "@akimeo/modele/foyer/types";
import { foyerSchema } from "@akimeo/modele/foyer/schemas";
import z from "zod";

/**
 * Le résultat du simulateur officiel pour un foyer de test, à la date du
 * relevé.
 */
export interface ReleveSimulateurOfficiel {
  description: string;
  dateReleve: Date;
  foyer: Foyer;
  resultatOfficiel: {
    impotSurLeRevenuNet: number;
    montantQuiVousSeraRembourse: number;
  };
}

const releveSchema = z.object({
  description: z.string(),
  dateReleve: z.date(),
  foyer: foyerSchema,
  resultatOfficiel: z.object({
    impotSurLeRevenuNet: z.number(),
    montantQuiVousSeraRembourse: z.number(),
  }),
}) satisfies z.ZodType<ReleveSimulateurOfficiel>;

/**
 * Le fuseau dans lequel les foyers de test sont créés, au relevé comme au
 * test : les dates de naissance par défaut sont des débuts d'année, qui en
 * dépendent.
 */
export const FUSEAU_RELEVES = "Europe/Paris";

export const CHEMIN_RELEVES_SIMULATEUR_OFFICIEL = fileURLToPath(
  new URL("./releves-simulateur-officiel.json", import.meta.url),
);

const DATE_ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

export function serialiserReleves(releves: ReleveSimulateurOfficiel[]) {
  return `${JSON.stringify(releves, null, 2)}\n`;
}

export function lireReleves(): ReleveSimulateurOfficiel[] {
  const contenu = readFileSync(CHEMIN_RELEVES_SIMULATEUR_OFFICIEL, "utf8");
  const releves: unknown = JSON.parse(contenu, (_key, value: unknown) =>
    typeof value === "string" && DATE_ISO.test(value) ? new Date(value) : value,
  );

  return z.array(releveSchema).parse(releves);
}
