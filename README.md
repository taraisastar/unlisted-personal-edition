# UNLISTED — Personal Edition

A responsive single-owner personal archive built with React, TypeScript, Vite, Express and SQLite. It is intentionally a private-use workspace rather than a multi-member social network.

## Run locally

Requirements: Node.js 20+.

```bash
npm install
npm run dev
```

Open http://localhost:5173. The Express API runs on http://localhost:4317. SQLite is created automatically at `data/unlisted.sqlite` and seeded with fictional starter entries/collections/blueprints on first run.

## Included
- Responsive desktop sidebar and mobile layout
- Your Wire with search, entry creation, editing, deletion and collect-to-Folio action
- Archive / About the Curator view
- Folios and creation of new collections
- Blueprints with editable completion state and delete action
- Keepsakes collection
- Sealed Entries organisational view
- JSON data export endpoint
- SQLite persistence

## Important privacy and production notes
This is a local single-owner demo. There is no login, identity verification, encryption-at-rest, remote media storage, multi-device sync, or server-enforced user access control. The audience selector is stored as entry metadata only; it does not publish or enforce sharing permissions. The Sealed Entries view is an organisational filter, not an encrypted vault. Do not expose the local API to the public internet or use this build for sensitive material on a shared computer.

A hosted private version needs real authentication, session security, HTTPS, server-side authorization on every record and media request, encrypted backups, secure media storage, account recovery, data export/deletion workflows, and tests for access-control boundaries. No public publishing is configured.
