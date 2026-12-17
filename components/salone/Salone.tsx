"use client";

import { useEffect, useState } from "react";
import type { OrarioGiorno, Salone as TipoSalone, Servizio } from "@/lib/tipi";
import { NOMI_GIORNI, ORDINE_SETTIMANA, durataLeggibile, erroreDa } from "@/components/agenda/date";
import { bottonePrimario, bottoneSecondario, campo, etichetta, scheda } from "@/components/agenda/ui";

type Esito = { tipo: "ok" | "errore"; testo: string } | null;

const DURATE = Array.from({ length: 32 }, (_, i) => (i + 1) * 15); // 15 min … 8 h

function slug(testo: string): string {
  return (
    testo
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 32) || "servizio"
  );
}

function suffisso(): string {
  return Math.random().toString(36).slice(2, 6);
}

/** Sempre 7 orari, uno per giorno 0–6, anche se il file ne avesse di meno. */
function normalizza(s: TipoSalone): TipoSalone {
  const orari = ([0, 1, 2, 3, 4, 5, 6] as const).map(
    (g): OrarioGiorno =>
      s.orari?.find((o) => o.giorno === g) ?? { giorno: g, chiuso: true, apre: "09:00", chiude: "19:00" },
  );
  return { nome: s.nome ?? "", servizi: s.servizi ?? [], orari };
}

function controlla(s: TipoSalone): string | null {
  if (!s.nome.trim()) return "Scrivi il nome del salone.";
  if (s.servizi.length === 0) return "Serve almeno un servizio.";
  for (const sv of s.servizi) {
    if (!sv.nome.trim()) return "Ogni servizio deve avere un nome.";
    if (!(sv.durataMinuti > 0)) return `La durata di «${sv.nome}» non è valida.`;
  }
  for (const o of s.orari) {
    if (o.chiuso) continue;
    if (!o.apre || !o.chiude) return `Indica gli orari di ${NOMI_GIORNI[o.giorno]}.`;
    if (o.apre >= o.chiude) return `Di ${NOMI_GIORNI[o.giorno]} l'apertura deve essere prima della chiusura.`;
  }
  return null;
}

