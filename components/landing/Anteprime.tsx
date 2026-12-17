"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useVisibile } from "./Rivela";
import stili from "./landing.module.css";

/** Scrive un testo una lettera alla volta, quando diventa visibile. */
function useScrittura(testo: string, attivo: boolean, velocitaMs = 28) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!attivo) return;
    const riduci = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (riduci) {
      const t = setTimeout(() => setN(testo.length), 0);
      return () => clearTimeout(t);
    }
    const id = setInterval(() => {
      setN((x) => {
        if (x >= testo.length) {
          clearInterval(id);
          return x;
        }
        return x + 1;
      });
    }, velocitaMs);
    return () => clearInterval(id);
  }, [attivo, testo, velocitaMs]);
  return { scritto: testo.slice(0, n), finito: n >= testo.length };
}

/** Cornice a forma di schermo di telefono, con l'aspetto dell'app vera. */
function Schermo({ titolo, children }: { titolo: string; children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[300px] rounded-[28px] border border-bordo bg-superficie p-2 shadow-[0_20px_60px_-20px_rgb(0_0_0/0.8)]">
      <div className="rounded-[22px] bg-sfondo px-4 pb-5 pt-4">
        <div className="mb-4 flex items-center justify-between text-[11px] text-tenue">
          <span className="flex items-center gap-1.5 font-medium text-testo">
            <span className="h-1.5 w-1.5 rounded-full bg-accento" aria-hidden />
            AgendaPiena
          </span>
          <span>{titolo}</span>
        </div>
        <div className="min-h-[196px]">{children}</div>
      </div>
    </div>
  );
}

const SERVIZI = [
  ["Taglio donna", "45 min"],
  ["Colore", "1 h 30"],
  ["Colore e piega", "2 h"],
];

export function AnteprimaSalone() {
  const { ref, visibile } = useVisibile<HTMLDivElement>();
  return (
    <div ref={ref}>
      <Schermo titolo="Salone">
        <p className="mb-2 text-[11px] uppercase tracking-wider text-tenue">Servizi</p>
        <ul className="space-y-2">
          {SERVIZI.map(([nome, durata], i) => (
            <li
              key={nome}
              className={`flex items-center justify-between rounded-xl border border-bordo bg-superficie px-3 py-2.5 text-sm ${
                visibile ? stili.compari : "opacity-0"
              }`}
              style={{ animationDelay: `${i * 220}ms` }}
            >
              <span>{nome}</span>
              <span className="text-tenue">{durata}</span>
            </li>
          ))}
        </ul>
        <p
          className={`mt-3 text-xs text-tenue ${visibile ? stili.compari : "opacity-0"}`}
          style={{ animationDelay: "800ms" }}
        >
          Mar–Sab · 9:00–19:00
        </p>
      </Schermo>
    </div>
  );
}

const MESSAGGIO = "Ciao! Sabato mattina riesci a farmi colore e piega?";

export function AnteprimaMessaggio() {
  const { ref, visibile } = useVisibile<HTMLDivElement>();
  const { scritto, finito } = useScrittura(MESSAGGIO, visibile, 40);
  return (
    <div ref={ref}>
      <Schermo titolo="Rispondi">
        <p className="mb-2 text-[11px] uppercase tracking-wider text-tenue">Messaggio della cliente</p>
        <div className="min-h-[92px] rounded-xl border border-bordo bg-superficie p-3 text-sm leading-relaxed">
          {scritto}
          {!finito && <span className={stili.cursore} aria-hidden />}
        </div>
        <div
          className={`mt-3 rounded-full bg-accento py-2.5 text-center text-sm font-medium text-su-accento ${
            finito ? stili.pulsa : "opacity-60"
          }`}
        >
          Prepara risposta
        </div>
      </Schermo>
    </div>
  );
}

const RISPOSTA =
  "Ciao! Sabato ho posto alle 9:00 o alle 11:30 per colore e piega. Quale preferisci? 😊";

export function AnteprimaRisposta() {
  const { ref, visibile } = useVisibile<HTMLDivElement>();
  const { scritto, finito } = useScrittura(RISPOSTA, visibile, 26);
  return (
    <div ref={ref}>
      <Schermo titolo="Rispondi">
        <p className="mb-2 text-[11px] uppercase tracking-wider text-tenue">Risposta pronta</p>
        <div className="min-h-[92px] rounded-xl border border-accento/40 bg-superficie p-3 text-sm leading-relaxed">
          {scritto}
          {!finito && <span className={stili.cursore} aria-hidden />}
        </div>
        <div className={`mt-3 flex gap-2 ${finito ? stili.compari : "opacity-0"}`}>
          <span className="flex-1 rounded-full border border-bordo py-2 text-center text-xs">Copia</span>
          <span className="flex-1 rounded-full border border-bordo py-2 text-center text-xs">Sab 9:00</span>
          <span className="flex-1 rounded-full border border-bordo py-2 text-center text-xs">Sab 11:30</span>
        </div>
      </Schermo>
    </div>
  );
}

const GIORNATA = [
  ["9:00", "Colore e piega", "Cliente del messaggio", true],
  ["11:30", "Taglio donna", "Appuntamento già preso", false],
  ["14:00", "Piega", "Appuntamento già preso", false],
] as const;

export function AnteprimaAgenda() {
  const { ref, visibile } = useVisibile<HTMLDivElement>();
  return (
    <div ref={ref}>
      <Schermo titolo="Agenda">
        <p className="mb-2 text-[11px] uppercase tracking-wider text-tenue">Sabato</p>
        <ul className="space-y-2">
          {GIORNATA.map(([ora, servizio, chi, nuovo], i) => (
            <li
              key={ora}
              className={`flex gap-3 rounded-xl border px-3 py-2.5 text-sm ${
                nuovo ? "border-accento/60 bg-accento/10" : "border-bordo bg-superficie"
              } ${visibile ? stili.compari : "opacity-0"}`}
              style={{ animationDelay: nuovo ? "700ms" : `${i * 150}ms` }}
            >
              <span className="w-11 shrink-0 text-tenue">{ora}</span>
              <span>
                <span className="block">{servizio}</span>
                <span className={`block text-xs ${nuovo ? "text-accento" : "text-tenue"}`}>
                  {nuovo ? "Nuovo · confermato" : chi}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </Schermo>
    </div>
  );
}
