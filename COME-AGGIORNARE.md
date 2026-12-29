# Come aggiornare il sito

Ogni modifica salvata sul ramo `main` va online da sola in circa 2 minuti.

## Aggiungere un lavoro (anche dal telefono, su github.com)

1. Carica la copertina in `assets/img/opt/` (quadrata, circa 600 x 600, meglio `.webp` o `.jpg` leggera).
2. Apri `contenuti/lavori.json` e premi la matita.
3. Copia una riga di "lavori", incollala in cima all'elenco e cambia i dati:

```json
{"artista": "Nome band", "titolo": "Nome disco", "anno": 2027, "ruolo": "Recorded, mixed and mastered", "link": "https://youtu.be/xxxx", "copertina": "assets/img/opt/copertina.webp", "tipo": ["records"], "home": true},
```

4. Premi "Commit changes".

- `tipo`: uno o piu' tra `records`, `composition`, `games`, `podcasts`. I `games` compaiono anche in home.
- `home`: `true` per farlo comparire nella striscia che scorre in home.
- L'ordine dell'elenco e' l'ordine sul sito. I numeri ("41 works") si aggiornano da soli.
- Tutte le righe finiscono con una virgola, tranne l'ultima.

## Cambiare il disco in evidenza

In cima a `contenuti/lavori.json`, blocco `in_evidenza`: cambia la scheda grande in home e il riquadro dell'apertura.

## Aggiungere una recensione

In `contenuti/recensioni.json`. `frase` e' il titolo grande: copiala parola per parola da `testo`.

## Testi, reel e audio

- Testi: direttamente in `index.html` e `about.html`.
- Video dei reel: `assets/video/`. Tracce per Solo e Mute: `assets/audio/`. Prima e dopo: `assets/audio/ab/`.
- Non modificare a mano le parti con `data-blocco`: vengono dai file in `contenuti`.

## Dal computer (facoltativo, consigliato ogni tanto)

`node aggiorna.js` controlla gli errori (virgole, copertine mancanti) e scrive i contenuti dentro le pagine, cosi' anche Google vede subito i lavori nuovi. Va lanciato anche dopo aver cambiato CSS o JavaScript.

Se in `contenuti` c'e' un errore il sito non si rompe: resta visibile l'ultima versione scritta nelle pagine.

## Versioni vecchie

- `vecchio-sito`: il sito online fino a dicembre 2026.
- `sito-originale`: il primo caricamento.
