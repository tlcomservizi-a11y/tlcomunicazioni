---
name: scaletta-montaggio
description: "Prepara la scaletta di montaggio di un video partendo dal copione, dalla trascrizione o dal file: dove tagliare, testi a schermo, zoom, immagini o b-roll sopra la voce, suoni e musica, copertina. Usala quando la persona chiede «scaletta di montaggio», «come monto questo video», «istruzioni per il montaggio», «brief per il video editor»."
---

# La scaletta di montaggio

Obiettivo: sapere esattamente cosa fare in montaggio, oppure dare istruzioni chiare a un video editor o a Claude Code.

## Cosa ti serve

- Copione, trascrizione con i minuti o il file video (trascrivilo).
- Formato: verticale 9:16 o orizzontale 16:9. Se non lo dice, chiedilo.

## Come procedi

1. Dividi il video in blocchi di una frase o due.
2. Per ogni blocco indica:
   - **taglio**: pause, ripetizioni, frasi da togliere;
   - **testo a schermo**: massimo 5 parole, solo nei punti importanti;
   - **zoom**: dove stringere sul viso per dare enfasi (non più di uno ogni 5-8 secondi);
   - **immagine sopra la voce**: cosa mostrare (schermata, esempio, oggetto), solo se aiuta a capire;
   - **suono**: un effetto solo dove serve.
3. Segna i primi 3 secondi con attenzione: è il pezzo più importante.
4. Suggerisci musica (ritmo e volume rispetto alla voce) e copertina (fotogramma e testo).

## Formato della risposta

Tabella: minuto o frase, taglio, testo a schermo, zoom, immagine, suono. Poi le note su musica e copertina.

## Regole che valgono sempre

- Prima di iniziare, se esiste il file `~/.claude/la-mia-voce.md` (lo crea la skill «la-mia-voce»), leggilo e segui pubblico, tono, parole sì e parole no, colori e invito all'azione. Se non esiste, lavora lo stesso e alla fine, una volta sola, suggerisci di scrivere «impara la mia voce».
- Italiano parlato, frasi brevi, del tu a chi legge.
- Niente frasi da intelligenza artificiale: «nel mondo di oggi», «in un'epoca in cui», «scopriamo insieme», «non è solo X, è Y», «ecco perché», «immergiti», «rivoluzionario», «game changer», tre aggettivi di fila, punti esclamativi a raffica. Prima di consegnare rileggi e riscrivi ogni frase che suona finta.
- Mai numeri, risultati, clienti, prezzi o testimonianze inventati. Usa solo quelli che ti dà la persona o che trovi in una fonte che citi. Se servono e mancano, chiedili oppure scrivi [DA COMPLETARE].
- Emoji solo se la persona le usa, al massimo una o due.
- Salva sempre il risultato in un file dentro la cartella `Contenuti` sulla Scrivania (creala se non c'è), in una sottocartella con la data di oggi e il nome del lavoro. Alla fine di' dove l'hai salvato.
- Consegna il lavoro pronto da usare. Niente spiegazioni lunghe: al massimo tre righe su cosa hai fatto e cosa può chiederti dopo.
