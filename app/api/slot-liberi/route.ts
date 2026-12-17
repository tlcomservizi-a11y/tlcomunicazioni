import type { NextRequest } from "next/server";
import { leggiAgenda, leggiSalone } from "@/lib/archivio";
import { calcolaSlotLiberi } from "@/lib/slot";

export const dynamic = "force-dynamic";

const GIORNI_PREDEFINITI = 14;
const GIORNI_MASSIMI = 60;

function errore(messaggio: string, stato: number) {
  return Response.json({ errore: messaggio }, { status: stato });
}

export async function GET(request: NextRequest) {
  const servizioId = request.nextUrl.searchParams.get("servizioId");
  if (!servizioId) return errore("Manca il servizio (servizioId).", 400);

  const giorniTesto = request.nextUrl.searchParams.get("giorni");
  let giorni = GIORNI_PREDEFINITI;
  if (giorniTesto !== null && giorniTesto !== "") {
    const n = Number(giorniTesto);
    if (!Number.isInteger(n) || n < 1) return errore("Il numero di giorni deve essere un intero maggiore di zero.", 400);
    giorni = Math.min(n, GIORNI_MASSIMI);
  }

  try {
    const [salone, agenda] = await Promise.all([leggiSalone(), leggiAgenda()]);
    if (!salone.servizi.some((s) => s.id === servizioId))
      return errore("Il servizio scelto non esiste.", 400);
    return Response.json(calcolaSlotLiberi(salone, agenda, servizioId, new Date(), giorni));
  } catch {
    return errore("Non riesco a calcolare gli orari liberi.", 500);
  }
}
