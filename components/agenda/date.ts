// Funzioni di data condivise da Agenda, Salone e Storico.
// Le stringhe "AAAA-MM-GGTHH:MM" sono ora LOCALE: si costruiscono a mano, mai con toISOString.

const GIORNI_LUNGHI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
const GIORNI_BREVI = ["dom", "lun", "mar", "mer", "gio", "ven", "sab"];
const MESI = [
  "gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno",
  "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre",
];

/** Nomi dei giorni, indice 0 = domenica (come OrarioGiorno.giorno). */
export const NOMI_GIORNI = GIORNI_LUNGHI;

/** Ordine di visualizzazione: da lunedì a domenica. */
export const ORDINE_SETTIMANA = [1, 2, 3, 4, 5, 6, 0] as const;

const due = (n: number) => String(n).padStart(2, "0");

/** Data locale → "AAAA-MM-GG". */
export function aGiornoIso(d: Date): string {
  return `${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())}`;
}

/** Data locale → "HH:MM". */
export function aOra(d: Date): string {
  return `${due(d.getHours())}:${due(d.getMinutes())}`;
}

/** "AAAA-MM-GG" + "HH:MM" → "AAAA-MM-GGTHH:MM". */
export function componiInizio(giorno: string, ora: string): string {
  return `${giorno}T${ora}`;
}

/** "AAAA-MM-GG" oppure "AAAA-MM-GGTHH:MM" → Date locale (mezzanotte se manca l'ora). */
export function daStringaLocale(s: string): Date {
  const [g, o = "00:00"] = s.split("T");
  const [a, m, d] = g.split("-").map(Number);
  const [h, min] = o.split(":").map(Number);
  return new Date(a, (m || 1) - 1, d || 1, h || 0, min || 0);
}

/** Parte "AAAA-MM-GG" di una stringa locale. */
export function giornoDi(s: string): string {
  return s.slice(0, 10);
}

/** Parte "HH:MM" di una stringa locale. */
export function oraDi(s: string): string {
  return s.slice(11, 16);
}

export function aggiungiGiorni(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

/** Il lunedì della settimana che contiene d (a mezzanotte). */
export function lunediDi(d: Date): Date {
  const scarto = (d.getDay() + 6) % 7;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - scarto);
}

/** "lunedì 15 dicembre" */
export function giornoEsteso(d: Date): string {
  return `${GIORNI_LUNGHI[d.getDay()]} ${d.getDate()} ${MESI[d.getMonth()]}`;
}

/** "lun 15" */
export function giornoBreve(d: Date): string {
  return `${GIORNI_BREVI[d.getDay()]} ${d.getDate()}`;
}

/** "15 – 21 dicembre 2026" oppure "29 dicembre – 4 gennaio 2027". */
export function intervalloSettimana(lunedi: Date): string {
  const dom = aggiungiGiorni(lunedi, 6);
  if (lunedi.getMonth() === dom.getMonth()) {
    return `${lunedi.getDate()} – ${dom.getDate()} ${MESI[dom.getMonth()]} ${dom.getFullYear()}`;
  }
  const annoIniz = lunedi.getFullYear() !== dom.getFullYear() ? ` ${lunedi.getFullYear()}` : "";
  return `${lunedi.getDate()} ${MESI[lunedi.getMonth()]}${annoIniz} – ${dom.getDate()} ${MESI[dom.getMonth()]} ${dom.getFullYear()}`;
}

/** Uno slot locale in forma leggibile: "sabato 20 dicembre, 10:00–11:30". */
export function slotLeggibile(inizio: string, fine?: string): string {
  const d = daStringaLocale(inizio);
  const ore = fine ? `${oraDi(inizio)}–${oraDi(fine)}` : oraDi(inizio);
  return `${giornoEsteso(d)}, ${ore}`;
}

/** Data ISO (es. VoceStorico.creataIl) → "oggi alle 10:32", "ieri alle 18:05", "lunedì 15 dicembre alle 9:00". */
export function quandoRelativo(iso: string, adesso: Date = new Date()): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const ora = aOra(d);
  const oggi = aGiornoIso(adesso);
  if (aGiornoIso(d) === oggi) return `oggi alle ${ora}`;
  if (aGiornoIso(d) === aGiornoIso(aggiungiGiorni(adesso, -1))) return `ieri alle ${ora}`;
  const anno = d.getFullYear() !== adesso.getFullYear() ? ` ${d.getFullYear()}` : "";
  return `${giornoEsteso(d)}${anno} alle ${ora}`;
}

/** Minuti → "45 min", "1 h 30 min", "2 h". */
export function durataLeggibile(minuti: number): string {
  const h = Math.floor(minuti / 60);
  const m = minuti % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

/** Legge il messaggio d'errore da una risposta API ({ errore }), con un ripiego. */
export async function erroreDa(r: Response, ripiego: string): Promise<string> {
  try {
    const dati = (await r.json()) as { errore?: unknown };
    if (typeof dati.errore === "string" && dati.errore.trim()) return dati.errore;
  } catch {
    // corpo non JSON
  }
  return ripiego;
}