/** La schermata Salone: nome, servizi e orari di apertura. */
export default function Salone() {
  const [originale, setOriginale] = useState<string | null>(null);
  const [bozza, setBozza] = useState<TipoSalone | null>(null);
  const [erroreCarica, setErroreCarica] = useState<string | null>(null);
  const [tentativo, setTentativo] = useState(0);
  const [salvataggio, setSalvataggio] = useState(false);
  const [esito, setEsito] = useState<Esito>(null);

  useEffect(() => {
    let attivo = true;
    (async () => {
      try {
        const r = await fetch("/api/salone", { cache: "no-store" });
        if (!r.ok) throw new Error(await erroreDa(r, "Non riesco a leggere i dati del salone."));
        const s = normalizza((await r.json()) as TipoSalone);
        if (!attivo) return;
        setBozza(s);
        setOriginale(JSON.stringify(s));
        setErroreCarica(null);
      } catch (e) {
        if (attivo)
          setErroreCarica(
            e instanceof Error && e.message !== "Failed to fetch"
              ? e.message
              : "Non riesco a leggere i dati del salone. Controlla la connessione e riprova.",
          );
      }
    })();
    return () => {
      attivo = false;
    };
  }, [tentativo]);

  const modificato = bozza !== null && JSON.stringify(bozza) !== originale;

  useEffect(() => {
    if (!modificato) return;
    const avvisa = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    // Anche i link interni (menu in basso o in alto) chiedono conferma prima di uscire.
    const clic = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a[href]");
      if (!link || link.getAttribute("target") === "_blank") return;
      if (!window.confirm("Hai modifiche non salvate. Vuoi uscire senza salvare?")) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", avvisa);
    document.addEventListener("click", clic, true);
    return () => {
      window.removeEventListener("beforeunload", avvisa);
      document.removeEventListener("click", clic, true);
    };
  }, [modificato]);

  if (!bozza) {
    return (
      <div className="space-y-5">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Salone</h1>
        {erroreCarica ? (
          <div className="rounded-2xl border border-errore/30 bg-errore/10 p-5 text-sm">
            <p className="text-errore">{erroreCarica}</p>
            <button
              type="button"
              className={`${bottoneSecondario} mt-3`}
              onClick={() => {
                setErroreCarica(null);
                setTentativo((n) => n + 1);
              }}
            >
              Riprova
            </button>
          </div>
        ) : (
          <p className="text-sm text-tenue">Carico i dati del salone…</p>
        )}
      </div>
    );
  }

  const cambia = (f: (s: TipoSalone) => TipoSalone) => {
    setBozza((s) => (s ? f(s) : s));
    setEsito(null);
  };

  const cambiaServizio = (id: string, parte: Partial<Servizio>) =>
    cambia((s) => ({ ...s, servizi: s.servizi.map((x) => (x.id === id ? { ...x, ...parte } : x)) }));

  const cambiaOrario = (giorno: number, parte: Partial<OrarioGiorno>) =>
    cambia((s) => ({ ...s, orari: s.orari.map((o) => (o.giorno === giorno ? { ...o, ...parte } : o)) }));

  function aggiungiServizio() {
    cambia((s) => ({
      ...s,
      servizi: [...s.servizi, { id: `nuovo-${suffisso()}`, nome: "", durataMinuti: 30 }],
    }));
  }

  async function salva() {
    if (!bozza) return;
    const pulito: TipoSalone = {
      nome: bozza.nome.trim(),
      servizi: bozza.servizi.map((sv) => ({
        ...sv,
        nome: sv.nome.trim(),
        // I servizi nuovi prendono l'id dal nome: slug + suffisso breve.
        id: sv.id.startsWith("nuovo-") ? `${slug(sv.nome)}-${sv.id.slice(6)}` : sv.id,
      })),
      orari: bozza.orari,
    };
    const problema = controlla(pulito);
    if (problema) {
      setEsito({ tipo: "errore", testo: problema });
      return;
    }
    setSalvataggio(true);
    setEsito(null);
    try {
      const r = await fetch("/api/salone", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pulito),
      });
      if (!r.ok) {
        setEsito({ tipo: "errore", testo: await erroreDa(r, "Non sono riuscito a salvare. Riprova.") });
        return;
      }
      const salvato = normalizza((await r.json()) as TipoSalone);
      setBozza(salvato);
      setOriginale(JSON.stringify(salvato));
      setEsito({ tipo: "ok", testo: "Salvato" });
    } catch {
      setEsito({ tipo: "errore", testo: "Connessione non riuscita. Le modifiche non sono salvate: riprova." });
    } finally {
      setSalvataggio(false);
    }
  }

  return (
    <div className="space-y-6 pb-20 sm:pb-0">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Salone</h1>
        <p className="mt-1 text-sm text-tenue">
          Servizi e orari servono a calcolare gli spazi liberi da proporre alle clienti.
        </p>
      </div>

      <section className={`${scheda} p-4 sm:p-5`}>
        <label htmlFor="sal-nome" className={etichetta}>Nome del salone</label>
        <input
          id="sal-nome"
          className={campo}
          value={bozza.nome}
          onChange={(e) => cambia((s) => ({ ...s, nome: e.target.value }))}
          placeholder="Es. Salone Giulia"
          autoComplete="organization"
        />
      </section>

      <section className={`${scheda} p-4 sm:p-5`} aria-labelledby="titolo-servizi">
        <div className="mb-4 flex items-baseline justify-between gap-2">
          <h2 id="titolo-servizi" className="text-lg font-semibold">Servizi</h2>
          <span className="text-xs text-tenue">durata a passi di 15 min</span>
        </div>
        {bozza.servizi.length === 0 && (
          <p className="mb-3 text-sm text-tenue">Nessun servizio. Aggiungi almeno quello che fai più spesso.</p>
        )}
        <ul className="space-y-3">
          {bozza.servizi.map((sv, i) => {
            const durate = DURATE.includes(sv.durataMinuti)
              ? DURATE
              : [...DURATE, sv.durataMinuti].sort((x, y) => x - y);
            return (
              <li key={sv.id} className="flex flex-wrap items-end gap-2 rounded-xl bg-superficie-2 p-3 sm:flex-nowrap">
                <div className="min-w-0 basis-full sm:flex-1 sm:basis-auto">
                  <label htmlFor={`sv-nome-${sv.id}`} className="mb-1 block text-xs text-tenue">
                    Nome
                  </label>
                  <input
                    id={`sv-nome-${sv.id}`}
                    className={campo}
                    value={sv.nome}
                    onChange={(e) => cambiaServizio(sv.id, { nome: e.target.value })}
                    placeholder="Es. Taglio donna"
                    autoFocus={sv.id.startsWith("nuovo-") && i === bozza.servizi.length - 1 && !sv.nome}
                  />
                </div>
                <div className="min-w-0 flex-1 sm:w-40 sm:flex-none">
                  <label htmlFor={`sv-durata-${sv.id}`} className="mb-1 block text-xs text-tenue">
                    Durata
                  </label>
                  <select
                    id={`sv-durata-${sv.id}`}
                    className={campo}
                    value={sv.durataMinuti}
                    onChange={(e) => cambiaServizio(sv.id, { durataMinuti: Number(e.target.value) })}
                  >
                    {durate.map((m) => (
                      <option key={m} value={m}>
                        {durataLeggibile(m)}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() => cambia((s) => ({ ...s, servizi: s.servizi.filter((x) => x.id !== sv.id) }))}
                  className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl px-3 text-sm text-tenue transition-colors hover:bg-sfondo hover:text-errore"
                  aria-label={`Rimuovi ${sv.nome || "servizio"}`}
                >
                  Rimuovi
                </button>
              </li>
            );
          })}
        </ul>
        <button type="button" className={`${bottoneSecondario} mt-4 w-full sm:w-auto`} onClick={aggiungiServizio}>
          <span aria-hidden className="text-lg leading-none">+</span> Aggiungi servizio
        </button>
      </section>

      <section className={`${scheda} p-4 sm:p-5`} aria-labelledby="titolo-orari">
        <h2 id="titolo-orari" className="mb-4 text-lg font-semibold">Orari di apertura</h2>
        <ul className="divide-y divide-bordo">
          {ORDINE_SETTIMANA.map((g) => {
            const o = bozza.orari.find((x) => x.giorno === g)!;
            const aperto = !o.chiuso;
            return (
              <li key={g} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3 first:pt-0 last:pb-0">
                <span className="w-24 shrink-0 font-medium capitalize">{NOMI_GIORNI[g]}</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={aperto}
                  aria-label={`${NOMI_GIORNI[g]}: ${aperto ? "aperto" : "chiuso"}`}
                  onClick={() => cambiaOrario(g, { chiuso: aperto })}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full pr-1 text-sm"
                >
                  <span
                    aria-hidden
                    className={`relative inline-block h-6 w-11 rounded-full transition-colors ${
                      aperto ? "bg-accento" : "bg-bordo"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-testo shadow transition-all ${
                        aperto ? "left-[1.375rem]" : "left-0.5"
                      }`}
                    />
                  </span>
                  <span className={aperto ? "text-testo" : "text-tenue"}>{aperto ? "Aperto" : "Chiuso"}</span>
                </button>
                {aperto && (
                  <div className="flex basis-full items-center gap-2 sm:ml-auto sm:basis-auto">
                    <label className="sr-only" htmlFor={`apre-${g}`}>Apre {NOMI_GIORNI[g]}</label>
                    <input
                      id={`apre-${g}`}
                      type="time"
                      step={900}
                      className={`${campo} sm:w-32`}
                      value={o.apre}
                      onChange={(e) => cambiaOrario(g, { apre: e.target.value })}
                    />
                    <span className="text-tenue" aria-hidden>–</span>
                    <label className="sr-only" htmlFor={`chiude-${g}`}>Chiude {NOMI_GIORNI[g]}</label>
                    <input
                      id={`chiude-${g}`}
                      type="time"
                      step={900}
                      className={`${campo} sm:w-32`}
                      value={o.chiude}
                      onChange={(e) => cambiaOrario(g, { chiude: e.target.value })}
                    />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <div
        className="fixed inset-x-0 z-20 border-t border-bordo/70 bg-sfondo/95 px-4 py-3 backdrop-blur sm:static sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none"
        style={{ bottom: "calc(56px + env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto flex max-w-5xl items-center gap-3 sm:justify-end">
          <p
            aria-live="polite"
            className={`min-w-0 flex-1 text-sm sm:flex-none ${
              esito?.tipo === "errore" ? "text-errore" : esito?.tipo === "ok" ? "text-successo" : "text-tenue"
            }`}
          >
            {esito ? esito.testo : modificato ? "Modifiche non salvate" : ""}
          </p>
          <button
            type="button"
            className={`${bottonePrimario} shrink-0`}
            onClick={salva}
            disabled={salvataggio || !modificato}
          >
            {salvataggio ? "Salvo…" : "Salva"}
          </button>
        </div>
      </div>
    </div>
  );
}
