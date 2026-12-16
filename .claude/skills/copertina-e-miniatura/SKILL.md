---
name: copertina-e-miniatura
description: "Crea la copertina di un reel/TikTok (1080x1920) o la miniatura di un video YouTube (1280x720) usando una foto o un fotogramma della persona e un titolo grande e leggibile, in 3 versioni. Usala quando la persona chiede «copertina», «cover del reel», «miniatura», «thumbnail», «immagine del video»."
---

# Copertina del reel e miniatura YouTube

Obiettivo: un'immagine che si legge in un attimo anche piccola e fa cliccare.

## Cosa ti serve

- Il video (per prendere un fotogramma) oppure una foto della persona. Se trascina il video e sul computer c'è ffmpeg, estrai 10 fotogrammi e scegli quelli con espressione naturale e occhi aperti; chiedi il permesso prima di installare ffmpeg se manca.
- Di cosa parla il video (o il titolo).
- Formato: copertina verticale 1080x1920 o miniatura YouTube 1280x720. Se non lo dice, chiedilo.

## Come procedi

1. Scrivi 3 titoli per l'immagine, massimo 5 parole ciascuno, diversi dal titolo del video (l'immagine incuriosisce, il titolo spiega).
2. Crea 3 versioni, una per titolo:
   - la persona occupa circa metà dell'immagine, il viso ben visibile;
   - il titolo molto grande, al massimo su 3 righe, con contrasto forte (contorno o fondo dietro il testo se la foto è chiara);
   - nella copertina verticale tieni libero il fondo (lì Instagram mette la didascalia) e centra il testo nel quadrato 1080x1080 centrale, che è quello che si vede nella griglia del profilo;
   - colori della persona, una parola evidenziata con il colore di accento.
3. Controlla le immagini anche rimpicciolite a 300 px di larghezza: il titolo deve leggersi.

## Formato della risposta

Le 3 immagini nella cartella e l'anteprima della migliore, con una riga sul perché.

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
