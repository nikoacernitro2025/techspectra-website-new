# TechSpectra: regole di stile

## Idea
La home ricalca plasma.org/business: stesso ordine delle sezioni, stesse proporzioni e stessi spazi, in azzurro. Testi, immagini, logo e disegni sono di TechSpectra: da Plasma non è stato copiato nessun file.
Non reinterpretare la struttura: se serve una modifica, si guarda prima come la risolve il riferimento.

## Pagine
**Home**: 1 apertura con il muro in 3D dei siti d'esempio, 2 "tu" che si ingrandisce fino a riempire lo schermo, 3 scrivi il tuo nome e guarda il tuo sito, 4 risultati di Hair&Barber Revolution e scena dei buoni regalo (il buono si compone, il salone lo gestisce, arriva la recensione), 5 prima e dopo su Google (Hair&Barber Revolution), 6 cosa deve fare un buon sito, 7 lavori veri, 8 ventaglio dei 15 esempi, 9 SEO con un sito d'esempio come primo risultato, 10 test di velocità (`#velocita`), 11 confronto con un modello pronto, 12 domande al fantasma, piè di pagina.
**Servizi**: si entra dall'occhio del fantasma, poi un foglio a tutto schermo per servizio che copre il precedente, ognuno con un esempio che funziona.
**Metodo**: dalla prima schermata, un sito che nasce mentre si scorre: una fase alla volta, con titolo, cosa faccio io, cosa fai tu e barra dei 5 passi; poi chi fa cosa e le domande.
**Parliamone** (`contatti.html`): 5 passi (Partenza, Attività, Stile, Funzioni, Invio), aperti anche a chi non ha ancora un'attività. Si può partire da uno dei 15 esempi, che si vede dal vivo con il proprio nome, oppure scrivere il mestiere a mano; stile e funzioni si cambiano sempre. Scopo della pagina: far partire un'email che chiede una demo. Accetta `?m=mestiere&nome=&citta=&url=`.
**Prova** (`prova.html`): rimanda a `index.html#velocita`.

## Siti d'esempio (`esempi/`)
Quindici homepage, una per mestiere, tutte diverse per caratteri, colori e disegni, ognuna con una cosa da usare. Attività inventate: la fascia in alto lo dichiara e non sono indicizzate. Parametri: `nome`, `citta`, `e=1` (incorporata, senza fascia), `s=.classe` (parte da quella sezione). In alto c'è sempre "Torna indietro". Menu, pulsanti e piè di pagina sono diversi in ogni sito, e nessun comando deve finire sotto il telefono nel riquadro della home. Le animazioni usano `tick()` di `base.js`, che le ferma fuori schermo e durante lo scorrimento. Le miniature sono in `assets/esempi`: vanno rifatte se cambia un esempio. Mai usare indirizzi web plausibili per le attività inventate: solo `www.sitoesempio.it`.
## Contenuti
- I dati e le immagini dei clienti sono pubblicati con il loro consenso, e la pagina lo dice. I buoni della scena sono una ricostruzione con nomi inventati, dichiarata sotto.
- Non dire mai che un buono si ottiene in cambio di una recensione.
- Parole chiave in grassetto (`<b>`), al massimo due per paragrafo.
- Testi da persona: frasi complete e concrete, niente slogan, niente trattini lunghi, a capo solo quando serve.
- Mai prezzi, pacchetti o tariffe. Prima persona singolare. Contatto: solo email.
- Prima i fatti: numeri veri e controllabili. Frasi che si capiscono da sole, senza giochi di parole.
- La posizione su Google cambia: ricontrollarla ogni tanto e aggiornare testo e data nella home.
- Nessun dato inventato. Gli esempi sono dichiarati come tali.
- I lavori dei clienti mai in apertura.
- Titoli su due righe, un paragrafo di una o due righe, al massimo un pulsante per sezione.
- Sito statico su GitHub Pages. Servizi esterni solo di Google e dichiarati in `privacy.html`: Google Fonts e, nel test di velocità, dns.google per capire se un indirizzo esiste.

## Colori
Notte `#04080C` e `#0D1216`, grigio azzurro `#F0F3F5`, bianco `#FCFDFE`, azzurro `--lamp #A5D8F8` per pulsanti e accenti. I pulsanti principali su fondo chiaro sono scuri.

## Caratteri (Google Fonts)
- Ysabeau 620 per i titoli: 68 px, interlinea 1, -0.03em. Titoli medi 51 px.
- Inter 400 e 500 per tutto il resto: 18/26 i paragrafi, 14/20 etichette e menu.

## Spazi (a 1440 px)
Sezioni 80-120 px sopra e sotto, pannelli a 40 px dai bordi con angoli da 24, titolo e paragrafo 24 px.

## Telefono
Si guarda prima a 402x874 (iPhone 16 Pro), poi 360x640, 834x1112 e computer. Nessuna scritta tagliata, pulsanti larghi quanto la scheda, testo e disegno vicini.

## Movimento
Ogni sezione ha un movimento che mostra il contenuto: zoom, nome che si scrive da solo, elenco che si riordina, ventaglio che si trascina, fantasma che segue il puntatore. Si animano solo opacità, spostamento e ritaglio. Con "riduci movimento" le pagine restano ferme e complete.

## File
`css/styles.css` comune, `css/home.css` home, `css/pages.css` altre pagine, `js/script.js` comune, `js/scenes.js` home, `js/live.js` anteprime dal vivo (home e contatti), `js/servizi.js`, `js/metodo.js`, `js/contatti.js`, `js/zoom.js` scene in cui si entra scorrendo ("tu", occhio del fantasma). `js/home.js`, `js/chat.js` e `css/demo.css` non sono più usati.
## Logo
Il fantasma ("spettro"). Fa anche da mascotte: spunta ogni tanto (`data-spook`), quando ci passi sopra salta e dice qualcosa (`tsPlay`), non si nasconde mai e risponde alle domande (`data-ask`). I file con nome in `assets/logo` hanno ancora le lettere in Geist.

## Anteprima locale
`node .claude/serve.js`, poi http://localhost:5190

## Riferimento per esempi e tempi
Hair&Barber Revolution è il riferimento per esempi, velocità e confronti in tutto il sito. Officina del Make-Up resta solo tra i lavori. Tempo mostrato: 0,7 s con una buona connessione (misurato a dicembre 2026).
I siti d'esempio non devono somigliare ai siti dei clienti né tra loro: niente caratteri, colori o disposizione in comune, altrimenti sembrano fatti con un modello pronto.

## Parole che contano
Nei titoli data-hit="n" sottolinea a mano le ultime n parole; nei testi ogni `<b>` si evidenzia quando arriva sullo schermo (classe `kw`, messa da script.js). In apertura si sottolinea sempre "ti porta clienti". Dopo ogni modifica ai siti d'esempio vanno provati tutti i comandi, anche trascinando.
