# KIOP_READ_STATUS: consegna per Sage

Stato: **funziona in simulazione. Non è verificato sul portale. L'integrazione non è attiva.**

## Dove si trova

- App Base44 **TL OS**, branch `kiop-read-status-pilot` (id `6b269ade7ad9ed47890f732d`).
- Commit `620841c6bd68274db3f7c42e5e2d5015025222e6`, checkpoint `6b269c45c83d80a37800e21d`.
- Main non è stato modificato, unito o pubblicato.
- `tlBackOfficeDesktop`, cioè il ricevitore `BACKOFFICE_PREFLIGHT` / `offline_fixture`, e `scripts/sage-callback-pilot.py` sono invariati: nel diff rispetto alla base `17ffadc` non compaiono.

## File

| File | Cosa fa |
|---|---|
| `base44/functions/tlKiopReadStatus/entry.ts` (nuovo) | Funzione separata che il PC chiama |
| `base44/shared/kiopReadStatus.ts` (nuovo) | Regole: PDA fissa, controllo del payload, validazione dell'esito |
| `base44/shared/workerKey.ts` (nuovo) | Controllo della stessa chiave `x-tl-worker-key` già usata dal PC. Contiene solo l'impronta |
| `scripts/tests/kiopReadStatus.test.ts` (nuovo) | Test con dati simulati |
| `src/components/KiopReadStatusPilot.jsx` (nuovo) | Riquadro in Orchestra |
| `src/pages/Orchestra.jsx` (2 righe) | Mostra il riquadro sotto la prova Back Office |

## Canale

È lo stesso canale già in uso. Il PC fa una `POST` in uscita verso la funzione `tlKiopReadStatus` dell'app, con l'header `x-tl-worker-key` (la chiave attuale). Non si apre nessuna porta nuova. Il corpo può essere al massimo di 512 byte. Il canale non accetta URL, comandi o PDA dal chiamante: la PDA `608807` è scritta nel codice.

Gli incarichi viaggiano su `AgentTask`:
- `to_agent`: `Sage Desktop · KIOP lettura (pilota)`. È una coda separata da quella della prova Back Office.
- `task_key`: `sage-kiop-read:<uuid>`.
- `payload`: deve essere esattamente `{"version":1,"command":"KIOP_READ_STATUS","pda":"608807","mode":"read_only"}`.
- Un incarico non ritirato entro 30 minuti non viene più consegnato.

### 1. Ritiro

PC → `{"action":"poll"}`

Risposta, una tra:
```json
{"task_key":"sage-kiop-read:…","command":"KIOP_READ_STATUS","pda":"608807","mode":"read_only"}
{"state":"idle"}
```

### 2. Esito

PC → `{"action":"finish","task_key":"sage-kiop-read:…","outcome":<esito>}`

`<esito>` deve essere esattamente uno di questi:
```json
{"ok":true,"pda":"608807","status":"<stato letto dal portale>"}
{"ok":false,"reason":"accesso_o_reindirizzamento"}
```
- `status` può avere al massimo 40 caratteri: lettere, cifre, spazio e `_ ' . / -`. TL OS mostra lo stato così come il lettore lo restituisce e non lo inventa mai.
- Valori ammessi per `reason`: `accesso_o_reindirizzamento`, `sessione_scaduta`, `pda_non_trovata`, `lettura_non_riuscita`, `timeout`. Un motivo diverso viene registrato come `motivo_non_riconosciuto`.
- Se arriva `ok:true` con una PDA diversa da `608807`, l'esito viene scartato: TL OS lo registra come errore `pda_non_corrispondente` e il test risulta non riuscito.
- Se l'esito ha una forma diversa o campi in più, la risposta è `400` e l'incarico resta `in_corso`. Un secondo esito non sovrascrive il primo.

Risposte: `{"state":"completata"}` oppure `{"state":"errore"}`. In caso di problemi: `400`, `401`, `404`, `409`, `413`, `503`.

## Cosa mostra TL OS (Orchestra)

