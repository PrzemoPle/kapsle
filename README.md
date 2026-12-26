# Kapsle

Appka na telefon do losowania i symulacji Ligi Mistrzów, Ligi Europy i Ligi Konferencji. Nowe zasady (faza ligowa) albo stary styl (grupy).

Strona: https://przemople.github.io/kapsle/

## Jak zmieniać

Kod jest w `src/`, a gotowa strona w katalogu głównym. Po zmianie w `src/`:

    npm install
    pip install fonttools brotli
    npm run build
    npm test

- `src/data.js` - drużyny, barwy, siła i koszyki sezonu
- `src/engine.js` - losowanie, terminarz, tabele, symulacja
- `src/ui.js`, `src/style.css` - ekrany i wygląd

Herby klubów nie są używane. Siła drużyn to własna ocena do zabawy. Projekt nie jest powiązany z UEFA ani z klubami.
