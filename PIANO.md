# Piano MVP — AgendaPiena

**AgendaPiena aiuta i parrucchieri a riempire l'agenda senza stare al telefono.**

> Stato: piano provvisorio. La cartella `ricerca/` non c'è ancora, quindi il punto 3 è vuoto. Le scelte fatte senza dati sono nell'elenco "Ipotesi".

## Ipotesi
- **H1.** Il progetto è quello dell'esempio nelle slide della serata 1, a pagina 65: la frase del progetto non era compilata.
- **H2.** Il nome "AgendaPiena" è provvisorio.
- **H3.** Il cliente è un salone piccolo, con un solo operatore e una sola agenda.
- **H4.** Le richieste arrivano come messaggi scritti, su WhatsApp o Instagram. Il parrucchiere le copia e le incolla nell'app. Non ci colleghiamo a WhatsApp.
- **H5.** Gli orari liberi li calcola il nostro codice, non l'AI, così non sbagliano mai. L'AI scrive solo la risposta e capisce la richiesta.
- **H6.** Si salva in file locali nella cartella `data/`.
- **H7.** Il modello AI è `claude-opus-5-5`, con la risposta che compare mentre viene scritta.
- **H8.** Prezzo della landing: 29 € al mese, 10 risposte di prova gratuite, senza carta. Sono valori da confermare.

## 1. Il problema
Il parrucchiere perde tempo e clienti perché risponde a mano, tra una piega e l'altra, a ogni messaggio di chi vuole un appuntamento.

## 2. L'utente
**Chi è:** il titolare di un salone piccolo, che lavora con le mani occupate tutto il giorno.

**Come fa oggi:** gli arrivano messaggi tipo «sabato riesci a farmi colore?». Apre l'agenda, di carta o sul telefono. Conta gli spazi liberi e scrive la risposta. Spesso lo fa la sera o in ritardo, e intanto la cliente va da un altro.

## 3. Tre frasi dei clienti
**Ancora da raccogliere.** Non c'è nessun report da cui copiarle, e non ne inventiamo.
1. _(da riempire, con il nome del file)_
2. _(da riempire, con il nome del file)_
3. _(da riempire, con il nome del file)_

## 4. Il giro principale
1. **Una volta sola:** il parrucchiere inserisce i servizi, con la loro durata, e gli orari di apertura.
2. **Incolla** il messaggio della cliente.
3. **L'AI** capisce cosa vuole: il servizio, il giorno e la fascia oraria. Il codice trova gli spazi liberi giusti.
4. **L'AI** scrive una risposta pronta, gentile e breve, con 2 o 3 orari proposti. Il parrucchiere la copia e la manda.
5. **Quando la cliente conferma**, il parrucchiere tocca l'orario scelto e l'appuntamento entra in agenda.

## 5. Le schermate
Tutte sotto `/app`. La home `/` è la landing page.
1. **Rispondi** (`/app`): il riquadro per incollare il messaggio, il pulsante "Prepara risposta", la risposta che si scrive in diretta, il tasto "Copia", gli orari proposti da toccare per prenotare e il pulsante "Prova con un esempio".
2. **Agenda** (`/app/agenda`): gli appuntamenti della settimana, con aggiunta e cancellazione a mano.
3. **Salone** (`/app/salone`): i servizi con la loro durata e gli orari di apertura.
4. **Storico** (`/app/storico`): le risposte preparate, dalla più recente. Aggiunto al passo 4.5.

## 6. La funzione AI
**Cosa mandiamo a Claude:** il messaggio della cliente, la data di oggi, i servizi con la loro durata e gli spazi liberi dei prossimi 14 giorni, già calcolati dal codice.

**Cosa torna indietro:**
1. Il testo della risposta per la cliente, mostrato mentre viene scritto.
2. In fondo, dopo la riga `---DATI---`, un piccolo riassunto in JSON: servizio capito, orari proposti e una domanda, se manca un'informazione. L'app lo legge e non lo mostra.

Le istruzioni per l'AI stanno in `lib/ai/istruzioni.md`, così si migliorano senza toccare il codice.

