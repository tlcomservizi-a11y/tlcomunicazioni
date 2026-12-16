---
name: carosello-pronto
description: "Scrive e crea un carosello completo per Instagram o LinkedIn: testi delle slide e immagini PNG 1080x1350 nei colori e nel font della persona, più la didascalia, pronti da caricare senza Canva. Usala quando la persona chiede «carosello», «slide», «post a scorrimento», «carosello pronto», «fammi le grafiche del carosello», «trasforma in carosello»."
---

# Il carosello finito

Obiettivo: dall'argomento alle immagini pronte da pubblicare, in un passaggio solo.

## Cosa ti serve

- L'argomento, oppure un contenuto da trasformare (copione, trascrizione, articolo, video).
- I colori e il font dal file della voce. Se ha un logo o una sua foto da mettere nell'ultima slide, chiedi dove si trovano i file.

## Come procedi

1. **Testi**: 6-10 slide.
   - Slide 1: titolo che promette un risultato o nomina un errore, massimo 8 parole, più un sottotitolo corto.
   - Slide centrali: un'idea per slide, titolo di massimo 6 parole e testo di massimo 25 parole.
   - Penultima: il riassunto o il passo più utile.
   - Ultima: invito all'azione del file della voce («salva», «commenta la parola …», «scrivimi»).
2. **Grafica**: crea un'immagine per slide, 1080x1350 px. Regole:
   - testo grande, leggibile da telefono (titoli almeno 64 px, testo almeno 40 px);
   - margini di almeno 80 px;
   - stessa impaginazione in tutte le slide, numero della slide in un angolo;
   - un solo colore di accento per le parole importanti;
   - nella prima slide il titolo occupa almeno metà dello spazio.
3. Controlla ogni immagine (vedi sotto) e correggi.
4. Scrivi la didascalia del post con aggancio e invito all'azione.

## Formato della risposta

La cartella con `slide-01.png` … `slide-10.png`, il file con i testi e la didascalia. Mostra l'anteprima della prima slide.

## Come crei le immagini

1. Per ogni immagine scrivi un file HTML con la misura esatta (per esempio 1080x1350 px), il font e i colori della persona (dal file della voce; se mancano usa un fondo chiaro, testo scuro e un solo colore di accento).
2. Trasformalo in PNG con Chrome senza finestra:
   - Mac: `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --window-size=1080,1350 --screenshot="slide-01.png" "file:///percorso/slide-01.html"`
   - Windows: `"C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --hide-scrollbars --window-size=1080,1350 --screenshot="slide-01.png" "file:///C:/percorso/slide-01.html"`
   - Se Chrome non c'è, chiedi il permesso di installare Playwright per Python e usa quello.
3. Apri ogni PNG e guardalo: se un testo esce dal bordo, va a capo male o è troppo piccolo per un telefono, correggi l'HTML e rifai l'immagine.
4. Usa solo foto e loghi che la persona ti dà. Non scaricare immagini da internet.

## Regole che valgono sempre

- Prima di iniziare, se esiste il file `~/.claude/la-mia-voce.md` (lo crea la skill «la-mia-voce»), leggilo e segui pubblico, tono, parole sì e parole no, colori e invito all'azione. Se non esiste, lavora lo stesso e alla fine, una volta sola, suggerisci di scrivere «impara la mia voce».
- Italiano parlato, frasi brevi, del tu a chi legge.
- Niente frasi da intelligenza artificiale: «nel mondo di oggi», «in un'epoca in cui», «scopriamo insieme», «non è solo X, è Y», «ecco perché», «immergiti», «rivoluzionario», «game changer», tre aggettivi di fila, punti esclamativi a raffica. Prima di consegnare rileggi e riscrivi ogni frase che suona finta.
- Mai numeri, risultati, clienti, prezzi o testimonianze inventati. Usa solo quelli che ti dà la persona o che trovi in una fonte che citi. Se servono e mancano, chiedili oppure scrivi [DA COMPLETARE].
- Emoji solo se la persona le usa, al massimo una o due.
- Salva sempre il risultato in un file dentro la cartella `Contenuti` sulla Scrivania (creala se non c'è), in una sottocartella con la data di oggi e il nome del lavoro. Alla fine di' dove l'hai salvato.
- Consegna il lavoro pronto da usare. Niente spiegazioni lunghe: al massimo tre righe su cosa hai fatto e cosa può chiederti dopo.
