import { leggiSalone, salvaSalone } from "@/lib/archivio";
import { minutiDaOra } from "@/lib/slot";
import type { OrarioGiorno, Salone, Servizio } from "@/lib/tipi";

export const dynamic = "force-dynamic";

function errore(messaggio: string, stato: number) {
  return Response.json({ errore: messaggio }, { status: stato });
}

/** Controlla il corpo: restituisce il Salone pulito oppure un messaggio d'errore in italiano. */
function validaSalone(x: unknown): Salone | string {
  if (!x || typeof x !== "object") return "Il corpo della richiesta deve essere un salone.";
  const s = x as Record<string, unknown>;

  if (typeof s.nome !== "string" || !s.nome.trim()) return "Il nome del salone è obbligatorio.";

  if (!Array.isArray(s.servizi)) return "I servizi devono essere un elenco.";
  const servizi: Servizio[] = [];
  const idVisti = new Set<string>();
  for (const v of s.servizi as unknown[]) {
    const sv = (v ?? {}) as Record<string, unknown>;
    if (typeof sv.id !== "string" || !sv.id.trim()) return "Ogni servizio deve avere un id.";
    if (idVisti.has(sv.id)) return `Il servizio con id "${sv.id}" compare due volte.`;
    idVisti.add(sv.id);
    if (typeof sv.nome !== "string" || !sv.nome.trim()) return "Ogni servizio deve avere un nome.";
    const durata = sv.durataMinuti;
    if (typeof durata !== "number" || !Number.isInteger(durata) || durata <= 0 || durata > 24 * 60)
      return `La durata di "${sv.nome}" deve essere un numero intero di minuti maggiore di zero.`;
    servizi.push({ id: sv.id, nome: sv.nome.trim(), durataMinuti: durata });
  }

  if (!Array.isArray(s.orari) || s.orari.length !== 7)
    return "Gli orari devono essere 7, uno per ogni giorno della settimana.";
  const orari: (OrarioGiorno | undefined)[] = new Array(7).fill(undefined);
  for (const v of s.orari as unknown[]) {
    const o = (v ?? {}) as Record<string, unknown>;
    const g = o.giorno;
    if (typeof g !== "number" || !Number.isInteger(g) || g < 0 || g > 6)
      return "Ogni orario deve indicare un giorno da 0 (domenica) a 6 (sabato).";
    if (orari[g]) return "Ogni giorno della settimana deve comparire una sola volta negli orari.";
    if (typeof o.chiuso !== "boolean") return "Per ogni giorno va indicato se è chiuso.";
    if (typeof o.apre !== "string" || typeof o.chiude !== "string")
      return "Gli orari di apertura e chiusura devono essere nel formato HH:MM.";
    if (!o.chiuso) {
      const apre = minutiDaOra(o.apre);
      const chiude = minutiDaOra(o.chiude);
      if (apre === null || chiude === null)
        return "Gli orari di apertura e chiusura devono essere nel formato HH:MM.";
      if (apre >= chiude) return "L'orario di apertura deve venire prima di quello di chiusura.";
    }
    orari[g] = {
      giorno: g as OrarioGiorno["giorno"],
      chiuso: o.chiuso,
      apre: o.apre,
      chiude: o.chiude,
    };
  }

  return { nome: s.nome.trim(), servizi, orari: orari as OrarioGiorno[] };
}

export async function GET() {
  try {
    return Response.json(await leggiSalone());
  } catch {
    return errore("Non riesco a leggere i dati del salone.", 500);
  }
}

export async function PUT(request: Request) {
  let corpo: unknown;
  try {
    corpo = await request.json();
  } catch {
    return errore("Il corpo della richiesta non è un JSON valido.", 400);
  }
  const risultato = validaSalone(corpo);
  if (typeof risultato === "string") return errore(risultato, 400);
  try {
    return Response.json(await salvaSalone(risultato));
  } catch {
    return errore("Non riesco a salvare i dati del salone.", 500);
  }
}
