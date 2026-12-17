// CONTRATTO COMUNE — non modificare senza accordo.
// I tipi dei dati usati da server e pagine.

/** Un servizio del salone, es. "Colore", 90 minuti. */
export interface Servizio {
  id: string;
  nome: string;
  durataMinuti: number;
}

/** Orario di un giorno della settimana. giorno: 0 = domenica … 6 = sabato. Orari "HH:MM". */
export interface OrarioGiorno {
  giorno: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  chiuso: boolean;
  apre: string;
  chiude: string;
}

export interface Salone {
  nome: string;
  servizi: Servizio[];
  /** Sempre 7 elementi, uno per giorno, da 0 (domenica) a 6 (sabato). */
  orari: OrarioGiorno[];
}

/** Date e ore sono stringhe locali senza fuso: "AAAA-MM-GGTHH:MM". */
export interface Appuntamento {
  id: string;
  nomeCliente: string;
  servizioId: string;
  inizio: string;
  fine: string;
  nota?: string;
}

/** Quello che serve per creare un appuntamento: la fine la calcola il server dalla durata del servizio. */
export interface NuovoAppuntamento {
  nomeCliente: string;
  servizioId: string;
  inizio: string;
  nota?: string;
}

/** Uno spazio libero in agenda, stesso formato data/ora di Appuntamento. */
export interface Slot {
  inizio: string;
  fine: string;
}

/** Il riassunto ordinato che l'AI scrive dopo la riga ---DATI--- . */
export interface Proposta {
  /** id del servizio capito, oppure null se non è chiaro. */
  servizioId: string | null;
  /** Gli orari proposti alla cliente, presi solo tra gli Slot liberi. Vuoto se manca un'informazione. */
  slot: Slot[];
  /** La domanda da fare alla cliente se manca qualcosa, altrimenti null. */
  domanda: string | null;
}

/** Una risposta preparata, salvata nello storico. creataIl: data e ora ISO. */
export interface VoceStorico {
  id: string;
  creataIl: string;
  messaggio: string;
  risposta: string;
  proposta: Proposta | null;
}

/** Forma di ogni errore restituito dalle API interne. */
export interface ErroreApi {
  errore: string;
}

/** La riga che separa il testo della risposta dal riassunto JSON nello stream di /api/risposta. */
export const SEPARATORE_DATI = "---DATI---";
