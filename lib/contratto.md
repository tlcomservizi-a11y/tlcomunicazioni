# Contratto delle API interne

Questo file è il contratto tra le parti. Non si cambia: se una parte ha bisogno di modificarlo, lo scrive nel suo resoconto.
I tipi sono in `lib/tipi.ts`. Date e ore: stringhe locali `"AAAA-MM-GGTHH:MM"`, senza fuso orario.
Ogni errore risponde con lo stato HTTP giusto (400, 404, 409, 500) e il corpo `{ "errore": "messaggio chiaro in italiano" }`.

| Metodo e indirizzo | Riceve | Restituisce |
|---|---|---|
| `GET /api/salone` | — | `Salone` |
| `PUT /api/salone` | corpo `Salone` | `Salone` salvato (400 se non valido) |
| `GET /api/agenda?da=AAAA-MM-GG&a=AAAA-MM-GG` | `da` e `a` inclusi, facoltativi (senza: tutti) | `Appuntamento[]` ordinati per inizio |
| `POST /api/agenda` | corpo `NuovoAppuntamento` | `Appuntamento` creato, stato 201; 409 se si sovrappone a un altro; 400 se il servizio non esiste |
| `DELETE /api/agenda/[id]` | `id` nell'indirizzo | `{ "ok": true }`; 404 se non esiste |
| `GET /api/slot-liberi?servizioId=…&giorni=14` | `servizioId` obbligatorio, `giorni` facoltativo (default 14) | `Slot[]` a partire da adesso, ordinati |
| `GET /api/storico` | — | `VoceStorico[]` dalla più recente |
| `POST /api/risposta` | corpo `{ "messaggio": string }` | stream di testo semplice (`text/plain; charset=utf-8`): prima la risposta per la cliente, poi una riga `---DATI---`, poi la `Proposta` in JSON su una riga. Errori prima dello stream: JSON `{ errore }` con stato 400/500. Errori durante lo stream: riga `---ERRORE---` seguita dal messaggio in italiano. |

## Funzioni server condivise (firme fisse)

`lib/archivio.ts` (Parte A le implementa, Parte B le usa):
- `leggiSalone(): Promise<Salone>`
- `salvaSalone(s: Salone): Promise<Salone>`
- `leggiAgenda(): Promise<Appuntamento[]>`
- `salvaAgenda(a: Appuntamento[]): Promise<void>`
- `leggiStorico(): Promise<VoceStorico[]>` — dalla più recente
- `aggiungiAlloStorico(v: Omit<VoceStorico, "id" | "creataIl">): Promise<VoceStorico>`

`lib/slot.ts` (Parte A la implementa, Parte B la usa):
- `calcolaSlotLiberi(salone: Salone, appuntamenti: Appuntamento[], servizioId: string, da: Date, giorni: number): Slot[]`
  Spazi liberi a passi di 30 minuti, dentro l'orario di apertura, senza sovrapposizioni, solo nel futuro rispetto a `da`.
