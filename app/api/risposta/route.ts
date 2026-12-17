import { aggiungiAlloStorico } from "@/lib/archivio";
import { SEPARATORE_DATI } from "@/lib/tipi";
import {
  MESSAGGIO_CHIAVE_MANCANTE,
  chiavePresente,
  messaggioErrore,
  preparaContesto,
  streamRisposta,
  type Contesto,
} from "@/lib/ai/claude";
import { creaDivisore, leggiJsonTollerante, validaProposta } from "@/lib/ai/dati";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_CARATTERI = 2000;
const SEPARATORE_ERRORE = "---ERRORE---";

function errore(messaggio: string, stato: number) {
  return Response.json({ errore: messaggio }, { status: stato });
}

export async function POST(request: Request) {
  let corpo: unknown;
  try {
    corpo = await request.json();
  } catch {
    return errore("La richiesta non è valida: manca il messaggio della cliente.", 400);
  }
  const messaggio =
    corpo && typeof corpo === "object" ? (corpo as Record<string, unknown>).messaggio : undefined;
  if (typeof messaggio !== "string" || messaggio.trim() === "") {
    return errore("Incolla il messaggio della cliente prima di preparare la risposta.", 400);
  }
  if (messaggio.length > MAX_CARATTERI) {
    return errore(`Il messaggio è troppo lungo: al massimo ${MAX_CARATTERI} caratteri.`, 400);
  }
  if (!chiavePresente()) return errore(MESSAGGIO_CHIAVE_MANCANTE, 500);

  let contesto: Contesto;
  try {
    contesto = await preparaContesto();
  } catch (e) {
    console.error("[api/risposta] lettura salone/agenda fallita", e);
    return errore("Non riesco a leggere i dati del salone o l'agenda: riprova.", 500);
  }

  const testoCliente = messaggio.trim();
  const encoder = new TextEncoder();
  const iteratore = streamRisposta(testoCliente, contesto);

  const corpoStream = new ReadableStream<Uint8Array>({
    async start(controller) {
      // Se il browser ha già chiuso, enqueue/close lanciano: li ignoriamo.
      const scrivi = (t: string) => {
        if (!t) return;
        try {
          controller.enqueue(encoder.encode(t));
        } catch {}
      };
      const chiudi = () => {
        try {
          controller.close();
        } catch {}
      };
      const divisore = creaDivisore(SEPARATORE_DATI);
      try {
        for await (const pezzo of iteratore) scrivi(divisore.aggiungi(pezzo));
      } catch (e) {
        console.error("[api/risposta] errore durante lo stream", e);
        scrivi(`\n${SEPARATORE_ERRORE}\n${messaggioErrore(e)}`);
        chiudi();
        return;
      }

      const { resto, testo, dati } = divisore.chiudi();
      scrivi(resto);
      const proposta = validaProposta(
        leggiJsonTollerante(dati),
        contesto.salone,
        contesto.slotLiberi,
      );
      scrivi(`\n${SEPARATORE_DATI}\n${JSON.stringify(proposta)}`);
      chiudi();

      try {
        await aggiungiAlloStorico({ messaggio: testoCliente, risposta: testo.trim(), proposta });
      } catch (e) {
        console.error("[api/risposta] salvataggio nello storico fallito", e);
      }
    },
    async cancel() {
      // Il browser ha chiuso: ferma la richiesta a Claude.
      await iteratore.return(undefined);
    },
  });

  return new Response(corpoStream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
