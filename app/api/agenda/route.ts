import { randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";
import { inSerie, leggiAgenda, leggiSalone, salvaAgenda } from "@/lib/archivio";
import { aggiungiMinuti, eDataValida, leggiDataOraLocale, siSovrappongono } from "@/lib/slot";
import type { Appuntamento } from "@/lib/tipi";

export const dynamic = "force-dynamic";

function errore(messaggio: string, stato: number) {
  return Response.json({ errore: messaggio }, { status: stato });
}

export async function GET(request: NextRequest) {
  const da = request.nextUrl.searchParams.get("da");
  const a = request.nextUrl.searchParams.get("a");
  if (da !== null && !eDataValida(da)) return errore("La data 'da' deve essere nel formato AAAA-MM-GG.", 400);
  if (a !== null && !eDataValida(a)) return errore("La data 'a' deve essere nel formato AAAA-MM-GG.", 400);

  try {
    const agenda = await leggiAgenda();
    const filtrati = agenda.filter((app) => {
      const giorno = app.inizio.slice(0, 10);
      if (da !== null && giorno < da) return false;
      if (a !== null && giorno > a) return false;
      return true;
    });
    filtrati.sort((x, y) => x.inizio.localeCompare(y.inizio));
    return Response.json(filtrati);
  } catch {
    return errore("Non riesco a leggere l'agenda.", 500);
  }
}

export async function POST(request: Request) {
  let corpo: Record<string, unknown>;
  try {
    const letto: unknown = await request.json();
    if (!letto || typeof letto !== "object") throw new Error();
    corpo = letto as Record<string, unknown>;
  } catch {
    return errore("Il corpo della richiesta non è un JSON valido.", 400);
  }

  const { nomeCliente, servizioId, inizio, nota } = corpo;
  if (typeof nomeCliente !== "string" || !nomeCliente.trim())
    return errore("Il nome della cliente è obbligatorio.", 400);
  if (typeof servizioId !== "string" || !servizioId)
    return errore("Il servizio è obbligatorio.", 400);
  if (typeof inizio !== "string" || !leggiDataOraLocale(inizio))
    return errore("L'orario di inizio deve essere nel formato AAAA-MM-GGTHH:MM.", 400);
  if (nota !== undefined && nota !== null && typeof nota !== "string")
    return errore("La nota deve essere un testo.", 400);

  try {
    const salone = await leggiSalone();
    const servizio = salone.servizi.find((s) => s.id === servizioId);
    if (!servizio) return errore("Il servizio scelto non esiste.", 400);
    const fine = aggiungiMinuti(inizio, servizio.durataMinuti);
    if (!fine) return errore("L'orario di inizio non è valido.", 400);

    return await inSerie(async () => {
      const agenda = await leggiAgenda();
      const conflitto = agenda.find((app) => siSovrappongono(inizio, fine, app.inizio, app.fine));
      if (conflitto)
        return errore(
          `L'orario è già occupato da un altro appuntamento (${conflitto.inizio.slice(11)}–${conflitto.fine.slice(11)}).`,
          409,
        );
      const nuovo: Appuntamento = {
        id: randomUUID(),
        nomeCliente: nomeCliente.trim(),
        servizioId,
        inizio,
        fine,
      };
      if (typeof nota === "string" && nota.trim()) nuovo.nota = nota.trim();
      await salvaAgenda([...agenda, nuovo]);
      return Response.json(nuovo, { status: 201 });
    });
  } catch {
    return errore("Non riesco a salvare l'appuntamento.", 500);
  }
}
