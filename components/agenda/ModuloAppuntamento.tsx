"use client";

import Link from "next/link";
import { useState } from "react";
import type { Appuntamento, NuovoAppuntamento, Salone } from "@/lib/tipi";
import { componiInizio, daStringaLocale, erroreDa } from "./date";
import { bottonePrimario, bottoneSecondario, campo, etichetta } from "./ui";

interface Props {
  salone: Salone | null;
  giornoIniziale: string;
  onCreato: (a: Appuntamento) => void;
  onChiudi: () => void;
}

/** Modulo per aggiungere a mano un appuntamento. */
export default function ModuloAppuntamento({ salone, giornoIniziale, onCreato, onChiudi }: Props) {
  const servizi = salone?.servizi ?? [];
  const [nomeCliente, setNomeCliente] = useState("");
  const [servizioId, setServizioId] = useState(servizi[0]?.id ?? "");
  const [giorno, setGiorno] = useState(giornoIniziale);
  const [ora, setOra] = useState("10:00");
  const [nota, setNota] = useState("");
  const [invio, setInvio] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);

  const servizioScelto = servizioId || servizi[0]?.id || "";

  const orario = giorno ? salone?.orari.find((o) => o.giorno === daStringaLocale(giorno).getDay()) : undefined;
  let avviso: string | null = null;
  if (orario?.chiuso) avviso = "Attenzione: quel giorno il salone è chiuso.";
  else if (orario && ora && (ora < orario.apre || ora >= orario.chiude))
    avviso = `Attenzione: quel giorno il salone è aperto dalle ${orario.apre} alle ${orario.chiude}.`;

  async function invia(e: React.FormEvent) {
    e.preventDefault();
    setErrore(null);
    if (!nomeCliente.trim()) return setErrore("Scrivi il nome della cliente.");
    if (!servizioScelto) return setErrore("Scegli un servizio.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(giorno)) return setErrore("Scegli il giorno.");
    if (!/^\d{2}:\d{2}$/.test(ora)) return setErrore("Scegli l'ora.");

    const corpo: NuovoAppuntamento = {
      nomeCliente: nomeCliente.trim(),
      servizioId: servizioScelto,
      inizio: componiInizio(giorno, ora),
      ...(nota.trim() ? { nota: nota.trim() } : {}),
    };

    setInvio(true);
    try {
      const r = await fetch("/api/agenda", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corpo),
      });
      if (r.status === 409) {
        setErrore(await erroreDa(r, "Si sovrappone a un altro appuntamento. Scegli un altro orario."));
        return;
      }
      if (!r.ok) {
        setErrore(await erroreDa(r, "Non sono riuscito a salvare l'appuntamento. Riprova."));
        return;
      }
      onCreato((await r.json()) as Appuntamento);
    } catch {
      setErrore("Connessione non riuscita. Controlla e riprova.");
    } finally {
      setInvio(false);
    }
  }

  if (servizi.length === 0) {
    return (
      <div className="rounded-2xl border border-bordo bg-superficie p-4 text-sm text-tenue">
        Per aggiungere un appuntamento serve almeno un servizio.{" "}
        <Link href="/app/salone" className="text-accento underline underline-offset-4">
          Aggiungilo nella pagina Salone
        </Link>
        .
      </div>
    );
  }

  return (
    <form onSubmit={invia} className="rounded-2xl border border-bordo bg-superficie p-4 sm:p-5" noValidate>
      <h2 className="mb-4 text-lg font-semibold">Nuovo appuntamento</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="ap-nome" className={etichetta}>Nome cliente</label>
          <input
            id="ap-nome"
            className={campo}
            value={nomeCliente}
            onChange={(e) => setNomeCliente(e.target.value)}
            autoComplete="off"
            placeholder="Es. Giulia Rossi"
            required
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="ap-servizio" className={etichetta}>Servizio</label>
          <select
            id="ap-servizio"
            className={campo}
            value={servizioScelto}
            onChange={(e) => setServizioId(e.target.value)}
          >
            {servizi.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nome} · {s.durataMinuti} min
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="ap-giorno" className={etichetta}>Giorno</label>
          <input
            id="ap-giorno"
            type="date"
            className={campo}
            value={giorno}
            onChange={(e) => setGiorno(e.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="ap-ora" className={etichetta}>Ora</label>
          <input
            id="ap-ora"
            type="time"
            step={900}
            className={campo}
            value={ora}
            onChange={(e) => setOra(e.target.value)}
            required
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="ap-nota" className={etichetta}>Nota (facoltativa)</label>
          <input
            id="ap-nota"
            className={campo}
            value={nota}
            onChange={(e) => setNota(e.target.value)}
            autoComplete="off"
            placeholder="Es. porta la foto del colore"
          />
        </div>
      </div>

      {avviso && <p className="mt-4 text-sm text-accento">{avviso}</p>}
      {errore && (
        <p role="alert" className="mt-4 text-sm text-errore">
          {errore}
        </p>
      )}

      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" className={bottoneSecondario} onClick={onChiudi}>
          Annulla
        </button>
        <button type="submit" className={bottonePrimario} disabled={invio}>
          {invio ? "Salvataggio…" : "Aggiungi in agenda"}
        </button>
      </div>
    </form>
  );
}
