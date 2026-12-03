# YouTube – szybkie „Nie interesuje mnie”

Rozszerzenie Chrome, które dodaje na kartach filmów YouTube dwa przyciski, żeby nie trzeba było
za każdym razem otwierać menu ⋮:

- 👁‍🗨 **Nie interesuje mnie** – to samo co ⋮ → „Nie interesuje mnie”
- 👤✕ **Nie polecaj kanału** – to samo co ⋮ → „Nie polecaj kanału”

![Przyciski na karcie filmu – tryb „prawy dolny róg” i „pod opisem”](docs/screenshot.png)

Przyciski pojawiają się na stronie głównej, w panelu bocznym przy filmie, w wynikach wyszukiwania
i w subskrypcjach (bez Shortsów).

## Jak to działa

Po kliknięciu przycisku rozszerzenie otwiera w tle (niewidocznie) menu ⋮ danego filmu i klika
odpowiednią pozycję. Działa to więc dokładnie jak ręczne kliknięcie, łącznie z „Cofnij”, które
pokazuje YouTube. Rozszerzenie nie wysyła żadnych danych, a jedyne uprawnienie, jakiego potrzebuje,
to `storage` (do zapamiętania ustawień).

## Instalacja

1. Pobierz `yt-quick-dismiss-vX.Y.Z.zip` z najnowszego
   [wydania](https://github.com/Szymon-dziewonski/yt-not-recommend-extension-chrome/releases/latest).
2. Rozpakuj ZIP do stałego folderu (Chrome ładuje rozszerzenie z tego miejsca).
3. Otwórz `chrome://extensions`.
4. Włącz **Tryb dewelopera** (prawy górny róg).
5. Kliknij **Załaduj rozpakowane** i wskaż rozpakowany folder.
6. Odśwież YouTube.

## Ustawienia (ikonka rozszerzenia)

- położenie przycisków: prawy dolny róg karty filmu, przy opisie (domyślnie) albo w linii pod opisem,
- pokazywanie zawsze (domyślnie) albo tylko po najechaniu kursorem.

Zmiany działają od razu na otwartych kartach YouTube.

## Uwagi

- Pozycje menu są rozpoznawane po tekście (PL, EN, DE, FR, ES, IT, PT, UK, RU, CS, SK, HU, NL, TR, RO).
  Jeśli YouTube zmieni nazwy albo strukturę strony, popraw `PATTERNS` lub selektory na początku `content.js`.

## Wydania (dla deweloperów)

Wersjonowaniem zarządza [Changesets](https://github.com/changesets/changesets):

1. Do zmiany dodaj changeset: `npx changeset` (patch / minor / major + opis).
2. Po merge'u do `main` workflow **Release** otwiera PR „chore: release”, który podbija wersję
   w `package.json` i `manifest.json` oraz dopisuje `CHANGELOG.md`.
3. Merge tego PR tworzy tag `vX.Y.Z` i GitHub Release z dołączonym ZIP-em rozszerzenia.

ZIP lokalnie: `npm run build:zip` (wynik w `dist/`).
