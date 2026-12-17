import Link from "next/link";
import Rivela from "@/components/landing/Rivela";
import {
  AnteprimaAgenda,
  AnteprimaMessaggio,
  AnteprimaRisposta,
  AnteprimaSalone,
} from "@/components/landing/Anteprime";
import stili from "@/components/landing/landing.module.css";
import { PREZZO_MENSILE_EURO, PROVE_GRATUITE } from "@/lib/prezzo";

const PROBLEMI = [
  {
    titolo: "Il messaggio arriva mentre hai le mani nel colore.",
    testo: "«Sabato riesci?» Lo leggi alle 11. Rispondi la sera, se te ne ricordi.",
  },
  {
    titolo: "Per rispondere devi aprire l'agenda e contare.",
    testo: "Quanto dura il servizio, cosa è libero, cosa si incastra. Ogni volta da capo.",
  },
  {
    titolo: "Chi aspetta, intanto, prenota altrove.",
    testo: "Una risposta in ritardo è una poltrona vuota.",
  },
];

const PASSI = [
  {
    titolo: "Imposta il salone, una volta",
    testo: "I tuoi servizi con la loro durata e gli orari di apertura. Fatto una volta, vale sempre.",
    Anteprima: AnteprimaSalone,
  },
  {
    titolo: "Incolla il messaggio della cliente",
    testo: "Copi il messaggio da WhatsApp o Instagram e lo incolli. Nient'altro da scrivere.",
    Anteprima: AnteprimaMessaggio,
  },
  {
    titolo: "La risposta si scrive da sola",
    testo: "Con gli orari davvero liberi, nel tono giusto. La copi e la mandi.",
    Anteprima: AnteprimaRisposta,
  },
  {
    titolo: "Lei conferma, tu tocchi l'orario",
    testo: "Un tocco e l'appuntamento è in agenda. Nessun doppio inserimento.",
    Anteprima: AnteprimaAgenda,
  },
];

const RISULTATI = [
  ["Rispondi subito", "Anche tra una cliente e l'altra, dal telefono, con una mano."],
  ["Mai un orario sbagliato", "Proponi solo spazi davvero liberi, già calcolati sulla durata del servizio."],
  ["Messaggi che suonano tuoi", "Cordiali, brevi, pronti da copiare. Niente da correggere."],
  ["L'agenda sempre in ordine", "Ogni conferma finisce al suo posto, senza riscrivere niente."],
];

const DOMANDE = [
  [
    "Devo collegare il mio WhatsApp?",
    "No. Copi il messaggio della cliente e lo incolli in AgendaPiena. La risposta la mandi tu, dal tuo telefono, come sempre.",
  ],
  [
    "E se propone un orario che non ho libero?",
    "Non può. Gli orari liberi li calcola l'app dalla tua agenda e dalla durata del servizio. L'AI sceglie solo tra quelli.",
  ],
  [
    "E se il messaggio non è chiaro?",
    "Non tira a indovinare: ti prepara una domanda gentile da fare alla cliente, per capire servizio o giorno.",
  ],
  [
    "Funziona dal telefono?",
    "Sì, è pensata per il telefono: pulsanti grandi, tutto a portata di pollice.",
  ],
  [
    "Cosa serve per iniziare?",
    "Solo i tuoi servizi con la loro durata e gli orari di apertura. Dopo, incolli il primo messaggio.",
  ],
];

function PulsantePrincipale({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/app"
      className={`inline-flex h-12 items-center justify-center rounded-full bg-accento px-7 font-medium text-su-accento transition hover:bg-accento-forte focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accento ${className}`}
    >
      Prova gratis
    </Link>
  );
}

