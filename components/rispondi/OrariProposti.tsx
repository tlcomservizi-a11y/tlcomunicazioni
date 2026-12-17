"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import type { Appuntamento, ErroreApi, NuovoAppuntamento, Slot } from "@/lib/tipi";
import { formattaGiornoEOra, formattaSlot } from "./formatta";

interface Props {
  slot: Slot[];
  servizioId: string | null;
}

type Esito =
  | { tipo: "fatto"; nome: string; inizio: string }
  | { tipo: "errore"; messaggio: string }
  | null;

/** Gli orari proposti: si tocca quello scelto dalla cliente e lo si mette in agenda. */
export default function OrariProposti({ slot, servizioId }: Props) {
  const [scelto, setScelto] = useState<string | null>(null);
  const [nome, setNome] = useState("");
  const [invio, setInvio] = useState(false);
  const [esito, setEsito] = useState<Esito>(null);
  const [occupati, setOccupati] = useState<string[]>([]);

  function scegli(inizio: string) {
    setEsito(null);
    setScelto((prima) => (prima === inizio ? null : inizio));
  }

  async function conferma(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nomeCliente = nome.trim();
    if (!scelto || !servizioId || !nomeCliente || invio) return;

    setInvio(true);
    setEsito(null);
    const corpo: NuovoAppuntamento = { nomeCliente, servizioId, inizio: scelto };
    try {
      const res = await fetch("/api/agenda", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corpo),
      });
      if (res.status === 201 || res.ok) {
        const creato = (await res.json().catch(() => null)) as Appuntamento | null;
        setEsito({ tipo: "fatto", nome: nomeCliente, inizio: creato?.inizio ?? scelto });
        setScelto(null);
        setNome("");
      } else if (res.status === 409) {
        setOccupati((o) => [...o, scelto]);
        setScelto(null);
        setEsito({
          tipo: "errore",
          messaggio: "Quell'orario nel frattempo è stato occupato: scegline un altro.",
        });
      } else {
        const dato = (await res.json().catch(() => null)) as ErroreApi | null;
        setEsito({
          tipo: "errore",
          messaggio: dato?.errore || `Non sono riuscito a salvare l'appuntamento (codice ${res.status}). Riprova.`,
        });
      }
    } catch {
      setEsito({
        tipo: "errore",
        messaggio: "Non riesco a contattare l'app. Controlla che sia accesa e riprova.",
      });
    } finally {
      setInvio(false);
    }
  }

  return (
    <section aria-labelledby="titolo-orari" className="space-y-3">
      <div>
        <h2 id="titolo-orari" className="text-base font-semibold">
          Orari proposti
        </h2>
        <p className="text-sm text-tenue">
          Quando la cliente sceglie, tocca l&apos;orario per metterlo in agenda.
        </p>
      </div>

      {!servizioId && (
        <p className="rounded-xl border border-bordo bg-superficie-2 px-4 py-3 text-sm text-tenue">
          Non ho capito con certezza il servizio, quindi non posso prenotare da qui: aggiungi
          l&apos;appuntamento a mano dall&apos;
          <Link href="/app/agenda" className="text-accento underline underline-offset-4">
            Agenda
          </Link>
          .
        </p>
      )}

      <ul className="grid gap-2 sm:grid-cols-2">
        {slot.map((s) => {
          const attivo = scelto === s.inizio;
          const occupato = occupati.includes(s.inizio);
          return (
            <li key={s.inizio} className={attivo ? "sm:col-span-2" : undefined}>
              <button
                type="button"
                onClick={() => scegli(s.inizio)}
                disabled={!servizioId || occupato || invio}
                aria-expanded={attivo}
                className={`flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-base font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                  attivo
                    ? "border-accento bg-accento/10 text-testo"
                    : "border-bordo bg-superficie-2 hover:border-accento/60"
                }`}
              >
                <span className={occupato ? "line-through" : undefined}>
                  {formattaSlot(s.inizio, s.fine)}
                </span>
                <span className="shrink-0 text-sm text-tenue">
                  {occupato ? "occupato" : attivo ? "chiudi" : "prenota"}
                </span>
              </button>

              {attivo && (
                <form
                  onSubmit={conferma}
                  className="mt-2 space-y-3 rounded-xl border border-bordo bg-superficie p-4"
                >
                  <label htmlFor="nome-cliente" className="block text-sm font-medium">
                    Nome della cliente
                  </label>
                  <input
                    id="nome-cliente"
                    type="text"
                    required
                    autoFocus
                    autoComplete="off"
                    autoCapitalize="words"
                    enterKeyHint="done"
                    maxLength={80}
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Es. Giulia Rossi"
                    className="h-12 w-full rounded-lg border border-bordo bg-sfondo px-3 text-base text-testo placeholder:text-tenue/70 focus:border-accento focus:outline-none"
                  />
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <button
                      type="submit"
                      disabled={!nome.trim() || invio}
                      className="h-12 flex-1 rounded-lg bg-accento px-4 font-semibold text-su-accento transition-opacity disabled:opacity-50"
                    >
                      {invio ? "Salvo…" : "Metti in agenda"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setScelto(null)}
                      className="h-12 rounded-lg border border-bordo px-4 text-tenue hover:text-testo"
                    >
                      Annulla
                    </button>
                  </div>
                </form>
              )}
            </li>
          );
        })}
      </ul>

      <div aria-live="polite">
        {esito?.tipo === "fatto" && (
          <p className="rounded-xl border border-successo/40 bg-successo/10 px-4 py-3 text-sm text-successo">
            Fatto: {esito.nome} è in agenda {formattaGiornoEOra(esito.inizio)}.{" "}
            <Link
              href="/app/agenda"
              className="inline-flex min-h-11 items-center font-medium underline underline-offset-4"
            >
              Apri l&apos;Agenda
            </Link>
          </p>
        )}
        {esito?.tipo === "errore" && (
          <p role="alert" className="rounded-xl border border-errore/40 bg-errore/10 px-4 py-3 text-sm text-errore">
            {esito.messaggio}
          </p>
        )}
      </div>
    </section>
  );
}
