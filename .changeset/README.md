# Changesets

Każda zmiana, która ma trafić do wydania, potrzebuje pliku changeset:

```sh
npx changeset
```

Wybierz typ wersji (patch / minor / major) i opisz zmianę. Po merge'u do `main` workflow
**Release** otworzy PR „Version Packages”; jego merge podbija wersję (`package.json` + `manifest.json`),
dopisuje `CHANGELOG.md`, tworzy tag i GitHub Release z ZIP-em rozszerzenia.