export default function Landing() {
  return (
    <div className="flex-1 overflow-x-hidden">
      {/* Barra in alto */}
      <header className="absolute inset-x-0 top-0 z-20">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="h-2.5 w-2.5 rounded-full bg-accento" aria-hidden />
            AgendaPiena
          </Link>
          <Link
            href="/app"
            className="rounded-full border border-bordo px-4 py-2 text-sm text-testo transition hover:border-accento/60"
          >
            Apri l&apos;app
          </Link>
        </div>
      </header>

      {/* 1. In alto */}
      <section className={`relative ${stili.bagliore}`}>
        <div className="mx-auto flex min-h-[92svh] max-w-6xl flex-col items-center justify-center px-5 pb-20 pt-32 text-center sm:px-8">
          <Rivela>
            <p className="mb-6 text-xs font-medium uppercase tracking-[0.25em] text-accento">
              Per parrucchieri
            </p>
          </Rivela>
          <Rivela ritardo={80}>
            <h1 className="text-balance text-6xl font-semibold leading-[0.95] tracking-tight sm:text-8xl md:text-9xl">
              Agenda piena.
              <br />
              <span className="text-accento">Telefono giù.</span>
            </h1>
          </Rivela>
          <Rivela ritardo={180}>
            <p className="mx-auto mt-8 max-w-xl text-pretty text-lg leading-relaxed text-tenue sm:text-xl">
              AgendaPiena prepara le risposte ai messaggi delle tue clienti, con gli orari liberi giusti.
              Tu copi, invii e torni alla poltrona.
            </p>
          </Rivela>
          <Rivela ritardo={260}>
            <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
              <PulsantePrincipale />
              <a
                href="#come-funziona"
                className="inline-flex h-12 items-center justify-center rounded-full px-6 text-testo transition hover:text-accento"
              >
                Guarda come funziona ↓
              </a>
            </div>
          </Rivela>
        </div>
      </section>

      {/* 2. Il problema */}
      <section className="border-t border-bordo/60">
        <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
          <Rivela>
            <p className="text-xs font-medium uppercase tracking-[0.25em] text-accento">Il problema</p>
            <h2 className="mt-4 max-w-3xl text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
              Le clienti scrivono quando vogliono. Tu hai le mani occupate.
            </h2>
          </Rivela>
          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {PROBLEMI.map((p, i) => (
              <Rivela key={p.titolo} ritardo={i * 100}>
                <div className="h-full rounded-3xl border border-bordo bg-superficie p-7">
                  <h3 className="text-lg font-medium leading-snug">{p.titolo}</h3>
                  <p className="mt-3 leading-relaxed text-tenue">{p.testo}</p>
                </div>
              </Rivela>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Come funziona */}
      <section id="come-funziona" className="scroll-mt-8 border-t border-bordo/60">
        <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
          <Rivela>
            <p className="text-xs font-medium uppercase tracking-[0.25em] text-accento">Come funziona</p>
            <h2 className="mt-4 max-w-3xl text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
              Quattro passi. Il secondo dura dieci secondi.
            </h2>
          </Rivela>
          <ol className="mt-16 space-y-24 sm:space-y-32">
            {PASSI.map(({ titolo, testo, Anteprima }, i) => (
              <li
                key={titolo}
                className="grid items-center gap-10 md:grid-cols-2 md:gap-16"
              >
                <Rivela className={i % 2 === 1 ? "md:order-2" : ""}>
                  <span className="font-mono text-sm text-accento">0{i + 1}</span>
                  <h3 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{titolo}</h3>
                  <p className="mt-4 max-w-md text-lg leading-relaxed text-tenue">{testo}</p>
                </Rivela>
                <Rivela ritardo={120}>
                  <Anteprima />
                </Rivela>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 4. Cosa ottieni */}
      <section className="border-t border-bordo/60">
        <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
          <Rivela>
            <p className="text-xs font-medium uppercase tracking-[0.25em] text-accento">Cosa ottieni</p>
            <h2 className="mt-4 max-w-3xl text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
              Meno tempo al telefono. Più tempo alla poltrona.
            </h2>
          </Rivela>
          <div className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-bordo bg-bordo sm:grid-cols-2">
            {RISULTATI.map(([titolo, testo], i) => (
              <Rivela key={titolo} ritardo={i * 80} className="bg-sfondo">
                <div className="h-full p-8 sm:p-10">
                  <h3 className="text-xl font-medium">{titolo}</h3>
                  <p className="mt-3 leading-relaxed text-tenue">{testo}</p>
                </div>
              </Rivela>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Il prezzo */}
      <section className="border-t border-bordo/60">
        <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
          <Rivela>
            <div className="mx-auto max-w-md rounded-3xl border border-accento/40 bg-superficie p-8 text-center shadow-[0_0_80px_-30px_rgb(232_184_106/0.5)] sm:p-10">
              <p className="text-xs font-medium uppercase tracking-[0.25em] text-accento">Il prezzo</p>
              <p className="mt-6 text-6xl font-semibold tracking-tight">
                {PREZZO_MENSILE_EURO} €
                <span className="text-lg font-normal text-tenue"> al mese</span>
              </p>
              <p className="mt-4 text-tenue">
                Inizia con {PROVE_GRATUITE} risposte gratuite. Senza carta.
              </p>
              <ul className="mt-8 space-y-3 text-left text-sm">
                {[
                  "Risposte pronte con gli orari liberi",
                  "Agenda della settimana",
                  "Storico di tutte le risposte",
                  "Dal telefono e dal computer",
                ].map((voce) => (
                  <li key={voce} className="flex gap-3">
                    <span className="text-accento" aria-hidden>
                      ✓
                    </span>
                    {voce}
                  </li>
                ))}
              </ul>
              <PulsantePrincipale className="mt-9 w-full" />
            </div>
          </Rivela>
        </div>
      </section>

      {/* 6. Domande frequenti */}
      <section className="border-t border-bordo/60">
        <div className="mx-auto max-w-3xl px-5 py-24 sm:px-8 sm:py-32">
          <Rivela>
            <p className="text-xs font-medium uppercase tracking-[0.25em] text-accento">Domande frequenti</p>
            <h2 className="mt-4 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
              Prima che tu lo chieda.
            </h2>
          </Rivela>
          <div className="mt-12 divide-y divide-bordo border-y border-bordo">
            {DOMANDE.map(([domanda, risposta], i) => (
              <Rivela key={domanda} ritardo={i * 60}>
                <details className="group py-2">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 text-lg font-medium [&::-webkit-details-marker]:hidden">
                    {domanda}
                    <span
                      className="text-2xl font-light text-accento transition-transform group-open:rotate-45"
                      aria-hidden
                    >
                      +
                    </span>
                  </summary>
                  <p className="pb-5 pr-10 leading-relaxed text-tenue">{risposta}</p>
                </details>
              </Rivela>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Chiusura */}
      <section className={`relative border-t border-bordo/60 ${stili.bagliore}`}>
        <div className="mx-auto max-w-4xl px-5 py-28 text-center sm:px-8 sm:py-40">
          <Rivela>
            <h2 className="text-balance text-5xl font-semibold tracking-tight sm:text-7xl">
              Il prossimo messaggio
              <br />
              <span className="text-accento">rispondilo in un tocco.</span>
            </h2>
          </Rivela>
          <Rivela ritardo={120}>
            <p className="mx-auto mt-6 max-w-md text-lg text-tenue">
              {PROVE_GRATUITE} risposte gratuite per provarlo. Senza carta.
            </p>
            <PulsantePrincipale className="mt-10" />
          </Rivela>
        </div>
      </section>

      <footer className="border-t border-bordo/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-8 text-sm text-tenue sm:flex-row sm:px-8">
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-accento" aria-hidden />
            AgendaPiena
          </span>
          <span>Fatto per i saloni piccoli.</span>
        </div>
      </footer>
    </div>
  );
}
