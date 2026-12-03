# Changesets

Every change that should be released needs a changeset file:

```sh
npx changeset
```

Pick the bump type (patch / minor / major) and describe the change. After it is merged into `main`,
the **Release** workflow opens a "chore: release" PR; merging it bumps the version (`package.json` +
`manifest.json`), updates `CHANGELOG.md`, and creates a tag and a GitHub Release with the extension ZIP.
