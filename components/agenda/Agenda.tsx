"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Appuntamento, Salone } from "@/lib/tipi";
import {
  aGiornoIso,
  aggiungiGiorni,
  daStringaLocale,
  erroreDa,
  giornoDi,
  giornoEsteso,
  intervalloSettimana,
  lunediDi,
  oraDi,
} from "./date";
import ModuloAppuntamento from "./ModuloAppuntamento";
import { bottonePrimario, bottoneSecondario } from "./ui";

type Stato<T> = { chiave: string; dati: T } | { chiave: string; errore: string };

/** La schermata Agenda: una settimana da lunedì a domenica. */
export default function Agenda() {
  const [lunedi, setLunedi] = useState<Date>(() => lunediDi(new Date()));
  const [oggi] = useState(() => aGiornoIso(new Date()));
  const [salone, setSalone] = useState<Salone | null>(null);
  const [erroreSalone, setErroreSalone] = useState<string | null>(null);
  const [agenda, setAgenda] = useState<Stato<Appuntamento[]> | null>(null);
  const [ricarica, setRicarica] = useState(0);
  const [moduloAperto, setModuloAperto] = useState(false);
  const [messaggio, setMessaggio] = useState<string | null>(null);

  const da = aGiornoIso(lunedi);
  const a = aGiornoIso(aggiungiGiorni(lunedi, 6));
  const chiave = `${da}|${a}|${ricarica}`;

  useEffect(() => {
    let attivo = true;
    (async () => {
      try {
        const r = await fetch("/api/salone", { cache: "no-store" });
        if (!r.ok) throw new Error(await erroreDa(r, "Non riesco a leggere i dati del salone."));
        const s = (await r.json()) as Salone;
        if (attivo) setSalone(s);
      } catch (e) {
        if (attivo) setErroreSalone(e instanceof Error ? e.message : "Non riesco a leggere i dati del salone.");
      }
    })();
    return () => {
      attivo = false;
    };
  }, []);

  useEffect(() => {
    let attivo = true;
    const [d, f] = chiave.split("|");
    (async () => {
      try {
        const r = await fetch(`/api/agenda?da=${d}&a=${f}`, { cache: "no-store" });
        if (!r.ok) throw new Error(await erroreDa(r, "Non riesco a caricare l'agenda."));
        const lista = (await r.json()) as Appuntamento[];
        if (attivo) setAgenda({ chiave, dati: Array.isArray(lista) ? lista : [] });
      } catch (e) {
        if (attivo)
          setAgenda({
            chiave,
            errore:
              e instanceof Error && e.message !== "Failed to fetch"
                ? e.message
                : "Non riesco a caricare l'agenda. Controlla la connessione e riprova.",
          });
      }
    })();
    return () => {
      attivo = false;
    };
  }, [chiave]);

  const caricamento = !agenda || agenda.chiave !== chiave;
  const appuntamenti = useMemo(
    () => (agenda && "dati" in agenda ? agenda.dati : []),
    [agenda],
  );

  const giorni = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const data = aggiungiGiorni(lunedi, i);
        const iso = aGiornoIso(data);
        const orario = salone?.orari.find((o) => o.giorno === data.getDay());
        return {
          data,
          iso,
          orario,
          lista: appuntamenti
            .filter((x) => giornoDi(x.inizio) === iso)
            .sort((x, y) => x.inizio.localeCompare(y.inizio)),
        };
      }),
    [lunedi, salone, appuntamenti],
  );

  const nomeServizio = (id: string) => salone?.servizi.find((s) => s.id === id)?.nome ?? "Servizio non più in elenco";

  const settimanaCorrente = da === aGiornoIso(lunediDi(new Date()));
  const giornoPerModulo = oggi >= da && oggi <= a ? oggi : da;

  function mostra(m: string) {
    setMessaggio(m);
    window.setTimeout(() => setMessaggio((x) => (x === m ? null : x)), 3000);
  }

  function creato(ap: Appuntamento) {
    setModuloAperto(false);
    const nuovoLunedi = lunediDi(daStringaLocale(ap.inizio));
    if (aGiornoIso(nuovoLunedi) !== da) setLunedi(nuovoLunedi);
    else
      setAgenda((s) =>
        s && "dati" in s ? { ...s, dati: [...s.dati, ap].sort((x, y) => x.inizio.localeCompare(y.inizio)) } : s,
      );
    mostra(`Appuntamento di ${ap.nomeCliente} aggiunto.`);
  }

  function cancellato(id: string) {
    setAgenda((s) => (s && "dati" in s ? { ...s, dati: s.dati.filter((x) => x.id !== id) } : s));
    mostra("Appuntamento cancellato.");
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Agenda</h1>
          <p className="mt-1 text-sm text-tenue">{intervalloSettimana(lunedi)}</p>
        </div>
        {!moduloAperto && (
          <button type="button" className={bottonePrimario} onClick={() => setModuloAperto(true)}>
            <span aria-hidden className="text-lg leading-none">+</span> Aggiungi
          </button>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          className={`${bottoneSecondario} w-11 px-0`}
          onClick={() => setLunedi((l) => aggiungiGiorni(l, -7))}
          aria-label="Settimana prima"
        >
          <span aria-hidden>‹</span>
        </button>
        <button
          type="button"
          className={bottoneSecondario}
          onClick={() => setLunedi(lunediDi(new Date()))}
          disabled={settimanaCorrente}
        >
          Oggi
        </button>
        <button
          type="button"
          className={`${bottoneSecondario} w-11 px-0`}
          onClick={() => setLunedi((l) => aggiungiGiorni(l, 7))}
          aria-label="Settimana dopo"
        >
          <span aria-hidden>›</span>
        </button>
        {caricamento && <span className="ml-1 text-sm text-tenue">Carico…</span>}
      </div>

      {moduloAperto && (
        <ModuloAppuntamento
          key={giornoPerModulo}
          salone={salone}
          giornoIniziale={giornoPerModulo}
          onCreato={creato}
          onChiudi={() => setModuloAperto(false)}
        />
      )}

      <div aria-live="polite" className="min-h-0">
        {messaggio && (
          <p className="rounded-xl border border-successo/30 bg-successo/10 px-4 py-3 text-sm text-successo">
            {messaggio}
          </p>
        )}
      </div>

      {erroreSalone && (
        <p className="rounded-xl border border-errore/30 bg-errore/10 px-4 py-3 text-sm text-errore">
          {erroreSalone} I nomi dei servizi e i giorni di chiusura potrebbero mancare.
        </p>
      )}

      {agenda && agenda.chiave === chiave && "errore" in agenda ? (
        <div className="rounded-2xl border border-errore/30 bg-errore/10 p-5 text-sm">
          <p className="text-errore">{agenda.errore}</p>
          <button type="button" className={`${bottoneSecondario} mt-3`} onClick={() => setRicarica((n) => n + 1)}>
            Riprova
          </button>
        </div>
      ) : (
        <>
          {!caricamento && appuntamenti.length === 0 && !moduloAperto && (
            <div className="rounded-2xl border border-dashed border-bordo p-5 text-sm text-tenue">
              <p className="text-testo">Nessun appuntamento questa settimana.</p>
              <p className="mt-1">
                Quando una cliente conferma un orario dalla pagina Rispondi, lo trovi qui. Puoi anche
                aggiungerlo a mano.
              </p>
            </div>
          )}

          <ol className={`grid gap-3 sm:grid-cols-2 lg:grid-cols-3 ${caricamento ? "opacity-60" : ""}`}>
            {giorni.map((g) => {
              const eOggi = g.iso === oggi;
              const chiuso = g.orario?.chiuso ?? false;
              return (
                <li
                  key={g.iso}
                  className={`rounded-2xl border bg-superficie p-4 ${eOggi ? "border-accento/60" : "border-bordo"}`}
                >
                  <div className="mb-3 flex items-baseline justify-between gap-2">
                    <h2 className="font-medium capitalize">
                      {giornoEsteso(g.data)}
                      {eOggi && <span className="ml-2 text-xs font-normal normal-case text-accento">oggi</span>}
                    </h2>
                    <span className="shrink-0 text-xs text-tenue">
                      {chiuso ? "Chiuso" : g.orario ? `${g.orario.apre}–${g.orario.chiude}` : ""}
                    </span>
                  </div>
                  {g.lista.length === 0 ? (
                    chiuso ? null : (
                      <p className="text-sm text-tenue">{caricamento ? "…" : "Libero"}</p>
                    )
                  ) : (
                    <ul className="space-y-2">
                      {g.lista.map((ap) => (
                        <VoceAppuntamento
                          key={ap.id}
                          ap={ap}
                          servizio={nomeServizio(ap.servizioId)}
                          onCancellato={cancellato}
                        />
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ol>
        </>
      )}
    </div>
  );
}

/** Un appuntamento, con cancellazione a due tocchi. */
function VoceAppuntamento({
  ap,
  servizio,
  onCancellato,
}: {
  ap: Appuntamento;
  servizio: string;
  onCancellato: (id: string) => void;
}) {
  const [conferma, setConferma] = useState(false);
  const [invio, setInvio] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  async function tocca() {
    if (!conferma) {
      setConferma(true);
      setErrore(null);
      timer.current = window.setTimeout(() => setConferma(false), 4000);
      return;
    }
    if (timer.current) window.clearTimeout(timer.current);
    setInvio(true);
    try {
      const r = await fetch(`/api/agenda/${encodeURIComponent(ap.id)}`, { method: "DELETE" });
      if (r.ok || r.status === 404) {
        onCancellato(ap.id);
        return;
      }
      setErrore(await erroreDa(r, "Non sono riuscito a cancellarlo. Riprova."));
    } catch {
      setErrore("Connessione non riuscita. Riprova.");
    } finally {
      setInvio(false);
      setConferma(false);
    }
  }

  return (
    <li className="flex items-start gap-3 rounded-xl bg-superficie-2 p-3">
      <div className="w-[3.25rem] shrink-0 pt-0.5 text-sm tabular-nums">
        <div className="font-medium text-testo">{oraDi(ap.inizio)}</div>
        <div className="text-tenue">{oraDi(ap.fine)}</div>
      </div>
      <div className="min-w-0 flex-1">
        <p className="break-words font-medium">{ap.nomeCliente}</p>
        <p className="break-words text-sm text-tenue">{servizio}</p>
        {ap.nota && <p className="mt-1 break-words text-sm text-tenue/90 italic">{ap.nota}</p>}
        {errore && <p role="alert" className="mt-1 text-sm text-errore">{errore}</p>}
      </div>
      <button
        type="button"
        onClick={tocca}
        disabled={invio}
        aria-label={conferma ? `Conferma cancellazione di ${ap.nomeCliente}` : `Cancella appuntamento di ${ap.nomeCliente}`}
        className={`-mr-1 -mt-1 inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full px-3 text-sm transition-colors disabled:opacity-50 ${
          conferma ? "bg-errore/15 font-medium text-errore" : "text-tenue hover:bg-sfondo hover:text-errore"
        }`}
      >
        {invio ? "…" : conferma ? "Sicuro?" : <span aria-hidden className="text-lg leading-none">×</span>}
      </button>
    </li>
  );
}
