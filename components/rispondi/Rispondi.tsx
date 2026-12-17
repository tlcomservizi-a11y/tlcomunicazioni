"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import type { ErroreApi } from "@/lib/tipi";
import { analizzaStream } from "./stream";
import OrariProposti from "./OrariProposti";

const MAX_CARATTERI = 2000;
const SOGLIA_CONTATORE = 1600;
const ERRORE_RETE = "Non riesco a contattare l'app. Controlla che sia accesa e riprova.";
const ESEMPIO =
  "Ciao! Sabato mattina riesci a farmi colore e piega? Dopo le 10 sarebbe perfetto. Grazie mille!";

type Fase = "vuoto" | "attesa" | "scrive" | "finito";

export default function Rispondi() {
  const [messaggio, setMessaggio] = useState("");
  const [buffer, setBuffer] = useState("");
  const [fase, setFase] = useState<Fase>("vuoto");
  const [erroreRichiesta, setErroreRichiesta] = useState<string | null>(null);
  const [copia, setCopia] = useState<"copiato" | "selezionato" | null>(null);

  const controllo = useRef<AbortController | null>(null);
  const areaTesto = useRef<HTMLTextAreaElement>(null);
  const riquadroRisposta = useRef<HTMLParagraphElement>(null);
  const zonaRisultato = useRef<HTMLDivElement>(null);
  const timerCopia = useRef<ReturnType<typeof setTimeout> | null>(null);

  const lavora = fase === "attesa" || fase === "scrive";
  const stato = analizzaStream(buffer, fase === "finito");
  const errore = erroreRichiesta ?? stato.errore;
  const puoInviare = messaggio.trim().length > 0 && !lavora;

  async function prepara(testoForzato?: string) {
    const testo = (testoForzato ?? messaggio).trim();
    if (!testo || lavora) return;
    controllo.current?.abort();
    const ac = new AbortController();
    controllo.current = ac;

    setBuffer("");
    setErroreRichiesta(null);
    setCopia(null);
    setFase("attesa");
    requestAnimationFrame(() =>
      zonaRisultato.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );

    let accumulato = "";
    try {
      const res = await fetch("/api/risposta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messaggio: testo }),
        signal: ac.signal,
      });

      if (!res.ok || !res.body) {
        const dato = (await res.json().catch(() => null)) as ErroreApi | null;
        setErroreRichiesta(
          dato?.errore || `Non sono riuscito a preparare la risposta (codice ${res.status}). Riprova.`,
        );
        setFase("finito");
        return;
      }

      const lettore = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await lettore.read();
        if (done) break;
        accumulato += decoder.decode(value, { stream: true });
        setBuffer(accumulato);
        if (analizzaStream(accumulato, false).testo) setFase("scrive");
      }
      accumulato += decoder.decode();
      setBuffer(accumulato);
      setFase("finito");
    } catch {
      if (ac.signal.aborted) return; // "Nuovo messaggio" durante il lavoro: niente errore.
      setErroreRichiesta(
        accumulato ? "La connessione si è interrotta prima della fine. Riprova." : ERRORE_RETE,
      );
      setBuffer(accumulato);
      setFase("finito");
    } finally {
      if (controllo.current === ac) controllo.current = null;
    }
  }

  function nuovoMessaggio() {
    controllo.current?.abort();
    controllo.current = null;
    setMessaggio("");
    setBuffer("");
    setErroreRichiesta(null);
    setCopia(null);
    setFase("vuoto");
    window.scrollTo({ top: 0, behavior: "smooth" });
    areaTesto.current?.focus();
  }

  function tasti(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      void prepara();
    }
  }

  function selezionaRisposta() {
    const el = riquadroRisposta.current;
    const sel = window.getSelection();
    if (!el || !sel) return;
    const range = document.createRange();
    range.selectNodeContents(el);
    sel.removeAllRanges();
    sel.addRange(range);
  }

  async function copiaRisposta() {
    if (timerCopia.current) clearTimeout(timerCopia.current);
    try {
      if (!navigator.clipboard) throw new Error("clipboard non disponibile");
      await navigator.clipboard.writeText(stato.testo);
      setCopia("copiato");
    } catch {
      selezionaRisposta();
      setCopia("selezionato");
    }
    timerCopia.current = setTimeout(() => setCopia(null), 2500);
  }

  const proposta = stato.proposta;
  const chiedeChiarimento = !!proposta?.domanda && proposta.slot.length === 0;
  const mostraRisultato = fase !== "vuoto";

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Rispondi a una cliente</h1>
        <p className="text-tenue">
          Incolla il messaggio della cliente: preparo la risposta con gli orari liberi.
        </p>
      </header>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void prepara();
        }}
        className="space-y-3"
      >
        <label htmlFor="messaggio" className="sr-only">
          Messaggio della cliente
        </label>
        <textarea
          id="messaggio"
          ref={areaTesto}
          value={messaggio}
          onChange={(e) => setMessaggio(e.target.value)}
          onKeyDown={tasti}
          maxLength={MAX_CARATTERI}
          readOnly={lavora}
          rows={6}
          placeholder="Es. «Ciao! Sabato riesci a farmi colore e piega? Meglio la mattina, grazie»"
          className="block min-h-40 w-full resize-y rounded-2xl border border-bordo bg-superficie px-4 py-3 text-base leading-relaxed text-testo placeholder:text-tenue/70 focus:border-accento focus:outline-none read-only:opacity-70"
        />
        <div className="flex min-h-5 items-center justify-between gap-3 text-sm text-tenue">
          {messaggio.length === 0 && !lavora ? (
            <button
              type="button"
              onClick={() => {
                setMessaggio(ESEMPIO);
                void prepara(ESEMPIO);
              }}
              className="-my-3 inline-flex min-h-11 items-center text-accento underline-offset-4 hover:underline"
            >
              Prova con un esempio
            </button>
          ) : (
            <span className="hidden sm:inline">Ctrl/⌘ + Invio per preparare</span>
          )}
          {messaggio.length >= SOGLIA_CONTATORE && (
            <span
              aria-live="polite"
              className={`ml-auto tabular-nums ${messaggio.length >= MAX_CARATTERI ? "text-errore" : ""}`}
            >
              {messaggio.length}/{MAX_CARATTERI}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="submit"
            disabled={!puoInviare}
            className="h-14 shrink-0 rounded-xl bg-accento sm:flex-1 px-5 text-base font-semibold text-su-accento transition-opacity hover:bg-accento-forte disabled:cursor-not-allowed disabled:opacity-40"
          >
            {lavora ? "Preparo la risposta…" : "Prepara risposta"}
          </button>
          {mostraRisultato && (
            <button
              type="button"
              onClick={nuovoMessaggio}
              className="h-14 rounded-xl border border-bordo px-5 text-base text-tenue transition-colors hover:text-testo"
            >
              Nuovo messaggio
            </button>
          )}
        </div>
      </form>

      <div ref={zonaRisultato} className="scroll-mt-20 space-y-6">
        {!mostraRisultato && <StatoVuoto />}

        {fase === "attesa" && (
          <div
            role="status"
            className="space-y-4 rounded-2xl border border-bordo bg-superficie p-4 sm:p-5"
          >
            <div className="flex items-center gap-3 text-tenue">
              <Puntini />
              <span>Sto leggendo il messaggio e guardando l&apos;agenda…</span>
            </div>
            <div className="space-y-2.5" aria-hidden>
              <div className="h-3 w-11/12 animate-pulse rounded-full bg-superficie-2" />
              <div className="h-3 w-4/5 animate-pulse rounded-full bg-superficie-2 [animation-delay:150ms]" />
              <div className="h-3 w-2/3 animate-pulse rounded-full bg-superficie-2 [animation-delay:300ms]" />
            </div>
          </div>
        )}

        {(stato.testo || (fase === "scrive" && !errore)) && (
          <section
            aria-labelledby="titolo-risposta"
            className="space-y-3 rounded-2xl border border-bordo bg-superficie p-4 sm:p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 id="titolo-risposta" className="text-base font-semibold">
                Risposta pronta
              </h2>
              {fase === "finito" && stato.testo && (
                <button
                  type="button"
                  onClick={copiaRisposta}
                  className={`h-11 min-w-24 rounded-lg border px-4 text-sm font-medium transition-colors ${
                    copia === "copiato"
                      ? "border-successo/50 text-successo"
                      : "border-accento/60 text-accento hover:bg-accento/10"
                  }`}
                >
                  {copia === "copiato" ? "Copiato!" : "Copia"}
                </button>
              )}
            </div>
            <p
              ref={riquadroRisposta}
              aria-live="polite"
              className="whitespace-pre-wrap break-words text-base leading-relaxed text-testo"
            >
              {stato.testo}
              {fase === "scrive" && !stato.datiArrivati && !stato.errore && (
                <span
                  aria-hidden
                  className="ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[0.2em] animate-pulse bg-accento motion-reduce:animate-none"
                />
              )}
            </p>
            {copia === "selezionato" && (
              <p className="text-sm text-tenue">
                Ho selezionato il testo: copialo tenendo premuto (o con Ctrl/⌘ + C).
              </p>
            )}
          </section>
        )}

        {errore && (
          <p
            role="alert"
            className="rounded-2xl border border-errore/40 bg-errore/10 px-4 py-3 text-errore"
          >
            {errore}
          </p>
        )}

        {fase === "finito" && !errore && stato.testo && (
          <>
            {chiedeChiarimento && proposta?.domanda && (
              <div className="rounded-2xl border border-accento/40 bg-accento/10 px-4 py-3">
                <p className="font-medium text-accento">Manca un&apos;informazione</p>
                <p className="mt-1 text-sm text-testo">
                  Prima di proporre orari serve sapere: «{proposta.domanda}». La risposta qui sopra
                  contiene già la domanda: copiala e mandala alla cliente.
                </p>
              </div>
            )}
            {proposta && proposta.slot.length > 0 && (
              <OrariProposti
                key={buffer.length}
                slot={proposta.slot}
                servizioId={proposta.servizioId}
              />
            )}
            {proposta && proposta.slot.length === 0 && !chiedeChiarimento && (
              <p className="text-sm text-tenue">
                Non ci sono orari da proporre per questa richiesta: controlla la risposta prima di
                mandarla.
              </p>
            )}
            {!proposta && (
              <p className="text-sm text-tenue">
                Non ho ricevuto gli orari proposti: puoi comunque copiare la risposta e mettere
                l&apos;appuntamento a mano in Agenda.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function Puntini() {
  return (
    <span aria-hidden className="flex shrink-0 gap-1">
      {[0, 150, 300].map((ritardo) => (
        <span
          key={ritardo}
          className="h-2 w-2 animate-bounce rounded-full bg-accento motion-reduce:animate-none"
          style={{ animationDelay: `${ritardo}ms` }}
        />
      ))}
    </span>
  );
}

function StatoVuoto() {
  const passi = [
    "Copia il messaggio da WhatsApp o Instagram e incollalo qui sopra.",
    "Leggo cosa chiede la cliente e cerco gli orari liberi nella tua agenda.",
    "Copi la risposta e la mandi. Quando la cliente sceglie, tocchi l'orario e finisce in agenda.",
  ];
  return (
    <ol className="space-y-3 rounded-2xl border border-dashed border-bordo px-4 py-5">
      {passi.map((p, i) => (
        <li key={i} className="flex gap-3 text-sm text-tenue">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-superficie-2 text-xs font-semibold text-accento">
            {i + 1}
          </span>
          <span className="pt-0.5">{p}</span>
        </li>
      ))}
    </ol>
  );
}
