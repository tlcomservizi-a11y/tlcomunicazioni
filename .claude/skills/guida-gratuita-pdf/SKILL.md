---
name: guida-gratuita-pdf
description: "Crea una guida gratuita in PDF (lead magnet) impaginata nei colori della persona, partendo dai suoi contenuti migliori o da un argomento: titolo che fa iscrivere, copertina, 5-10 pagine utili, invito finale, più il testo del post e della pagina per promuoverla. Usala quando la persona chiede «lead magnet», «guida gratuita», «PDF da regalare», «omaggio per chi si iscrive», «ebook gratis», «checklist PDF»."
---

# La guida gratuita in PDF

Obiettivo: avere un regalo utile che fa lasciare l'email e porta verso quello che la persona vende.

## Cosa ti serve

- L'argomento, oppure i contenuti da cui partire (cartella `Contenuti`, trascrizioni, caroselli).
- Cosa vende la persona: la guida deve portare lì.
- Colori, font e logo dal file della voce.

## Come procedi

1. Proponi 3 titoli: un risultato concreto e veloce («La checklist per…», «I 7 errori che…», «Il metodo in 5 passi per…»). Fai scegliere.
2. Scrivi la guida: 5-10 pagine, una cosa pratica per pagina, esempi veri, niente riempitivi. Usa le frasi della persona.
3. **Impagina** in HTML formato A4:
   - copertina con titolo grande, sottotitolo e nome della persona;
   - pagine con titolo, testo, box con il consiglio pratico, numero di pagina;
   - ultima pagina con chi è la persona e l'invito all'azione (quello del file della voce).
4. Crea il PDF con Chrome senza finestra:
   - Mac: `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --no-pdf-header-footer --print-to-pdf="guida.pdf" "file:///percorso/guida.html"`
   - Windows: `"C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --no-pdf-header-footer --print-to-pdf="guida.pdf" "file:///C:/percorso/guida.html"`
5. Apri il PDF e controlla ogni pagina: niente testo tagliato, niente pagine mezze vuote.
6. Scrivi il testo per promuoverla: un reel, una didascalia con la parola da commentare, e il testo breve per la pagina di iscrizione (titolo, 3 punti, pulsante).

## Formato della risposta

Il PDF nella cartella, l'anteprima della copertina e i testi di promozione.

## Regole che valgono sempre

- Prima di iniziare, se esiste il file `~/.claude/la-mia-voce.md` (lo crea la skill «la-mia-voce»), leggilo e segui pubblico, tono, parole sì e parole no, colori e invito all'azione. Se non esiste, lavora lo stesso e alla fine, una volta sola, suggerisci di scrivere «impara la mia voce».
- Italiano parlato, frasi brevi, del tu a chi legge.
- Niente frasi da intelligenza artificiale: «nel mondo di oggi», «in un'epoca in cui», «scopriamo insieme», «non è solo X, è Y», «ecco perché», «immergiti», «rivoluzionario», «game changer», tre aggettivi di fila, punti esclamativi a raffica. Prima di consegnare rileggi e riscrivi ogni frase che suona finta.
- Mai numeri, risultati, clienti, prezzi o testimonianze inventati. Usa solo quelli che ti dà la persona o che trovi in una fonte che citi. Se servono e mancano, chiedili oppure scrivi [DA COMPLETARE].
- Emoji solo se la persona le usa, al massimo una o due.
- Salva sempre il risultato in un file dentro la cartella `Contenuti` sulla Scrivania (creala se non c'è), in una sottocartella con la data di oggi e il nome del lavoro. Alla fine di' dove l'hai salvato.
- Consegna il lavoro pronto da usare. Niente spiegazioni lunghe: al massimo tre righe su cosa hai fatto e cosa può chiederti dopo.
