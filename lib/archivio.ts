// Firme fisse dal contratto (lib/contratto.md). Dati in file JSON locali nella cartella data/.
import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { Appuntamento, OrarioGiorno, Salone, VoceStorico } from "@/lib/tipi";

const CARTELLA_DATI = path.join(process.cwd(), "data");
const FILE_SALONE = path.join(CARTELLA_DATI, "salone.json");
const FILE_AGENDA = path.join(CARTELLA_DATI, "agenda.json");
const FILE_STORICO = path.join(CARTELLA_DATI, "storico.json");

/** Numero massimo di voci tenute nello storico. */
export const MAX_VOCI_STORICO = 200;

/** Il salone usato quando data/salone.json manca o è rovinato. */
export function salonePredefinito(): Salone {
  const orari: OrarioGiorno[] = ([0, 1, 2, 3, 4, 5, 6] as const).map((giorno) => ({
    giorno,
    chiuso: giorno === 0 || giorno === 1,
    apre: "09:00",
    chiude: "19:00",
  }));
  return {
    nome: "Il mio salone",
    servizi: [
      { id: "taglio-donna", nome: "Taglio donna", durataMinuti: 45 },
      { id: "piega", nome: "Piega", durataMinuti: 30 },
      { id: "colore", nome: "Colore", durataMinuti: 90 },
      { id: "colore-piega", nome: "Colore e piega", durataMinuti: 120 },
      { id: "taglio-uomo", nome: "Taglio uomo", durataMinuti: 30 },
    ],
    orari,
  };
}

async function leggiJson(file: string): Promise<unknown> {
  try {
    const testo = await fs.readFile(file, "utf8");
    return JSON.parse(testo) as unknown;
  } catch {
    return undefined;
  }
}

/** Scrittura sicura: file temporaneo nella stessa cartella, poi rename. */
async function scriviJson(file: string, dati: unknown): Promise<void> {
  await fs.mkdir(CARTELLA_DATI, { recursive: true });
  const temporaneo = `${file}.${process.pid}.${randomUUID()}.tmp`;
  try {
    await fs.writeFile(temporaneo, JSON.stringify(dati, null, 2) + "\n", "utf8");
    await fs.rename(temporaneo, file);
  } catch (errore) {
    await fs.rm(temporaneo, { force: true }).catch(() => {});
    throw errore;
  }
}

let codaScritture: Promise<unknown> = Promise.resolve();

/**
 * Esegue le operazioni "leggi, controlla, scrivi" una alla volta, così due richieste
 * contemporanee non si sovrascrivono (es. due prenotazioni sullo stesso orario).
 */
export function inSerie<T>(operazione: () => Promise<T>): Promise<T> {
  const risultato = codaScritture.then(operazione, operazione);
  codaScritture = risultato.catch(() => {});
  return risultato;
}

function sembraSalone(x: unknown): x is Salone {
  if (!x || typeof x !== "object") return false;
  const s = x as Partial<Salone>;
  return (
    typeof s.nome === "string" &&
    Array.isArray(s.servizi) &&
    Array.isArray(s.orari) &&
    s.orari.length === 7
  );
}

export async function leggiSalone(): Promise<Salone> {
  const dati = await leggiJson(FILE_SALONE);
  return sembraSalone(dati) ? dati : salonePredefinito();
}

export async function salvaSalone(s: Salone): Promise<Salone> {
  await scriviJson(FILE_SALONE, s);
  return s;
}

export async function leggiAgenda(): Promise<Appuntamento[]> {
  const dati = await leggiJson(FILE_AGENDA);
  return Array.isArray(dati) ? (dati as Appuntamento[]) : [];
}

export async function salvaAgenda(a: Appuntamento[]): Promise<void> {
  await scriviJson(FILE_AGENDA, a);
}

export async function leggiStorico(): Promise<VoceStorico[]> {
  const dati = await leggiJson(FILE_STORICO);
  if (!Array.isArray(dati)) return [];
  return (dati as VoceStorico[])
    .slice()
    .sort((x, y) => String(y.creataIl).localeCompare(String(x.creataIl)));
}

export async function aggiungiAlloStorico(
  v: Omit<VoceStorico, "id" | "creataIl">,
): Promise<VoceStorico> {
  return inSerie(async () => {
    const voce: VoceStorico = {
      id: randomUUID(),
      creataIl: new Date().toISOString(),
      messaggio: v.messaggio,
      risposta: v.risposta,
      proposta: v.proposta,
    };
    const storico = [voce, ...(await leggiStorico())].slice(0, MAX_VOCI_STORICO);
    await scriviJson(FILE_STORICO, storico);
    return voce;
  });
}
