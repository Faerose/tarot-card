# Tarot Card

A Windows desktop app for tarot spread pulls, custom decks and meanings, and a pull history.

## Develop
    npm install
    npm start

## Build the installer locally
    npm run dist

## Release and auto-update
Bump `version` in `package.json` and merge to `main`. The `Release Windows installer` workflow
builds the `.exe` and publishes a GitHub Release for that version (skipped if it already exists).
Installed copies check for new releases and update themselves.
