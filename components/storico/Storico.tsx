"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Salone, VoceStorico } from "@/lib/tipi";
import { erroreDa, quandoRelativo, slotLeggibile } from "@/components/agenda/date";
import { bottonePrimario, bottoneSecondario, scheda } from "@/components/agenda/ui";

type Stato = { voci: VoceStorico[] } | { errore: string } | null;

/** La schermata Storico: le risposte preparate, dalla più recente. */
export default function Storico() {
  const [stato, setStato] = useState<Stato>(null);
  const [tentativo, setTentativo] = useState(0);
  const [servizi, setServizi] = useState<Record<string, string>>({});
  const [adesso, setAdesso] = useState<Date | null>(null);

  useEffect(() => {
    let attivo = true;
    (async () => {
      try {
        const r = await fetch("/api/storico", { cache: "no-store" });
        if (!r.ok) throw new Error(await erroreDa(r, "Non riesco a caricare lo storico."));
        const voci = (await r.json()) as VoceStorico[];
        const ordinate = (Array.isArray(voci) ? voci : []).slice().sort((a, b) => b.creataIl.localeCompare(a.creataIl));
        if (attivo) {
          setStato({ voci: ordinate });
          setAdesso(new Date());
        }
      } catch (e) {
        if (attivo)
          setStato({
            errore:
              e instanceof Error && e.message !== "Failed to fetch"
                ? e.message
                : "Non riesco a caricare lo storico. Controlla la connessione e riprova.",
          });
      }
    })();
    return () => {
      attivo = false;
    };
  }, [tentativo]);

  useEffect(() => {
    let attivo = true;
    (async () => {
      try {
        const r = await fetch("/api/salone", { cache: "no-store" });
        if (!r.ok) return;
        const s = (await r.json()) as Salone;
        if (attivo) setServizi(Object.fromEntries((s.servizi ?? []).map((x) => [x.id, x.nome])));
      } catch {
        // senza i nomi mostriamo l'id del servizio
      }
    })();
    return () => {
      attivo = false;
    };
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Storico</h1>
        <p className="mt-1 text-sm text-tenue">Le risposte che hai preparato, dalla più recente.</p>
      </div>

      {stato === null && <p className="text-sm text-tenue">Carico lo storico…</p>}

      {stato && "errore" in stato && (
        <div className="rounded-2xl border border-errore/30 bg-errore/10 p-5 text-sm">
          <p className="text-errore">{stato.errore}</p>
          <button
            type="button"
            className={`${bottoneSecondario} mt-3`}
            onClick={() => {
              setStato(null);
              setTentativo((n) => n + 1);
            }}
          >
            Riprova
          </button>
        </div>
      )}

      {stato && "voci" in stato && stato.voci.length === 0 && (
        <div className="rounded-2xl border border-dashed border-bordo p-6 text-center">
          <p className="text-testo">Qui troverai le risposte che prepari</p>
          <p className="mt-1 text-sm text-tenue">Incolla il messaggio di una cliente e prepara la prima risposta.</p>
          <Link href="/app" className={`${bottonePrimario} mt-4`}>
            Vai a Rispondi
          </Link>
        </div>
      )}

      {stato && "voci" in stato && stato.voci.length > 0 && (
        <ul className="space-y-3">
          {stato.voci.map((v) => (
            <Voce key={v.id} voce={v} adesso={adesso} servizi={servizi} />
          ))}
        </ul>
      )}
    </div>
  );
}

const LIMITE = 140;

function Voce({
  voce,
  adesso,
  servizi,
}: {
  voce: VoceStorico;
  adesso: Date | null;
  servizi: Record<string, string>;
}) {
  const [aperto, setAperto] = useState(false);
  const [copiato, setCopiato] = useState<"ok" | "errore" | null>(null);

  const lungo = voce.messaggio.length > LIMITE;
  const messaggio = !lungo || aperto ? voce.messaggio : `${voce.messaggio.slice(0, LIMITE).trimEnd()}…`;
  const p = voce.proposta;
  const servizio = p?.servizioId ? (servizi[p.servizioId] ?? p.servizioId) : null;

  async function copia() {
    try {
      await navigator.clipboard.writeText(voce.risposta);
      setCopiato("ok");
    } catch {
      setCopiato("errore");
    }
    window.setTimeout(() => setCopiato(null), 2000);
  }

  return (
    <li className={`${scheda} p-4 sm:p-5`}>
      <p className="text-xs text-tenue">{adesso ? quandoRelativo(voce.creataIl, adesso) : ""}</p>

      <div className="mt-2">
        <p className="text-xs uppercase tracking-wide text-tenue">Messaggio della cliente</p>
        <p className="mt-1 whitespace-pre-wrap break-words text-sm text-tenue">{messaggio}</p>
        {lungo && (
          <button
            type="button"
            onClick={() => setAperto((x) => !x)}
            aria-expanded={aperto}
            className="-ml-2 inline-flex min-h-11 items-center px-2 text-sm text-accento"
          >
            {aperto ? "Mostra meno" : "Mostra tutto"}
          </button>
        )}
      </div>

      <div className="mt-3 rounded-xl bg-superficie-2 p-3 sm:p-4">
        <p className="text-xs uppercase tracking-wide text-tenue">Risposta preparata</p>
        <p className="mt-1 whitespace-pre-wrap break-words">{voce.risposta || "—"}</p>
      </div>

      {(servizio || (p && p.slot.length > 0) || p?.domanda) && (
        <dl className="mt-3 space-y-2 text-sm">
          {servizio && (
            <div className="flex flex-wrap gap-x-2">
              <dt className="text-tenue">Servizio capito:</dt>
              <dd>{servizio}</dd>
            </div>
          )}
          {p && p.slot.length > 0 && (
            <div>
              <dt className="text-tenue">Orari proposti:</dt>
              <dd>
                <ul className="mt-1 flex flex-wrap gap-2">
                  {p.slot.map((s) => (
                    <li
                      key={s.inizio}
                      className="rounded-full border border-bordo px-3 py-1 text-xs"
                    >
                      {slotLeggibile(s.inizio, s.fine)}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          )}
          {p?.domanda && (
            <div className="flex flex-wrap gap-x-2">
              <dt className="text-tenue">Domanda per la cliente:</dt>
              <dd className="break-words">{p.domanda}</dd>
            </div>
          )}
        </dl>
      )}

      <div className="mt-4 flex items-center gap-3">
        <button type="button" className={bottoneSecondario} onClick={copia} disabled={!voce.risposta}>
          {copiato === "ok" ? "Copiata" : "Copia"}
        </button>
        <span aria-live="polite" className="text-sm">
          {copiato === "ok" && <span className="text-successo">Risposta copiata</span>}
          {copiato === "errore" && <span className="text-errore">Non riesco a copiare: selezionala a mano.</span>}
        </span>
      </div>
    </li>
  );
}