- **Lettura riuscita**: compare solo con `ok:true` e PDA `608807`, insieme allo stato restituito.
- **Sessione scaduta / reindirizzamento**: test NON riuscito. Serve un nuovo accesso sul PC.
- **Errore**: compare con il motivo.
- Il riquadro mostra sempre «Integrazione non attiva» finché non arriva un esito riuscito. Anche dopo, chiede di verificarlo sul portale.

## Test eseguiti (simulazione, nel sandbox del branch)

`deno test --no-check --no-remote scripts/tests/kiopReadStatus.test.ts` → **8 superati, 0 falliti**. L'entità è finta e la chiave di prova è finta: non c'è rete, non c'è portale e i dati reali non vengono scritti.

1. Ritorno corretto: il valore di prova `STATO_SIMULATO` viene salvato così com'è, con `verified=true`.
2. ID diverso (`608808`): l'esito viene scartato e risulta `errore` / `pda_non_corrispondente`.
3. Login scaduto (`accesso_o_reindirizzamento`, `sessione_scaduta`): risulta `errore` con `verified=false`. Un motivo sconosciuto diventa `motivo_non_riconosciuto`.
4. Esiti malformati, cioè campi in più, HTML, testo troppo lungo o tipi sbagliati: vengono rifiutati.
5. Canale: una chiave errata riceve `401`; un campo `url` in più, un'azione arbitraria o un JSON rotto ricevono `400`; un corpo troppo grande riceve `413`.
6. Gli incarichi con un'altra PDA, con un campo URL, con il comando `BACKOFFICE_PREFLIGHT` o scaduti non vengono consegnati.
7. Un esito ripetuto non cambia il primo.

Ho controllato anche altro: l'eslint dei file frontend non segnala errori e la build Vite riesce. Il riquadro non è stato provato nel browser.

**Non verificato**: non ho ancora visto la funzione pubblicata sul branch rispondere da remoto, e non è stata fatta nessuna lettura sul portale KIOP.

## Un solo passo per collegare il lettore

Nel ricevitore del PC, accanto al ritiro attuale, aggiungere un ciclo: `{"action":"poll"}` verso `tlKiopReadStatus`, con lo stesso header. Quando arriva un incarico, avviare il lettore sulla 608807 e inviare `finish` con l'esito che il lettore ha restituito, senza modificarlo.

**Correzione (19/12):** la funzione del branch TL OS non è raggiungibile. Risponde 404 «not found or not deployed», anche con l'header `Base44-Functions-Version: branch:6b269ade7ad9ed47890f732d`. Per collaudare si usa l'app di prova isolata descritta sotto.

## App di prova isolata (al posto del branch)

- App Base44 **TL OS – Prova KIOP isolata** (`6b269f74e7dc497fb3f6b794`), separata da TL OS. È pubblicata come app privata (checkpoint `6b26a00d85c22f627c75b0aa`, commit `47f15b1`).
- Endpoint del receiver: `POST https://tl-os-prova-kiop-isolata-b3f6b794.base44.app/api/public-routes/kiop-read-status`
- Header: `Content-Type: application/json` e `x-tl-worker-key: <chiave>`. Non serve `Base44-Functions-Version`.
- La chiave è una chiave nuova, dedicata a questa prova: 64 caratteri esadecimali minuscoli. Sage la salva nei Secrets di questa app con il nome `TL_KIOP_TEST_WORKER_KEY`. Finché il secret non c'è, ogni chiamata riceve 401.
- Il corpo delle richieste, l'esito e i controlli sono identici a quelli descritti sopra.
- Gli incarichi si accodano dalla pagina dell'app (pulsante «Accoda lettura KIOP»), riservata agli amministratori.
- Test simulati nell'app: `deno test --no-check --no-remote scripts/tests/kiop.test.js` → 7 superati. Lint e build riusciti.
- Verificato da remoto: l'endpoint pubblicato risponde 401 senza chiave e con una chiave sbagliata.
- Non verificato: una chiamata con la chiave vera e una lettura reale su KIOP.
- Questa app non attiva l'integrazione in TL OS.