## 7. I dati da salvare
- **`data/salone.json`**: il nome del salone, i servizi (nome e durata in minuti) e gli orari di apertura.
- **`data/agenda.json`**: gli appuntamenti, con cliente, servizio, inizio, fine ed eventuale nota.
- **`data/storico.json`**: ogni risposta preparata, con il messaggio, la risposta e la proposta.

## 8. Fuori dall'MVP
| Cosa | Perché dopo |
|---|---|
| Collegamento diretto a WhatsApp o Instagram | Complesso e con regole rigide; copiare e incollare basta per capire se serve |
| Prenotazione fatta dalla cliente da sola | È un altro prodotto; prima si verifica il bisogno base |
| Promemoria automatici alle clienti | Servono invii programmati e un servizio di messaggi |
| Più operatori o più poltrone | Complica il calcolo degli spazi liberi |
| Login, pagamenti, messa online, database esterno | Esclusi dai vincoli di questo MVP |

---

## Come dividere il lavoro

### Parte 0: prima di tutto, senza agenti
- Il progetto: Next.js con TypeScript, Tailwind e App Router, più l'SDK di Anthropic.
- La base comune: `app/layout.tsx`, `app/globals.css`, `app/app/layout.tsx` (il menu dell'app), `components/Navigazione.tsx` e i dati di partenza in `data/`.
- **Il contratto, che non si cambia:**
  - `lib/tipi.ts`: i tipi dei dati.
  - `lib/contratto.md`: le API interne.
  - Le firme di `lib/archivio.ts` e `lib/slot.ts`, cioè i nomi delle funzioni e cosa ricevono e restituiscono.

### Le API interne
| Indirizzo | Riceve | Restituisce |
|---|---|---|
| `GET /api/salone` | niente | `Salone` |
| `PUT /api/salone` | `Salone` | `Salone` salvato |
| `GET /api/agenda?da=AAAA-MM-GG&a=AAAA-MM-GG` | due date | `Appuntamento[]` |
| `POST /api/agenda` | `NuovoAppuntamento` | `Appuntamento`, oppure 409 se l'orario è occupato |
| `DELETE /api/agenda/[id]` | l'id nell'indirizzo | `{ ok: true }` |
| `GET /api/slot-liberi?servizioId=…&giorni=14` | servizio e giorni | `Slot[]` |
| `GET /api/storico` | niente | `VoceStorico[]`, dalla più recente |
| `POST /api/risposta` | `{ messaggio }` | testo in diretta, poi `---DATI---` e la `Proposta` in JSON |

Gli errori hanno sempre la forma `{ errore: "messaggio in italiano" }`.

### Parte A: dati e agenda, lato server
- **I suoi file:** `lib/archivio.ts`, `lib/slot.ts`, `app/api/salone/`, `app/api/agenda/`, `app/api/slot-liberi/`, `app/api/storico/`.
- **Verifica:** con un salone aperto 9–19 e un appuntamento alle 10, gli spazi liberi non si sovrappongono e non escono dall'orario; una prenotazione doppia dà 409.

### Parte B: la funzione AI, lato server
- **I suoi file:** `app/api/risposta/`, `lib/ai/`.
- **Verifica:** il testo arriva a pezzi; gli orari proposti stanno tutti tra quelli liberi; con un messaggio vago l'AI fa una domanda; la chiave non arriva mai al browser.

### Parte C: la schermata Rispondi
- **I suoi file:** `app/app/page.tsx`, `components/rispondi/`.
- **Verifica:** da telefono e da computer, il giro completo dal messaggio incollato fino all'appuntamento in Agenda.

### Parte D: le schermate Agenda, Salone e Storico
- **I suoi file:** `app/app/agenda/`, `app/app/salone/`, `app/app/storico/`, `components/agenda/`, `components/salone/`, `components/storico/`.
- **Verifica:** le modifiche restano dopo aver ricaricato la pagina; tutto si legge bene da telefono.

### Dopo, a mano: la landing page
- **I suoi file:** `app/page.tsx`, `components/landing/`, `lib/prezzo.ts`.

---

## Per dopo
_(qui finiscono le richieste grandi o fuori dal piano)_
