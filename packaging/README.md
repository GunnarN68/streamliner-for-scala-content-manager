# Customer ZIP

Run from the repository root on Windows:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\tools\build-customer-zip.ps1
```

The script writes `dist/Streamliner-<manifest version>.zip`. The `dist/` directory is ignored by Git. The ZIP contains a single extension folder with the runtime files, source, license, README, and a Norwegian installation guide generated from `packaging/INSTALL.md`. Tests, icon build tools, and repository metadata are excluded.

Before distributing a new version, update the manifest, userscript `@version`, and `VERSION` constant together; run `node --test`; then rebuild the ZIP. The script checks that the versions agree and that the userscript's operational links point to this fork.
