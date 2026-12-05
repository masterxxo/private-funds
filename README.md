# Finanse – dashboard

Nuxt 4 + Nuxt UI, statyczny SPA hostowany na GitHub Pages. Dane są **szyfrowane** (AES-256-GCM, klucz z hasła przez PBKDF2)
i odszyfrowywane wyłącznie w przeglądarce, bo GitHub Pages jest publiczne.

## Aktualizacja danych

1. Wrzuć wyciągi CSV z Banku Millennium do `bank/` (np. `2027.csv`). Pliki mogą się nakładać datami – duplikaty są usuwane.
2. `npm run data` – buduje `.data/data.json` (jawny, ignorowany przez git) i szyfruje go do `public/data.enc` (zapyta o hasło).
3. Commit + push `public/data.enc` → GitHub Actions zbuduje i opublikuje stronę.

Hasło można też podać bez pytania: `FUNDS_PASSWORD=... npm run data`.
Po ponownym zaszyfrowaniu zapamiętane na telefonie hasło przestaje działać – trzeba je wpisać raz jeszcze.

## Aplikacja na telefonie (PWA)

- **Android / Chrome**: przycisk „Zainstaluj” na Przeglądzie lub w Ustawieniach (albo menu ⋮ → „Zainstaluj aplikację”).
- **iPhone**: tylko w Safari – Udostępnij → „Do ekranu początkowego” (aplikacja pokazuje tę instrukcję).
- Działa offline: kod aplikacji jest w cache service workera, a dane – ostatnio pobrana kopia `data.enc`
  (przy połączeniu zawsze pobierana jest świeża wersja). Nowa wersja aplikacji podmienia się sama przy kolejnym uruchomieniu.

## Kategorie

Reguły, numery kont i kontrahenci „wewnętrzni” są w `scripts/private_rules.py` – ten plik **nie trafia do repozytorium**
(są w nim nazwiska i numery kont). Na nowym komputerze skopiuj `scripts/private_rules.example.py` i uzupełnij
– albo przenieś swój plik ręcznie (warto mieć jego kopię, np. w menedżerze haseł / prywatnej chmurze).

## Rozwój

```bash
npm install
npm run dev        # http://localhost:3000 (wymaga public/data.enc)
npm run build      # statyczny build do .output/public
```

## Pierwsze wdrożenie na GitHub Pages

1. Utwórz repozytorium (może być prywatne) i wypchnij kod na `main`.
2. Settings → Pages → Source: **GitHub Actions**.
3. Strona: `https://<login>.github.io/<repo>/`. Na telefonie: „Dodaj do ekranu głównego”.

**Nigdy nie commituj** `bank/`, `.data/` ani `legacy/` (są w `.gitignore`) – zawierają dane w postaci jawnej.
