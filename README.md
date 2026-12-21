# Tarot Card

A Windows desktop app for tarot spread pulls, custom decks and meanings, and a pull history.

## Develop
    npm install
    npm start

## Build the installer locally
    npm run dist

## Release and auto-update
Bump `version` in `package.json`, merge to the default branch, then push a tag:

    git tag v0.1.1 && git push origin v0.1.1

The `Release Windows installer` workflow builds the `.exe` and publishes a GitHub Release.
Installed copies check for new releases and update themselves.
