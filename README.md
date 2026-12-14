# DevVault

A local-first developer snippets and technical notes manager built with Next.js, React and TypeScript.

## Features
- Create, edit and delete code snippets and technical notes.
- Organise items by language and tags.
- Search titles, code, notes, languages and tags.
- Pin frequently used items.
- Copy content to the clipboard.
- Persist data in browser localStorage across refreshes.
- Export and import JSON backups.
- Responsive desktop and mobile layout.
- Starter examples included on first launch.

## Getting started
Requirements: Node.js 20.9 or newer and npm.

```bash
npm install
npm run dev
```
Open http://localhost:3000.

## Production build
```bash
npm run build
npm start
```

## Data and privacy
DevVault stores entries in the current browser's local storage. No account, backend, or third-party database is required. Data does not automatically sync between browsers or devices. Export backups regularly. Clearing browser site data can remove the saved vault.

## Limitations
Single-user, browser-local application. No cloud sync, authentication, team sharing, or server-side backups. Do not store passwords, API keys, access tokens, or private keys in snippets.

## Tech stack
Next.js 15 App Router, React 19, TypeScript, CSS, Lucide icons, browser localStorage and Clipboard APIs.
