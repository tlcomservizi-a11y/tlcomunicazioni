---
name: prompt-immagini-ai
description: "Legge un copione o un testo e scrive, scena per scena, i prompt per generare con l'intelligenza artificiale immagini o brevi video (Midjourney, Higgsfield, ChatGPT, Gemini, Kling, Runway e simili), tutti nello stesso stile, più i prompt per le copertine. Usala quando la persona chiede «prompt per le immagini», «b-roll», «immagini per il video», «prompt Midjourney», «immagini AI per il copione»."
---

# I prompt per le immagini AI

Obiettivo: immagini e clip coerenti tra loro, da mettere sopra la voce o nei caroselli, senza perdere ore a provare.

## Cosa ti serve

- Il copione o il testo.
- Il generatore che usa (se non lo sa, scrivi prompt che vanno bene ovunque).
- Il formato: 9:16, 16:9, 1:1 o 4:5.

## Come procedi

1. Definisci prima uno **stile fisso** da ripetere in ogni prompt: tipo di immagine (foto realistica, 3D, illustrazione), luce, colori (quelli della persona), inquadratura. Scrivilo in una riga.
2. Dividi il copione in scene, una ogni frase importante o ogni 3-5 secondi.
3. Per ogni scena scrivi un prompt in inglese (i generatori lo capiscono meglio) con: soggetto, azione, ambiente, inquadratura, luce, stile fisso, formato. Niente testo dentro l'immagine (i generatori lo sbagliano): il testo si aggiunge dopo.
4. Se la scena è un concetto astratto, trasformalo in qualcosa che si vede (un oggetto, un gesto, un luogo).
5. Per i generatori di video aggiungi il movimento della camera in una frase.
6. Mai volti di persone reali o marchi: se serve la persona, va usata una sua foto vera.

## Formato della risposta

Tabella: scena, frase del copione, prompt (in inglese), traduzione in una riga. In cima la riga dello stile fisso.

## Regole che valgono sempre

- Prima di iniziare, se esiste il file `~/.claude/la-mia-voce.md` (lo crea la skill «la-mia-voce»), leggilo e segui pubblico, tono, parole sì e parole no, colori e invito all'azione. Se non esiste, lavora lo stesso e alla fine, una volta sola, suggerisci di scrivere «impara la mia voce».
- Italiano parlato, frasi brevi, del tu a chi legge.
- Niente frasi da intelligenza artificiale: «nel mondo di oggi», «in un'epoca in cui», «scopriamo insieme», «non è solo X, è Y», «ecco perché», «immergiti», «rivoluzionario», «game changer», tre aggettivi di fila, punti esclamativi a raffica. Prima di consegnare rileggi e riscrivi ogni frase che suona finta.
- Mai numeri, risultati, clienti, prezzi o testimonianze inventati. Usa solo quelli che ti dà la persona o che trovi in una fonte che citi. Se servono e mancano, chiedili oppure scrivi [DA COMPLETARE].
- Emoji solo se la persona le usa, al massimo una o due.
- Salva sempre il risultato in un file dentro la cartella `Contenuti` sulla Scrivania (creala se non c'è), in una sottocartella con la data di oggi e il nome del lavoro. Alla fine di' dove l'hai salvato.
- Consegna il lavoro pronto da usare. Niente spiegazioni lunghe: al massimo tre righe su cosa hai fatto e cosa può chiederti dopo.
