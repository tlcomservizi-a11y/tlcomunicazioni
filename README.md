# tlcomunicazioni
## Skill per i contenuti

In `.claude/skills/` ci sono 22 skill per Claude Code che servono a creare contenuti social. Comincia con **la-mia-voce** («impara la mia voce»): le altre leggono la scheda che crea.

| Skill | A cosa serve |
|---|---|
| la-mia-voce | Impara tono, pubblico, offerta e colori |
| analisi-virali | Capisce perché un contenuto è esploso e ne ricava formule |
| radar-trend | 10 idee prese dai trend della settimana |
| parole-del-pubblico | Domande, paure e parole dei clienti |
| i-miei-numeri | Legge le statistiche e dice cosa pubblicare |
| piano-del-mese | Piano editoriale del mese o della settimana |
| reel-fino-in-fondo | Copione per reel, TikTok e Short |
| carosello-pronto | Carosello in PNG 1080x1350 con didascalia |
| copertina-e-miniatura | Copertine dei reel e miniature YouTube |
| didascalie-ogni-canale | Didascalie per ogni social |
| post-linkedin | Post LinkedIn ricavato da un reel o da un'idea |
| contenuto-che-vende | 5 contenuti di vendita |
| newsletter-settimana | Email della settimana |
| articolo-per-google | Articolo SEO ricavato da un video |
| guida-gratuita-pdf | Lead magnet in PDF |
| prompt-immagini-ai | Prompt per immagini e video creati con l'AI |
| scaletta-montaggio | Istruzioni di montaggio di un video |
| storia-in-contenuto | Una storia vera diventa reel, carosello e post |
| testo-clone-ai | Testo da far leggere a un avatar o clone AI |
| un-video-tanti-contenuti | Da un video lungo 15 contenuti |
| video-youtube-lungo | Scaletta e intro di un video YouTube lungo |
| youtube-titolo-descrizione | Titoli, descrizione, capitoli e tag YouTube |

## AgendaPiena (MVP in locale)

App che aiuta i parrucchieri a riempire l'agenda senza stare al telefono. Il piano è in `PIANO.md`.

**Per avviarla sul tuo computer** (serve Node.js 20 o più recente):

1. Nel file `.env.local`, nella cartella del progetto, deve esserci la riga `ANTHROPIC_API_KEY=...` con la tua chiave della Claude API.
2. Apri il terminale nella cartella e scrivi `npm install` (solo la prima volta).
3. Poi scrivi `npm run dev` e apri http://localhost:3000

- `/` è la landing page, `/app` è l'app.
- I dati stanno nei file della cartella `data/`.
- Le istruzioni per l'AI stanno in `lib/ai/istruzioni.md`.
