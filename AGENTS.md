# AGENTS.md

## Projekt-Übersicht

**mostheimer** – Next.js 16 + Payload CMS v4 Anwendung mit Mehrsprachigkeit (EN/DE), Tailwind CSS v4 und TypeScript.

## Tech Stack

| Kategorie    | Technologie                                                                                                                                                                                                    |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework    | Next.js 16.5.1 (stable) – App Router, Turbopack                                                                                                                                                                |
| Sprache      | TypeScript 6.0.3 (exakt gepinnt, strict mode) – kanonisch/Build-Autorität; natives TS 7.0.2 als `@typescript/native`-Alias-DevDep für `npm run typecheck` (Go-Compiler, 8–12× schnellerer Advisory-Typecheck)  |
| CMS          | Payload CMS 4.0.0-beta.14 mit Lexical Rich Text (alle `@payloadcms/*` + `payload` exakt auf `4.0.0-beta.14`; Migration `20261217_164927_beta14_row_ids` ist irreversibel, `down()` wirft bewusst)              |
| Datenbank    | PostgreSQL (zentrale geteilte coolify-postgres; SQLite entfernt; lokale Dev ebenfalls zentrale Instanz `~/workspace/coolify-postgres` → `DATABASE_URL=postgresql://mostheimer:<pw>@localhost:5432/mostheimer`) |
| Styling      | Tailwind CSS v4                                                                                                                                                                                                |
| Design       | „Plankopf" (Light-first, Ink/Sea/Signal-Palette, Schibsted Grotesk + Atkinson Hyperlegible) – siehe Abschnitt „Redesign Plankopf"                                                                              |
| Doku         | Storybook 11.0.0-beta.3 (`@storybook/nextjs-vite`, Vite-Builder) – statischer Build unter `/storybook`, siehe Abschnitt „Storybook"                                                                            |
| Icons        | Lucide React                                                                                                                                                                                                   |
| Node-Version | >= 26 (engine in `package.json`), npm ^11                                                                                                                                                                      |

## Befehle

```bash
npm run dev            # Entwicklungsserver (localhost:3000)
npm run build          # Produktionsbuild
npm start              # Produktionsserver
npm run lint           # ESLint prüfen
npm run lint:fix       # ESLint-Fehler automatisch beheben
npm run typecheck      # Fast-Typecheck mit nativem TS 7 (Advisory; Build/CI bleiben TS 6)
npm run generate:types # Payload CMS TypeScript-Typen generieren
npm run generate:icons # Brand-Icons (favicon/apple/PWA/logo-lockup) aus markGeometry
```

## Umgebungsvariablen

| Variable             | Beschreibung                                                                                                                                       | Standard |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `PAYLOAD_SECRET`     | Geheimschlüssel für Payload CMS (Fallback 'ABC' nur lokal – in Coolify zwingend setzen)                                                            | `''`     |
| `APP_PORT`           | Published Host-Port (Compose)                                                                                                                      | `3300`   |
| `DATABASE_URL`       | Zentrale geteilte Postgres-Instanz (kein Default mehr – Projekte ohne `DATABASE_URL` scheitern bewusst am Connect)                                 | –        |
| `NEXT_PUBLIC_GTM_ID` | Google-Tag-Manager-Container-ID (`GTM-XXXXXXX`). Leer = kein Container; Banner/Consent Mode laufen trotzdem. **Build-Time-Variable** (siehe unten) | `''`     |

### `NEXT_PUBLIC_GTM_ID` — Build-Time-Falle (Gegenteil der Secret-Härtung)

`NEXT_PUBLIC_*`-Variablen inlined Next.js **zur Build-Zeit** in das JS-Bundle
(kein Runtime-Read im Browser). Deshalb gilt für `NEXT_PUBLIC_GTM_ID` genau
das umgekehrte Coolify-Flag wie für die Secrets:

| Env                  | Coolify `is_buildtime` | Grund                                                                                                                                |
| -------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `PAYLOAD_SECRET`     | **`false`**            | Secret darf NICHT im Build-ARG-Layer landen (`docker history`)                                                                       |
| `DATABASE_URL`       | **`false`**            | dito (enthält Passwort)                                                                                                              |
| `NEXT_PUBLIC_GTM_ID` | **`true`**             | unbedenklich öffentlich, MUSS aber beim Build vorhanden sein — mit `false` bleibt die ID leer und das Image lädt nie einen Container |

Merke: eine Änderung von `NEXT_PUBLIC_GTM_ID` in Coolify wirkt **erst nach
einem Rebuild** (Deployment neu auslösen), nicht durch einen Container-Restart.

## Cookie-Consent & Google Tag Manager (Stand 05.11.2026)

- **Consent Mode v2 als `<head>`-Bootstrap:** `ConsentBootstrapScript`
  (`src/lib/consent/ConsentBootstrapScript.tsx`) ist eine Server-Komponente im
  `<head>` des `[locale]`-Layouts, VOR jedem Container-Script. Es pusht
  `gtag('consent','default', …)` mit `ad_storage`/`ad_user_data`/
  `ad_personalization`/`analytics_storage` = `denied`, `functionality_storage`/
  `security_storage` = `granted`, `wait_for_update: 500` und schiebt bei
  wiederkehrenden Besuchern sofort ein `consent`/`update` aus `localStorage`
  nach. Reihenfolgekritisch: ein Tag, der vor `default` feuert, wertet als
  `granted`. Der Container lädt erst nach `load` oder erster Interaktion
  (`src/lib/consent/gtm.ts`) — nie im kritischen Pfad.
- **Storage-Key:** `mayraostheimer.consent.v1` (`{ analytics, marketing, decidedAt, version: 1 }`),
  ausschließlich browser-lokal, kein Server-Roundtrip. Parsing ist defensiv:
  kaputtes/fremdes Shape = „nicht entschieden" → Banner erscheint wieder.
  Inline-Bootstrap und Client nutzen dieselbe Funktion (`parseStoredConsent.toString()`),
  damit kein Drift entsteht.
  - **Rename 05.11.2026 (`mosthi.consent.v1` → `mayraostheimer.consent.v1`) BEWUSST
    OHNE Migration:** der alte Key wird nie gelesen, sondern beim ersten Read
    gelöscht (`LEGACY_CONSENT_STORAGE_KEYS` in `src/lib/consent/consent.ts`).
    Konsequenz: **jeder Bestandsbesucher sieht den Banner erneut und entscheidet neu**.
    Das ist die gewollte Semantik (Consent eines alten Brands still weiterzuverwenden
    wäre der Fehler). Der DOM-Event `mosthi:consent:open` bleibt intern unverändert —
    er ist kein persistierter Zustand.
- **Banner** (`src/components/consent/CookieConsent.tsx`): drei gleich
  gewichtete Aktionen (alle akzeptieren / nur notwendige / Auswahl speichern),
  echte `<input type="checkbox">`, `role="dialog"` + `aria-modal`, Focus-Trap,
  Focus-Restore, Esc fokussiert „Nur notwendige" und schließt NICHT (kein
  stilles Consent). `position: fixed` + Mount via `useSyncExternalStore` →
  kein CLS. Texte kommen aus dem Translations-Global (`cookies`-Gruppe), nur
  mit Fallback, nie als primäre Quelle.
- **Wiederöffnen:** Footer-Link „Cookie-Einstellungen"
  (`ConsentSettingsLink` → `window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))`)
  spiegelt den gespeicherten Zustand in die Toggles.
- **CSP:** `script-src`/`frame-src` erlauben `https://www.googletagmanager.com`;
  `connect-src` (`*.google-analytics.com`, `analytics.google.com`) ist Pflicht —
  ohne sie greift `default-src 'self'` und GTM-Beacons werden geblockt.
  `object-src`/`base-uri`/`form-action`/`frame-ancestors` bleiben unverändert
  strikt.

## Projektstruktur

```
src/
  app/
    (frontend)/
      [locale]/
        [[...slug]]/  # Dynamische Seiten-Route
        settings/     # Einstellungsseite
        layout.tsx    # Locale-Layout
    (payload)/
      admin/          # Payload CMS Admin-Panel
        importMap.js  # Generierte Import Map
      api/            # Payload REST-API-Route
      layout.tsx      # Admin-Layout
    api/
      health/         # Healthcheck-Route ({status:'ok'}, force-dynamic)
    globals.css       # Tailwind CSS v4 Design Tokens & globale Styles
  cms/
    blocks/           # Payload CMS Block-Definitionen (CallToAction, FeatureGrid, Hero, ImageText, RichText)
    cache/
      frontend/       # Datencache-Layer: constants/utils/queries/revalidate/clearCaches (Server Action)/frontendCache.ts (Barrel)
    collections/      # Collections: Media, Pages, Users
    globals/          # Globals: Navigation, SiteSettings, Translations, NotFound
    admin/
      views/          # Custom-Admin-Views (CacheClearView: /admin/cache-clear)
      components/     # Admin-Nav-Components (CacheClearNavLink)
  components/
    blocks/           # Block-Komponenten (CallToActionBlock, FeatureGridBlock, HeroBlock, ImageTextBlock, RichTextBlock, Icon)
    blocks.tsx        # Block-Dispatcher-Komponente
    Header.tsx        # Site-Header
    Logo.tsx          # Logo-Komponente
    SettingsProvider.tsx      # Theme/Schriftgröße/Animations-Settings (Client)
    TranslationsProvider.tsx  # i18n-Kontext (Client)
    TypingHeading.tsx         # Tipp-Animation-Komponente (Client)
  envConfig.ts        # Zod-validierte Umgebungsvariablen
  payload-types.ts    # Generierte Payload-Typen (nicht manuell bearbeiten)
  payload.config.ts   # Payload CMS Konfiguration
  proxy.ts            # Proxy-Hilfsfunktionen
  public/             # Statische Assets (SVGs)
tests/
  e2e/                # Playwright E2E-Tests (admin, frontend)
  int/                # Integrationstests (API)
  helpers/            # Test-Hilfsfunktionen (login, seedUser)
next.config.ts        # Next.js Konfiguration
tsconfig.json         # TypeScript-Konfiguration
eslint.config.mjs     # ESLint Flat Config
vitest.config.mts     # Vitest-Konfiguration
playwright.config.ts  # Playwright-Konfiguration
docker-compose.yml    # Coolify-Deployment (app + postgres)
Dockerfile            # Standalone-Produktionsimage mit HEALTHCHECK
```

## Code-Konventionen

### TypeScript

- **Strict mode** ist aktiv – keine impliziten `any`-Typen
- **`any` vermeiden**: Immer konkrete Typen oder `unknown` verwenden; niemals auf `any` ausweichen
- Type Imports explizit kennzeichnen: `import type { Foo } from '...'`
- Payload-generierte Typen aus `payload-types.ts` verwenden

### Importe & Aliase

```typescript
import { Header } from '@/components/Header'; // Root-Alias
import type { Page } from '@payload-config'; // Payload-Config-Alias
```

### React-Komponenten

- Client-Komponenten mit `'use client'` markieren
- Funktionale Komponenten mit expliziten Prop-Typen:
  ```typescript
  export function Header({ locale }: { locale: string }) { ... }
  ```

### Datei-Benennung

- Komponenten: `PascalCase.tsx`
- Utilities/Config: `camelCase.ts`
- Blöcke: `HeroBlock.tsx`, `FeatureGridBlock.tsx`

### Prettier

```json
{
  "semi": true,
  "trailingComma": "all",
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2
}
```

## ESLint-Regeln

- Konfiguration: Flat Config (`eslint.config.mjs`) mit ESLint v10
- Enthält: Next.js Core Web Vitals, TypeScript, Prettier
- **`eslint-disable`-Kommentare vermeiden**: Stattdessen den Code so anpassen, dass er den Regeln entspricht
- Nach **jeder Änderung** `npm run lint:fix` ausführen

## Lokalisierung

- Sprachen: Englisch (`en`), Deutsch (`de`)
- Standard: `en` mit Fallback aktiviert
- Routing: `/{locale}/[...slug]`
- Middleware erkennt Sprache automatisch via `accept-language`-Header

## Payload CMS (v4)

### Kernprinzipien

1. **TypeScript-First** – Immer korrekte Typen aus Payload verwenden
2. **Sicherheit** – Zugriffskontrollen konsequent implementieren (siehe unten)
3. **Typen generieren** – Nach Schema-Änderungen immer `generate:types` ausführen
4. **Transaction Safety** – In Hooks immer `req` an verschachtelte Operationen übergeben
5. **Local API** (seit 4.0.0-beta.6) – enforces Access Control per Default (`overrideAccess` default `false`) — für bewusste administrative Bypasses explizit `overrideAccess: true` setzen
6. **Rollen prüfen** – Sicherstellen, dass Rollen existieren, bevor Access Controls auf Collections/Globals angewendet werden

### Payload 4 spezifika (vs. v3)

- Top-level `sharp`-Config-Option entfernt → `sharpTransformer` aus `@payloadcms/transformer-sharp` über `upload.transformers` einbinden
- `upload.imageSizes` / `formatOptions` entfernt → konsolidiert in `sharpTransformer`-Varianten
- Admin-UI-Imports aus `@payloadcms/ui`
- Env-Prefix: `PAYLOAD_PUBLIC_*` → `NEXT_PUBLIC_*`

### Code-Validierung

- Nach Code-Änderungen TypeScript prüfen: `tsc --noEmit`
- Nach Erstellen oder Ändern von Komponenten Import Maps neu generieren: `payload generate:importmap`

### Collections

| Collection | Beschreibung             |
| ---------- | ------------------------ |
| `users`    | Authentifizierung        |
| `media`    | Asset-Verwaltung         |
| `pages`    | Dynamische Seiteninhalte |

### Globals

| Global         | Beschreibung                                                                                                              |
| -------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `navigation`   | Seitennavigation                                                                                                          |
| `siteSettings` | Globale Einstellungen                                                                                                     |
| `translations` | Mehrsprachige Texte/Labels (Felder `localized: true` → en/de)                                                             |
| `not-found`    | 404-Inhalte (title/message/buttonLabel/buttonLink, localized) – gerendert von `src/app/(frontend)/[locale]/not-found.tsx` |

### Content Blocks

- `HeroBlock` – Hero-Bereich mit Tipp-Animation; Felder `showStackBadge` (Stack-Badge-Zeile über dem Heading), `ctaLabel/ctaLink` (Primary-Pill) und `ctaLabel2/ctaLink2` (Ghost-Pill) – Pillen nur bei Label+Link
- `RichTextBlock` – echter Lexical-Renderer via `RichText` aus `@payloadcms/richtext-lexical/react` (kein raw-JSON mehr)
- `TechSectionBlock` – Deep-Dive-Sektion (sectionLabel/heading/body, Absätze via `\n\n`) mit `keyFacts`-dl (label/value)
- `CtaBlock` – Call-to-Action; Button-Pill nur rendern wenn `buttonLabel && buttonLink` gesetzt (kein leerer Pill)
- `ImageTextBlock` – Bild + Text
- **Plankopf-Blöcke (Schema Gate 1, UI Gate 2, Stand 18.12.2026):** `planHero`, `systemMap`, `topicMatrix`, `tradeOffs`, `beyondWork` und `timeline.references` (+ `referencesHeading`). Schema, Renderer in beiden Dispatchern, Stories und Copy-Keys stehen; die echte DE/EN-Copy setzt Gate 3 per Payload-MCP — Details im Abschnitt „Redesign Plankopf".

### Typen generieren

Nach Änderungen an Collections oder Globals immer Typen neu generieren:

```bash
npm run generate:types
```

### ⚠️ Kritische Sicherheitsmuster

#### 1. Local API – Zugriffskontrolle

```typescript
// ❌ SICHERHEITSLÜCKE: Zugriffskontrolle wird umgangen
await payload.find({ collection: 'posts', user: someUser });

// ✅ SICHER: Benutzerberechtigungen werden erzwungen
await payload.find({ collection: 'posts', user: someUser, overrideAccess: false });

// ✅ Administrative Operation (bewusstes Bypass)
await payload.find({ collection: 'posts' }); // kein user, overrideAccess defaults to true
```

**Regel**: Wenn `user` an die Local API übergeben wird, IMMER `overrideAccess: false` setzen.

#### 2. Transaction Safety in Hooks

```typescript
// ❌ DATENVERLUST-RISIKO: Separate Transaktion
async ({ doc, req }) => {
  await req.payload.create({ collection: 'audit-log', data: { docId: doc.id } });
  // Fehlendes req = separate Transaktion!
};

// ✅ ATOMAR: Gleiche Transaktion
async ({ doc, req }) => {
  await req.payload.create({ collection: 'audit-log', data: { docId: doc.id }, req });
};
```

**Regel**: In Hooks immer `req` an verschachtelte Operationen übergeben.

#### 3. Infinite Hook Loops verhindern

```typescript
// ❌ ENDLOSSCHLEIFE
afterChange: [
  async ({ doc, req }) => {
    await req.payload.update({
      collection: 'posts',
      id: doc.id,
      data: { views: doc.views + 1 },
      req,
    });
    // Löst afterChange erneut aus!
  },
];

// ✅ SICHER: Context-Flag verwenden
afterChange: [
  async ({ doc, req, context }) => {
    if (context.skipHooks) return;
    await req.payload.update({
      collection: 'posts',
      id: doc.id,
      data: { views: doc.views + 1 },
      context: { skipHooks: true },
      req,
    });
  },
];
```

### Zugriffskontrollen

```typescript
import type { Access } from 'payload';

// Boolean-Return
export const authenticated: Access = ({ req: { user } }) => Boolean(user);

// Query-Constraint (Row-Level Security)
export const ownPostsOnly: Access = ({ req: { user } }) => {
  if (!user) return false;
  if (user?.roles?.includes('admin')) return true;
  return { author: { equals: user.id } };
};
```

**Wichtig**: Field-Level Access gibt nur `boolean` zurück (keine Query-Constraints).

### Queries – Local API

```typescript
import { getPayload } from 'payload';
import config from '@payload-config';

const payload = await getPayload({ config });

// Suchen
const posts = await payload.find({
  collection: 'posts',
  where: { and: [{ status: { equals: 'published' } }] },
  depth: 2,
  limit: 10,
  sort: '-createdAt',
});

// Erstellen / Aktualisieren / Löschen
await payload.create({ collection: 'posts', data: { title: 'Neu' } });
await payload.update({ collection: 'posts', id: '123', data: { status: 'published' } });
await payload.delete({ collection: 'posts', id: '123' });
```

### Hooks

- `beforeValidate` – Daten formatieren
- `beforeChange` – Business-Logik vor dem Speichern
- `afterChange` – Seiteneffekte (z. B. Notifications) – Context-Flags für Loop-Vermeidung
- `afterRead` – Berechnete Felder
- `beforeDelete` – Kaskadierendes Löschen

### Komponenten

- Alle Admin-Komponenten sind standardmäßig **Server Components**
- Client Components benötigen `'use client'` und können Hooks wie `useAuth`, `useForm`, `useField` aus `@payloadcms/ui` verwenden
- Komponenten werden über **Dateipfade** (nicht direkte Imports) in der Config definiert
- Nach Erstellen/Ändern von Komponenten Import Map neu generieren

### Best Practices

**Sicherheit:**

- `overrideAccess: false` immer setzen wenn `user` an Local API übergeben wird
- Standardmäßig restriktive Zugriffskontrollen, schrittweise öffnen
- `saveToJWT: true` für Rollen verwenden (vermeidet Datenbank-Lookups)

**Performance:**

- Häufig abgefragte Felder indexieren
- `select` nutzen um zurückgegebene Felder zu begrenzen
- `depth` auf Relationships begrenzen (Standard: 2; `0` für IDs only)
- Query-Constraints statt async-Operationen in Access-Funktionen bevorzugen

**Datenintegrität:**

- `req` immer an verschachtelte Operationen in Hooks übergeben
- Context-Flags für Hook-Loop-Vermeidung nutzen

### Häufige Fehlerquellen

1. **Local API Default**: Access Control wird bypassed, solange nicht `overrideAccess: false`
2. **Transaction Safety**: Fehlendes `req` in verschachtelten Operationen bricht Atomarität
3. **Hook Loops**: Operationen in Hooks können dieselben Hooks erneut auslösen
4. **Field Access**: Kann keine Query-Constraints zurückgeben, nur boolean
5. **Relationship Depth**: Standard ist 2; für reine IDs `depth: 0` setzen
6. **Draft Status**: `_status`-Feld wird automatisch eingefügt wenn Drafts aktiviert
7. **Typen**: Werden erst nach `generate:types` aktualisiert

## Payload-MCP (CMS-Zugriff)

- **Verbindliche Regel (verschärft 05.11.2026): Content wird AUSSCHLIESSLICH über den Payload-MCP gesetzt.** Jede Inhaltsänderung an Pages, Globals (Navigation, SiteSettings, Translations, NotFound) und Media läuft über den MCP-Server (`payload` lokal, `payload-prod` für Produktion) in der Projekt-`opencode.json`.
- **Verboten für Content** (nicht mehr verwenden, auch nicht „nur schnell"):
  - Seed-Routen — die Routen `/api/seed-home` und `/api/seed-globals` wurden am 05.11.2026 **gelöscht** und kehren nicht zurück; der MCP ersetzt sie vollständig.
  - REST-Writes per Skript (`PATCH /api/pages/<id>`, `curl` gegen die API)
  - Local-API-One-Shots (`payload.create`/`update` in `tsx`-Scripts)
  - direkte SQL-Writes gegen Postgres
- **Erlaubte Ausnahmen** (explizit, damit die Regel nicht überdehnt wird):
  - Migrationen (`npx payload migrate*`) — Schema-Infrastruktur, kein Content
  - Build-Artefakte (`generate:types`, `generate:importmap`, `generate:css`)
  - Tests, die eine **Wegwerf**-Datenbank befüllen
  - Der Payload-Admin selbst (menschliche Redaktion)
- **Warum:** Der MCP läuft durch dieselben Payload-Hooks wie der Admin (Validierung, `overrideAccess`-Semantik, Cache-Invalidierung inkl. Edge-Purge). Skripte und Seed-Routen umgehen genau diese Kette und haben in der Vergangenheit Draft-/Published- und Cache-Zustände inkonsistent gemacht (siehe „Gelernte Fehler": Draft-Default bei Seeds, verpasster OSR-Flush).
- **Server-Bindings** (Projekt-`opencode.json`, beide `type: remote`, Header `Authorization: users API-Key {file:...}` — NICHT Bearer, Beta.6 authentifiziert Payload-native User-API-Keys):
  - `payload` (lokal): `http://localhost:3000/api/mcp`, Secret-File `~/.secrets/mostheimer-local-payload-mcp.api-key`
  - `payload-prod` (Produktion): `https://mostheimer.de/api/mcp` (kanonische Domain; die Alt-Domains antworten nur noch mit 301), Secret-File `~/.secrets/mostheimer-prod-payload-mcp.api-key` (nur Pfad-Referenz — Werte nie lesen/printen)
- **Plugin:** `@payloadcms/plugin-mcp` exakt `4.0.0-beta.11` (in `src/payload.config.ts`); Scope: alle Built-in-Tools ON bis auf `delete@media`; `users` read-only (`find` via `overrideResponse` redigiert `hash`/`salt`). Machtkontrolle = Permissions des Key-Owner-Users (keine per-Key-Toggles in Beta.6).
- **Key-Erzwungene Reveal-Kette:** Key = `useAPIKey` am Owner-User (Users-Collection, `reveal: true`); Migration `20261104_165445_add_mcp_api_keys` legt `api_key`/`api_key_index`/`api_key_last4` an; Prod-Key in `~/.secrets/mostheimer-prod-payload-mcp.api-key` (chmod 600), Secret-Files nie ins Repo.

### MCP-Write-Muster (aus der Praxis, 07.11.2026)

- **Lokalisierte Felder sind `required: true` — ein Teil-Update wird abgelehnt.** Ein
  `updateGlobal`/`updateDocument` mit nur z. B. `{settings: {themeDescription}}` antwortet
  200, schreibt aber nichts (bzw. scheitert an der Validierung). Muster: **vollständigen
  Datensatz lesen → im Speicher ändern → komplett zurückschreiben** (ohne `id`,
  `createdBy`/`updatedBy`, `updatedAt`, `createdAt`, `globalType`). Danach **re-read**
  und den geänderten Wert prüfen; „updated successfully" ist kein Beweis.
- Lokale Antworten des MCP kommen als Textblock (`Document from collection "pages": {...}`
  bzw. ```json-Fences) — vor dem Weiterverarbeiten auf das JSON-Objekt zuschneiden
  (erste `{` bis letzte `}`).
- Seiten-Updates brauchen `_status: 'published'` + `draft: false`, sonst kippt das
  Dokument in den Draft (siehe Abschnitt „Produktive Payload-Writes").
- **Ein `updateGlobal`/`updateDocument`, das nur ein Array-Feld schickt, ERSETZT das
  ganze Array — es merged nicht.** Ein Write mit nur `copy: [<1 neue Zeile>]` gegen
  `translations` hat in dieser Session alle bestehenden `copy`-Zeilen vernichtet
  (16 Keys → 1), obwohl die Antwort „updated successfully" lautete und die API keinen
  Fehler meldete. Dasselbe gilt für jedes `array`/`blocks`/`hasMany`-Feld, auch bei
  `localized` Arrays. **Regel: vollständigen Datensatz lesen (`locale: 'all'`), im
  Speicher das EINE Element anfügen/ersetzen, dann das komplette Array zurückschreiben**
  und per Re-Read die Zeilenzahl prüfen — nicht nur den geänderten Wert. Payload merged
  bei Arrays nur nach `id` bei `array`-Rows; ein Eintrag ohne `id` ist immer „neu".
- **`_status` wird pro Locale ausgewertet.** Ein `locale: 'all'`-Read liefert
  `_status: { de: 'published', en: 'draft' }`. Die public Queries filtern
  `_status: { equals: 'published' }` **in der angefragten Locale**, deshalb kann ein
  Dokument im DE-Listing erscheinen und unter `/en/...` trotzdem 404 liefern. Nach
  Content-Writes immer **beide** Locales prüfen, nicht nur die, die man gerade
  bearbeitet hat.
- Lokale MCP-Antworten können **mehrere** JSON-Objekte in einem einzigen
  `json`-Code-Fence enthalten (eine Zeile pro Dokument). Ein `JSON.parse` auf den ganzen
  Fence scheitert dann (`Unexpected non-whitespace character`); Objekte einzeln per
  Klammern-Balancing (Strings/Escapes beachten) herausschneiden.

## Security: `users` darf nie öffentlich ausgeliefert werden (Stand 07.11.2026)

**Symptom (Prod, gemeldet):** `GET /api/pages?depth=1` lieferte über die Relationen
`createdBy`/`updatedBy` vollständige `users`-Dokumente (E-Mail, `apiKey*`, komplettes
`sessions`-Array). `/api/users` antwortete zwar schon 403, aber **Payloads Relation-Populate
umging den Collection-Access** — der Leak saß also in der _populierten_ Relation, nicht im
Endpunkt.

**Zwei unabhängige Schichten (beide nötig, beide drin):**

1. **Users-Collection** (`src/cms/collections/Users.ts`): `access.read` = nur mit Session;
   zusätzlich `defaultPopulate: { name: true }`, damit ein Populate selbst dann nur den
   Anzeigenamen enthält, wenn der Zugriff erlaubt ist.
2. **Authorship-Felder** (`src/cms/security/authorship.ts` → `protectedAuthorshipFields()`):
   `createdBy`/`updatedBy` werden via `createCreatedByField`/`createUpdatedByField`
   (Export aus `payload`) mit `access.read: Boolean(user)` **überschrieben**. Kein
   `authorship: false`! Das würde die Stamping-Hooks verlieren.
   - **Warum manuell statt weglassen:** Payloads `sanitize` **injiziert** die Felder
     automatisch, sobald irgendeine Collection Auth hat (`payload/dist/collections/config/sanitize.js`,
     `authorship` default `{createdBy: true, updatedBy: true}`) — bei `users`, `media`
     und `pages` waren sie also ohne eigenes Zutun da. Weglassen reicht nicht, das Feld
     muss mit Access-Override **deklariert** werden (Spread oder als Feld-Eintrag, danach
     backfillt `sanitize` nur noch `relationTo`).
   - `protectedAuthorshipFields()` liegt in **allen** Collections (`users`, `media`,
     `pages`) und **allen** Globals (`navigation`, `not-found`, `site-settings`,
     `translations`) am Ende des `fields`-Arrays. **Neue Collection/Global → aufnehmen**,
     sonst leakt der Author wieder.
   - Keine Migration nötig (kein Schema-/Spalten-Change, reine Access-/Admin-Config).

**Verifikation (ohne Login-Cookie):** `GET /api/pages?depth=2` → `createdBy`/`updatedBy`
fehlen komplett; `GET /api/users` → 403; `GET /api/globals/translations?depth=1` → kein
`createdBy`/`updatedBy`. Am Origin prüfen (`ssh coolify "curl -s http://127.0.0.1:3300/..."`
bzw. lokaler Standalone), weil der Edge-Cache alte API-Antworten nicht kennt — API ist
`no-store`.

## Theming & UI

### Plankopf-Tokens → siehe „Redesign Plankopf"

Palette, Legacy-Mapping, Fokus-Regel, Fonts und Motion stehen konsolidiert im Abschnitt
**„Redesign Plankopf (Phase 1, Stand 18.12.2026)"** weiter unten. Hier bleibt nur das
Theme-System (Klassen, Persistenz, Bootstrap).

### Theme-System

- Light / Dark / System-Theme via CSS Custom Properties (`globals.css`)
- Font-Size-Einstellung (normal/large) via `html.large-font`; `FONT_SIZE_BOOTSTRAP` (`DocumentShell`,
  `<head>` direkt nach `THEME_BOOTSTRAP`) setzt die Klasse vor dem ersten Paint (`localStorage.fontSize === 'large'`)
- Animations-Toggle (on/off/system) via `body.no-animations`
- User-Einstellungen werden in `localStorage` gespeichert
- Theme-Klassen `.dark` / `.light` werden auf `<html>` gesetzt
- **Default = light („Tag“)** (Plankopf-Umbau, Gate 1): `SettingsProvider`
  startet mit `DEFAULT_THEME='light'`; ein Pre-Hydration-`<script>`
  (`THEME_BOOTSTRAP` in `DocumentShell`) setzt die Klasse vor dem
  ersten Paint (kein Flash) und fällt bei fehlendem/ungültigem
  `localStorage.theme` auf `light` zurück. `<html className="light">` ist der
  SSR-Default; `system` löst per `matchMedia` auf.
- **`:root` ist IMMER hell (Tag)** — nur `.dark` (Nachtausgabe) schaltet dunkel;
  `.light` ist ein Alias auf die `:root`-Werte (auch bei dark-preferring OS gilt
  Light als App-Default). Kein `@media (prefers-color-scheme: …)`-Token-Block.
- **Storybook:** Toolbar-Default `light` („Tag“), Alternative `dark` („Nachtausgabe“)
  (`.storybook/preview.tsx`, `decorators.tsx`).
- **Token-Overrides in `.dark`/`.light` NICHT mit `!important`** — sonst
  erben `.dark`-Kinder per Kaskade den falschen Fallback-Wert. Ohne
  `!important` gewinnt die Klassen-Spezifität (0,1,0) korrekt.

### Design Tokens

Die frühere Token-Doku (Rose/Pink, Violet, Amber, Dark-first, Glow-Effekte via `rgba(194,24,91,…)`)
ist mit dem Plankopf-Redesign **entfernt** — die Werte stimmten nicht mehr. Maßgeblich ist
`src/app/globals.css` (`@theme`, `:root, .light`, `.dark`); die Tabelle steht im Abschnitt
„Redesign Plankopf". Neue UI nutzt die Palette-Utilities (`bg-paper`, `bg-sheet`, `text-ink`,
`text-slate`, `border-line`, `text-sea`, `bg-sea-wash`, `text-signal`), keine Glow-/Shadow-Dekoration,
keine Radien, keine Tailwind-Standardfarben (`emerald-*`, `cyan-*`, `rose-*` …).

```tsx
<section className="bg-sheet border border-line">
  <h2 className="text-ink">Titel</h2>
  <p className="text-slate">Sekundärtext</p>
  <a className="text-sea underline">Link</a>
</section>
```

## Redesign Plankopf (Phase 1, Stand 18.12.2026)

Branch `feat/redesign-plankopf` (Draft-PR #152). **Gate 1** (17.12.): Fundament — Tokens, Fonts, Motion, Monogramm,
Schicht-Konstante, Block-Schema, Storybook-Werkbank. **Gate 2** (18.12.): Block-UIs, Routenmodell + Legacy-301,
Navigation, Alt-Design-Reste in bleibenden Komponenten, Storybook-Kompositionen. **Gate 3** setzt Copy und Seiten per
Payload-MCP direkt auf Prod, **Gate 4** räumt die Alt-Blöcke ab (Drop-Migration). Stand 18.12.2026: Gate 1+2 gemergt/deployt (`13ed101`), Gate 3 (Content) auf Prod geschrieben und verifiziert, Gate 4 (Branch `feat/gate4-alt-blocks`) siehe unten.

**Gate-2-Überblick (Details in den Unterabschnitten):**

| Block / Fläche        | Komponente(n)                                                       | Client-Insel                     | Ohne JS                                                   |
| --------------------- | ------------------------------------------------------------------- | -------------------------------- | --------------------------------------------------------- |
| `planHero`            | `PlanHeroBlock`, `ui/RequestLine`                                   | keine (Linie = CSS-Animation)    | vollständig, Linie statisch sichtbar                      |
| `systemMap`           | `SystemMapBlock` + `systemMapLogic`, `layerHashStore`               | `SystemMapTabs` (Tablist, Hash)  | `<noscript><style>`: alle Panels untereinander            |
| `tradeOffs`           | `TradeOffsBlock` + `tradeOffsLogic`                                 | `TradeOffsSwitch` (Radiogruppe)  | `<noscript><style>`: Schalter weg, beide Ebenen gestapelt |
| `topicMatrix`         | `TopicMatrixBlock`                                                  | keine                            | Server-Markup                                             |
| `beyondWork`          | `BeyondWorkBlock`                                                   | keine                            | Server-Markup                                             |
| `timeline.references` | `TimelineBlock` + `timelineLogic`                                   | `TimelineRail` (Alt-Beam bis G4) | Referenzen Server-Markup; Beam fehlt                      |
| Header/Drawer/Footer  | `Header`, `DesktopNav`, `MobileNavPortal`, `Footer`, `navLinkState` | Header/Drawer/Palette            | Desktop-Nav ab `nav-desktop` als Links; Drawer braucht JS |

Muster, die für alle Blöcke gelten: synchrone Prop-Renderer `({ block, locale, copy })`, Copy nur aus Bundles (nie Literale),
Zustand mit Wechsel = gestapelte Grid-Zelle mit `invisible` (CLS 0 beim Umschalten), No-JS-Fallback per `<noscript><style>` und
nicht per `<noscript>`-Markup, Aktiv-Zustand nie nur Farbe, Bedienelemente ≥ 44 px, Fokus `outline-sea` + `offset-3`,
`signal` nur Anfrage-Linie/Aktiv/Fehler.

**Gate-2-Abnahme (18.12.2026, gebautes Storybook + Standalone, Chromium):** alle sechs Blöcke axe 0 Verstöße in Tag und
Nachtausgabe, DE und EN (Blöcke einzeln und in den sechs `Compositions/*`); Umschalt-CLS (Tabs, Schalter, Hash) 0; warmer
Load-CLS 0; kalter Storybook-Rest = Schibsted-`swap`-Emulation (Prod `optional`, Gegenprobe mit blockiertem Schibsted 0);
Storybook-`large-font`-Load-Shifts sind Decorator-Artefakt (Prod-Bootstrap: 0, Standalone gemessen); reduced-motion/Motion aus →
Anfrage-Linie statisch. No-JS im Browser geprüft nur für `systemMap`/`tradeOffs` (Fallback-CSS); die reinen Server-Blöcke sind über
SSR-Markup-Tests abgedeckt, ein Standalone-Lauf mit echten Plankopf-Seiten fehlt bis Gate 3 (lokale DB hat Alt-Content).

### Palette (Quelle: `src/app/globals.css`, Test: `tests/int/theme-tokens.int.spec.ts`)

Light-first: `:root, .light` = **Tag** (Default), `.dark` = **Nachtausgabe**. Radien überall 0.

| Token      | Tag (`:root`) | Nachtausgabe (`.dark`) | Rolle                                                  |
| ---------- | ------------- | ---------------------- | ------------------------------------------------------ |
| `paper`    | `#EEEFEA`     | `#10161A`              | Seitenhintergrund                                      |
| `sheet`    | `#FAFAF7`     | `#182024`              | Karten/Flächen                                         |
| `ink`      | `#121C22`     | `#E7EAE5`              | Text, starke Linien                                    |
| `slate`    | `#3F4C54`     | `#A7B2AE`              | Sekundärtext                                           |
| `sea`      | `#29534C`     | `#8DB8AD`              | Marke, Links, Fokus-Ring                               |
| `sea-wash` | `#DCE5E1`     | `#1C2A2B`              | Tönung für Flächen                                     |
| `signal`   | `#C8261C`     | `#FF6A55`              | Tonnenrot: Anfrage-Linie, Aktiv-Zustand, Fehler        |
| `line`     | `#C5CBC6`     | `#2B353A`              | Haarlinien (Deko, kein Kontrastanspruch)               |
| `line-2`   | `#7F8A85`     | `#5F6C70`              | Nicht-Text-Linien mit ≥ 3:1 (z. B. Eingabefeld-Rahmen) |

- **Legacy-Namen** (`primary`→`sea`, `primary-hover`→`ink`, `primary-muted`→`sea-wash`, `secondary`→`slate`,
  `accent`→`sea`, `background`→`paper`, `surface`→`sheet`, `surface-raised`→`sea-wash`, `header`→`sheet`,
  `foreground`/`text`→`ink`, `muted-foreground`→`slate`, `border`→`line`, `border-strong`→`line-2`,
  `success`/`info`→`sea`, `warning`→`slate`, `error`→`signal`, alle `*-foreground`→`paper`) bleiben und
  zeigen per `var()` auf die Palette. Das Mapping steht in `@theme` (Utilities) **und** in
  `:root, .light, .dark` (löst am eigenen Element auf — Storybook-`.dark`-Wrapper). Aliase
  (`--color-bg-deep` …) zeigen auf Legacy-Namen. `--color-accent-emerald`/`--color-accent-cyan` sind seit Gate 2 Task 9
  entfernt (0 Verwendungen); neuer Code nutzt die Palette-Namen direkt, Legacy-Namen nur noch in Gate-4-Altblöcken.
- **Kein `!important`** in Token-Overrides, **kein** `prefers-color-scheme`-Token-Block. `system` löst per `matchMedia`
  im `SettingsProvider`/`THEME_BOOTSTRAP` auf; ohne gespeicherte Wahl gilt immer Tag — auch bei dunklem OS.
- **Fokus:** global `:focus-visible { outline: 2px solid var(--color-sea); outline-offset: 3px; }`, kein Radius.
  Der Test lässt in `:focus-visible`-Blöcken nur `var(--color-sea)` zu.
- **`signal` (Tonnenrot) sparsam:** nur Anfrage-Linie (Gate 2), Aktiv-Zustand (aktive Schicht/Menüpunkt) und
  Fehler — Fehler immer mit Icon **und** Text, nie nur Farbe. Alles andere in `ink`/`slate`/`sea`.
- Kontraste sind gemessen (ink/slate/sea auf paper/sheet in beiden Modi ≥ 7:1, `signal` ≥ 4,5:1); `line` hat
  bewusst keinen Anspruch, `line-2` ≥ 3:1. Storybook `Foundations/Colors` rechnet die Werte live nach.

### Fonts (`src/components/layout/fonts.ts`, Stacks in `globals.css`)

| Rolle                | Font                       | Variable               | `display`  | Stack-Token      |
| -------------------- | -------------------------- | ---------------------- | ---------- | ---------------- |
| Überschriften, Marke | Schibsted Grotesk          | `--font-schibsted`     | `optional` | `--font-heading` |
| Fließtext            | Atkinson Hyperlegible Next | `--font-atkinson`      | `swap`     | `--font-body`    |
| Daten/Metadaten/Code | Atkinson Hyperlegible Mono | `--font-atkinson-mono` | `swap`     | `--font-mono`    |

- Alle drei variabel (keine Gewichtsliste), self-hosted von `next/font`. Die Stack-Tokens liegen bewusst
  im `body {}`-Scope (gleicher Scope wie die `next/font`-Variablen; in `:root` wären sie „invalid at computed-value time").
- **`font-heading`/`font-body` sind eigene `@utility`-Einträge** in `globals.css`. Tailwind erzeugt `font-<name>` nur für
  `@theme`-Tokens, die Rollen liegen aber im `body`-Scope — bis 18.12.2026 war `.font-heading` deshalb ein stiller No-op
  (CTAs, Band-Lead, Nav-/Index-Labels liefen in Atkinson, nur `h1`–`h6` über die Base-Regel in Schibsted). Test:
  `fonts.int.spec.ts` kompiliert `globals.css` mit `@tailwindcss/node` und verlangt die drei Utilities.
- Fallback-Faces in `globals.css`: `Atkinson Hyperlegible Next Fallback` (Arial, `size-adjust: 100%`, Messung im Kommentar) und
  `Atkinson Mono Fallback` (Courier New, `size-adjust: 105.32%`); Schibsted bekommt seinen Fallback von `next/font`.
  Dieselben Namen nutzt `scripts/generate-404-critical-css.ts` (404-Chrome). Legacy-Aliase `--font-averia`/`--font-geist-mono` zeigen auf die neuen Stacks.
- **`size-adjust` des Text-Fallbacks ist ein Trade-off bis Gate 4** (gemessen 18.12.2026, kalt + gedrosselt, Schibsted blockiert):

  | Wert           | Alt-Hero live (`/de`,`/en` × 375/768/1280, Standalone)     | Plankopf-Fixture (6 Kompositionen × DE/EN × 375–1920, Storybook) |
  | -------------- | ---------------------------------------------------------- | ---------------------------------------------------------------- |
  | 98,75–99,375 % | `/en` 375: non-caret CLS **0,00779** (Hero-Lead bricht um) | 98,75 %: 0 in 48/48; 99,375 %: Architecture EN wie unten         |
  | 99,4375 %      | 0                                                          | Architecture EN 768/1280/1920: 0,0174/0,0063/0,0028              |
  | 99,5 / 100 %   | 0                                                          | dieselben 3 Zellen > 0, Rest 0                                   |

  Die Fenster überschneiden sich nicht. Gewählt: **100 %** (Live-Startseite bei 0, Gate-1-Mitte). Mit Gate 4 fällt der Alt-Hero weg →
  mit echter Gate-3-Copy neu messen, 98,75 % ist der Kandidat. Eine Umbruchzählung (Fallback vs. Webfont) ersetzt keine CLS-Messung:
  98,75 % sah dort „besser“ aus (14 statt 43 Abweichungen), brach aber den Alt-Hero.

- **Body 18 px** (`body { font-size: 1.125rem; line-height: 1.6 }` bei 16-px-Root); `html.large-font` setzt den Root auf 18 px → Body ≈ 20,25 px.
- **Warum `display: 'optional'` für Schibsted:** Zero-CLS. Mit `swap` brach das Hero-`h1` nach dem Font-Wechsel um
  (gemessen non-caret CLS 0.011 `/de` 1280, 0.044 `/en` 375). Mit `optional` + Fallback-Faces: 0.0000 (kalter Cache, gedrosselt,
  3 Läufe je Zelle). Preis: ein langsamer Erstbesuch sieht Überschriften im Fallback (Arial-nah), erst der nächste Load im Webfont.
- Test: `tests/int/fonts.int.spec.ts` (Familien, Variablen, `display`, Fallback-Faces, keine Alt-Fonts außerhalb `src/public`).

### Motion-Regel

- **Dekorative Animationen sind entfernt** (Gate 1, Task 3): Reveal, Spotlight, Decode-Keyframes, Scroll-Progress,
  Puls/Glint/Flow. Seit der Aufräum-Runde 18.12.2026 sind auch die toten Module **gelöscht**: `ScrollProgressBar`, `Decode`,
  `MotionWrappers` (`RevealGrid`/`SpotlightGrid`), `useScrollReveal`, `useBentoSpotlight` (samt Stories); `[data-reveal]`,
  `[data-decode]`, `[data-scroll-progress]`, `--mouse-x/--mouse-y` gibt es nirgends mehr. Neue Motion-Hooks nie wieder darauf aufbauen.
- **Guardrail unverändert:** `MOTION_BOOTSTRAP` setzt `html.motion-assets` bzw. `no-animations`; `motionEnabled()`
  (`src/lib/motion.ts`, client-sicher, ohne Imports) ist die einzige Motion-Entscheidung; `body.no-animations` und
  `prefers-reduced-motion` schalten Transitions/Animationen hart ab.
- **Einzige erlaubte Zeichen-Animation ab Gate 2:** die Anfrage-Linie, einmalig, `stroke-dashoffset`, Dauer
  `--motion-draw: 900ms` (`:root`). Sonst keine dekorative Motion.
- **Bleibt bis zu einer eigenen Aufräum-Runde** (bewusst nicht entfernt): `TimelineRail`-Beam (JS-Scroll, `scaleY(var(--rail-progress))`),
  Theme-Transition (`body` 0.3 s), `TypingHeading` (Hero-Tippen, statischer Caret).

### Monogramm

Eine Geometrie, alle Flächen: `src/components/brand/markGeometry.ts` (Details im Abschnitt „Brand"). Flach in
**Ink** (M, Code) und **Sea** (O, Reticle A), Falte in `slate`; keine Verläufe mehr (Gradient-Stops identisch).
`--mark-*` in `globals.css` sind literale Hex-Werte (`:root, .light` Tag, `.dark` Nachtausgabe), der Test prüft
strikte Parität TS ↔ CSS. Statische Icons (`icon.svg`, `favicon.ico`, `apple-icon.png`, `icon-192/512(-maskable).png`,
`logo-lockup.svg`) liegen auf einer **`#10161A`-Platte** (helle Nachtausgabe-Tinte, sonst verschwindet sie im hellen Tab);
Regeneration: `npm run generate:icons`.

### Neue Blöcke (Schema Gate 1, UI Gate 2)

| Slug                  | Zweck                                                                  | Felder (Kern)                                                                                         |
| --------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `planHero`            | Plankopf-Startblock mit Anfrage-Linie und Schicht-Index                | `roleLine`, `heading`, `subline`, CTAs, `availability`, `planHeader`, `bandText`, `portrait` (+`alt`) |
| `systemMap`           | vier Schichten mit Belegen von dieser Site                             | `layers` (`layer` ∈ Schicht-Konstante, `evidence`)                                                    |
| `tradeOffs`           | Abwägungen Code/Team mit Position und „was mich umstimmt"              | `pairs`                                                                                               |
| `beyondWork`          | Ablauf Trigger → Bedingung → Aktion (+ Fallback), Prinzipien           | `flow`, `principles`                                                                                  |
| `topicMatrix`         | Gesprächs-/Nicht-Themen                                                | `offered`, `notOffered`                                                                               |
| `timeline.references` | Referenzen je Timeline-Block (Name, Zeitraum, Beschreibung, Schichten) | `referencesHeading`, `references[]` (`maxRows: 8`)                                                    |

- **Dispatcher:** `BlockRenderer` (`src/components/blocks.tsx`) und `PreviewBlocks.tsx` rendern alle fünf Plankopf-Blöcke
  (seit Task 5 gibt keiner mehr `null` zurück; `preview-dispatch.int.spec.ts` prüft, dass jeder Block der Startseite
  sichtbar rendert). `assertNever` und `block-dispatcher-parity` bleiben aktiv. Neuer Blocktyp = beide Dispatcher.
- **`planHero` rendert (Gate 2, Task 2):** `src/components/blocks/PlanHeroBlock.tsx` (Props `block`, `locale`, `copy`).
  Oberhalb der Falz (`data-plan-hero="above-fold"`) hängt NICHT vom Porträt ab (Test vergleicht das Markup); rechts
  steht die **Schnitt-Zeichnung** (`data-plan-hero="cut"`, `aria-hidden`, keine Links/Tab-Stopps). Der Schicht-Index
  (`<nav>`, Links `/{locale}/architecture#layer-<key>`) existiert **genau einmal, im Band**: ohne Porträt Text 1–7 +
  Index 9–12, mit Porträt (4:5, `next/image`, Fokus aus `focalX/Y`, sonst `50% 35%`) Bild 1–5, Text+Index gestapelt
  7–12. `requestLineLabel` erreicht Hilfstechnik einmal als `aria-label` der Index-Liste.
  Anfrage-Linie: `src/components/ui/RequestLine.tsx` (`<line y2="100%" pathLength="1">`, kein JS-Messen; in
  Chromium und Firefox geprüft); die
  Animation steht nur in `globals.css` unter `@media (prefers-reduced-motion: no-preference)` +
  `html.motion-assets:not(.no-animations) body:not(.no-animations)`. CTAs in `font-heading`: Schibsted ist `optional`
  (kein Swap). Achtung: bis 18.12.2026 wirkte `font-heading` nicht (siehe Fonts) — der damals gemessene Rest
  0.00002–0.00006 war ein Atkinson-Swap. Storybook lädt die Fonts per Google-CSS mit `swap` und ohne metrischen
  Schibsted-Fallback — kalte Story-Messungen zeigen dort Swap-Reste, warm 0; maßgeblich ist der Standalone-Build.
- **`systemMap` rendert (Gate 2, Task 3):** `SystemMapBlock.tsx` (Prop-Renderer) + Client-Insel `SystemMapTabs.tsx`,
  Logik in `systemMapLogic.ts` (`nextLayerIndex`, `toLayerViews` nach `LAYER_ORDER`, `isRepeatedSystemMap`), Hash-Store
  `layerHashStore.ts`. Der URL-Hash `#layer-<key>` ist die **einzige** Quelle der aktiven Schicht: Klick/Tastatur schreiben
  ihn per `replaceState` (kein History-Eintrag, kein Scroll); der Store hört auf `hashchange`, `popstate` **und** die
  Navigation API `currententrychange` — `next/link` auf einen anderen Hash derselben Seite ruft nur `pushState` (kein
  `hashchange`), ohne diesen Listener blieb im Standalone-Test die alte Schicht stehen. Panels liegen gestapelt in einer
  Grid-Zelle (inaktiv `invisible`, kein `inert`) → Wechsel ohne CLS. Panel-IDs `layer-<key>` sind Deep-Link-Ziele, deshalb
  rendert pro Seite nur die **erste** Systemkarte (`isRepeatedSystemMap` in `[[...slug]]/page.tsx`, `PreviewLive`,
  `PageComposition`). Ohne JS zeigt ein `<noscript><style>` alle Panels untereinander. **Restrisiko:** Lädt JS, scheitert
  aber die Hydration, greift der `<noscript>`-Fallback nicht und nur die erste Schicht bleibt sichtbar (Tabs ohne Funktion).
- **`tradeOffs` rendert (Gate 2, Task 4):** `TradeOffsBlock.tsx` (Prop-Renderer) + Client-Insel `TradeOffsSwitch.tsx`, Logik
  in `tradeOffsLogic.ts` (`TRADE_OFF_LEVELS = ['code','team']`, `nextLevelIndex`, `toTradeOffPairViews`). Wortpaar als `h3`
  (`poleA`, `aria-hidden`-Maßlinie aus CSS-Haarlinie + zwei Endstrichen in `line-2`, `sr-only` „ — “, `poleB`); passt es
  nicht in eine Zeile, bricht der zweite Pol um (Flex-Wrap) statt Wörter zu zerhacken. **EIN** Schalter je Block schaltet
  alle Paare. **Muster = WAI-ARIA Radiogruppe, nicht Tablist:** der Schalter ist eine Einstellung, die viele Stellen
  zugleich umschaltet, ohne eigenes Panel je Option (Tablist verlangt Tab ↔ Panel 1:1). Roving `tabindex`, Pfeile/Home/End
  bewegen Fokus **und** Auswahl. Aktiv = `aria-checked` + 2-px-**Tinte**-Linie (gleiches Gewicht in beiden Zuständen) — **nie `signal`** (kein aktiver
  Menüpunkt). Zustand lebt nur im Client (`useState`, SSR = „Im Code“), keine URL. Beide Ebenen eines Paars gestapelt in
  einer Grid-Zelle (inaktiv `invisible`) → Wechsel ohne CLS (gemessen 0 Shifts). Jede Ebene trägt ihren Namen (mono,
  `sea`), damit der No-JS-Stapel lesbar bleibt; `<noscript><style>` (`TRADE_OFFS_NOSCRIPT_CSS`) blendet den Schalter aus.
- **`topicMatrix` rendert (Gate 2, Task 4):** `TopicMatrixBlock.tsx`, reiner Server-Renderer ohne Client-JS. Zwei `ul`
  unter je einem `h3` (`aria-labelledby`), ab `lg` Spalten 1–6 / 8–12, mobil gestapelt; leere Spalte entfällt, beide leer →
  kein Block. „Nicht im Angebot“ nie nur über Farbe: eigene Überschrift, durchgestrichenes Planwerk-Kästchen je Eintrag
  (`aria-hidden`, `slate`), gestrichelte Linien. CTA (`topicMatrixCta`) nur bei Label **und** `safeHrefOrNull`-Link, als
  sekundärer `sea`-Unterstrich-Link (44 px).
- **`beyondWork` rendert (Gate 2, Task 5):** `BeyondWorkBlock.tsx`, reiner Server-Renderer ohne Client-JS. Ablaufschema als
  `<ol aria-label={flowLabel}>` mit genau vier `<li>` in fester Reihenfolge (`BEYOND_WORK_STEPS` = trigger → condition →
  action → fallback; `toBeyondWorkFlow` gibt `null`, sobald ein Schritt leer ist — dann kein Schema statt eines lückenhaften).
  Kästen `border-line-2` auf `bg-sheet`, Label `font-mono`/`slate`, Inhalt `font-heading`/`ink`, beides HTML. Ab `lg` drei
  Kästen nebeneinander, Rückfall unter „Aktion“ (`lg:col-start-3`); mobil untereinander. Verbindungen (`Connector`,
  `aria-hidden`) sitzen absolut im Grid-Gap (Länge = Gap in rem, wächst mit `large-font`): Fluss mobil ↓ / ab `lg` →,
  Rückfall immer ↓ und **gestrichelt** (Kasten ebenfalls) — Linienart statt Farbe. **Genau ein** Passkreuz (`sea`) an der
  Ecke des ersten Kastens. Kein `signal`, keine Animation. Prinzipien (max 4, `slice`) als `ul` mit `border-t border-line`,
  ab `lg` eine Zeile (`grid-flow-col auto-cols-fr`), dann optionale Schlusszeile. Kein Schema und keine Prinzipien → kein Block.
- **`timeline.references` rendert (Gate 2, Task 6):** `TimelineBlock.tsx` (Props `block`, `locale`, `copy`, `referencesAnchor`),
  Logik in `timelineLogic.ts` (`toReferenceViews`, `hasReferences`, `referencesAnchorIndex`, `layerMarkerHref`,
  `REFERENCES_ANCHOR_ID`). Unter der Maßkette ein `<section data-timeline="references">` mit `referencesHeading` (Fallback
  `copy.referencesLabel`) und je Referenz einem Einzeiler: Name (`font-heading`), Zeitraum (`font-mono`), optional Satz und
  Schicht-Marker (`next/link` auf `/{locale}/architecture#layer-<key>`, Text aus `copy.layerNames`, `min-h-11`,
  `LAYER_ORDER`-sortiert, Liste per `aria-labelledby` an `layerMarkerLabel`). **NDA-Fallback:** leere Beschreibung/Schichten
  erzeugen kein Element; Zeilen ohne Namen fallen weg. **`TimelineCopy.layerNames`** (über `loadTimelineCopy` →
  `loadLayerNames`, wie PlanHero/SystemMap) — keine zweite Layer-Liste.
  **`#references` (Ziel des 301 von `/case-studies`) gibt es pro Seite genau einmal:** die Layout-Schleifen
  (`[[...slug]]/page.tsx`, `PreviewLive` — dort nach dem Filtern nicht renderbarer Blöcke —, `PageComposition`) rechnen
  `referencesAnchorIndex(layout)` (erster Timeline-Block mit mindestens einer renderbaren Referenz) und reichen
  `referencesAnchor={index === referencesIndex}` durch `BlockRenderer`/`PreviewBlockRenderer`. Neue Layout-Schleife →
  dasselbe Muster, sonst fehlt der Anker oder er doppelt sich (`timeline-references.int.spec.tsx` prüft die drei Schleifen).
  Anker-Abstand: `html { scroll-padding-top: 6rem }` (globals.css) **addiert sich** zu `scroll-margin-top` — ein
  zusätzliches `scroll-mt-24` ergab gemessen 192 px statt 96 px. Deshalb nur `lg:scroll-mt-4` (Header `h-16` = 64 px →
  96 px Abstand; ab `lg` `lg:h-[88px]` → 112 px). **Ändert sich die Header-Höhe, den Anker-Abstand mitziehen.** (`SystemMapTabs`
  nutzt seit Task 10 dasselbe `lg:scroll-mt-4`; `ProjectShowcaseBlock` seit Gate 4 ebenfalls.) Timeline/Rail sind auf Plankopf-Tokens umgestellt (quadratische Planmarker, `bg-sheet`-Flächen,
  Rail `line-2`, Beam flach `sea` und jetzt auch ab `md` auf der Rail-Achse); der JS-Beam bleibt bis Gate 4.
- **Storybook-`large-font` ist kein Komponenten-CLS:** der Decorator setzt `html.large-font` per `useEffect` nach dem
  ersten Paint → kalte Load-Shifts bis ~0.19 auch bei Blöcken ohne Client-JS (TopicMatrix), warm schwankend. In Prod setzt
  der Bootstrap die Klasse vor dem Paint. Umschalt-CLS immer getrennt vom Load messen.
- **Schicht-Konstante `src/lib/layers.ts`:** `LAYER_KEYS = ['edge','app','core','data']`, `LayerKey`, `isLayerKey`,
  `LAYER_ORDER`, `LAYER_SELECT_OPTIONS` (Admin-Labels, keine Public-Copy). Client-sicher, **ohne Imports**. `systemMap.layers`,
  `timeline.references[].layers` und (Phase 2) die `decisions`-Collection importieren dieselbe Konstante — nie eine zweite Liste anlegen.
- **Copy-Keys-Muster:** alle Labels der Blöcke sind `COPY_KEYS`-Einträge in `src/lib/translations.ts`
  (`layers.<key>.name`, `blocks.planHero.*`, `blocks.systemMap.*`, `blocks.tradeOffs.*`, `blocks.beyondWork.*`,
  `blocks.topicMatrix.*`, `blocks.timeline.referencesLabel`/`layerMarkerLabel`), geladen über die Bundles in
  `src/lib/translationBundles.server.ts` (`loadPlanHeroCopy` …, `LayerNames`). **Kein SQL-Seed** (Seed-Migrationen sind abgeschafft):
  die Registry-Werte (EN) sind der Fallback; die echten DE/EN-Zeilen setzt Gate 3 per Payload-MCP (`translations.copy`, vollständiges
  Array lesen → ergänzen → zurückschreiben). **DE fällt bis dahin auf die EN-Registry zurück.**
- **Migration `20261217_232651_add_plankopf_blocks`:** rein additiv (28 Tabellen, 4 neue Enums `…_layer`/`…_layers`,
  2× `references_heading`), **kein Enum-Churn** bestehender `*_icon_name`, Drift-Check danach „No schema changes detected".
  up/down/up auf der Test-DB bewiesen (`down()` verwirft die neuen Daten). Läuft auf Prod mit dem Merge (siehe nächster Punkt).
- **Merge/Deploy (Freigabe der Userin 18.12.2026):** Gate 3 schreibt Copy und Seiten per Payload-MCP **auf Prod** — dafür müssen
  Schema (Migration `20261217_232651_add_plankopf_blocks`) und Renderer dort live sein. Deshalb wird Draft-PR #152 nach der
  Gate-2-Abnahme zum Merge bereitgemacht; Merge und Deploy sind für dieses Projekt freigegeben. `main` deployt per Webhook (Merge =
  Deploy). Folgen des Deploys vor Gate 3/4, die bewusst in Kauf genommen werden: Bestandsseiten zeigen weiter die Alt-Blöcke (jetzt auf
  hellem Plankopf-Grund), DE-Labels der neuen Blöcke fallen bis Gate 3 auf die EN-Registry zurück, die Legacy-301 greifen sofort
  (Gate-4-Prüfliste im Routenmodell gilt dann **direkt nach dem Deploy**: Fragment im Browser, Purge der sechs Alt-URLs, Markdown-301
  am Edge). Nach dem Deploy die üblichen Checks: `docker history` presence-only, `[cf-purge]`-Bootlog, `/de`/`/en`/`/api/health`.
  **Weiterhin nur nach ausdrücklicher Bestätigung:** die Drop-Migration der Alt-Blöcke (Gate 4) — sie vernichtet Daten.
- **Alt-Blöcke entfernt (Gate 4, 18.12.2026):** ArchitectureDiagram, BentoGrid, Skillset, TechRadar, FeatureGrid, Status, Testimonial, CaseStudy sind samt
  Config, Renderer, Stories, Tests, Copy-Keys und Block-Typen gelöscht; Migration `20261218_203746_gate4_drop_alt_blocks` droppt ihre Tabellen/Enums
  (`IF EXISTS`, **destruktiv**, Freigabe der Userin; `down()` stellt nur leere Struktur wieder her, Daten: `backup/2026-12-17/`). Bewiesen auf der Test-DB
  (up → down → up, danach Drift-Check ohne neue Datei). **`hero` bleibt** — Seitenkopf auf `privacy`/`imprint`/`projects`; die `GATE4_ALLOWLIST`
  enthält nur noch `HeroBlock.tsx`. `translations.settings.dark` bleibt CMS-seitig gepflegt („Nachtausgabe“, Gate 3).
- **Raster = Hülle = 80rem (Gate 4):** Seitenhüllen (`[[...slug]]/page.tsx`, `PreviewLive`, `PageComposition`, `ProjectShowcaseBlock`, `HeroBlock`,
  `ImageTextBlock`, `ProjectDetail`, Skeletons/`loading.tsx`) nutzen `max-w-[80rem]`; Header/Footer/`StaticNotFoundChrome` `max-w-[84rem]` (80rem Inhalt + Padding),
  linke Kanten fluchten. Prosa-Seiten `/docs`, `/mcp` bleiben `max-w-6xl` (Lesebreite).

### Gate 3 (erledigt 18.12.2026, per `payload-prod`-MCP)

Seiten `architecture` (id 17), `principles` (id 18) angelegt; `career` (Timeline + `references`, Testimonial entfernt), `contact` (topicMatrix + techSection),
`home` (planHero + systemMap + tradeOffs + beyondWork + topicMatrix), `navigation`, `translations` (DE+EN komplett, Alt-Copy entfernt), `site-settings`
(`identity`-Adresse geleert = OpSec). Alt-Seiten `case-studies`/`tech-radar`/`leadership` gelöscht (Backup `backup/2026-12-17/pages/`). Einmaliger Edge-Purge lief;
Legacy-301 verifiziert (inkl. `#references` im Browser). **MCP-Fallen (gemessen):** `updateGlobal` mit `select` → TypeError „reading 'title'“ (ohne `select`);
`translations`-Write braucht je Locale die Pflichtgruppen (`common` + `copy` genügten, Rest blieb erhalten); `copy` ist ein Array **pro Locale**, kein `{de,en}`-Objekt;
`findDocuments` adressiert die Collection über `slug`. Rollenname seit 18.12.2026 **überall „Senior FullStack Engineer“** (Lockup-Subline `SENIOR FULLSTACK ENGINEER`, `chrome.brandClaim`/`roleBadge`,
`seo.*`, `ogCard`, `llms.txt`, JSON-LD; Rollenzeile `Senior FullStack Engineer · Teammanagerin`/`· Team Manager`; Registry-Seeds in `COPY_KEYS` gleich;
DE+EN-`translations` per MCP umgestellt). Bewusst offen: Ortsnamen in `backup/2026-12-17/` und der Seed-Migration `20261108_150000` (append-only).

### Seiten-Inhalte ohne Duplicate Content (18.12.2026)

Die Startseite ist **Teaser**, jede Unterseite bringt eigenen, tieferen Inhalt — nie denselben Block zweimal:

| Seite          | Blöcke (Prod, DE+EN)                                                                                                                   |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `home`         | `planHero`, `systemMap` (1 Beleg je Schicht), `tradeOffs` (**1** Paar), `beyondWork`, `callToAction` → `/contact` (kein `topicMatrix`) |
| `architecture` | `systemMap` (längere Summaries, **3** Belege je Schicht), `techSection` „Wie die Karte zu lesen ist“, `callToAction` → `/principles`   |
| `principles`   | `tradeOffs` (**5** Paare), `techSection` „Wie ich ein Team führe“, `callToAction` → `/contact`                                         |
| `contact`      | `topicMatrix` (ausgeschrieben), `techSection` „Was eine gute erste Nachricht enthält“, `techSection` Kanäle                            |
| `career`       | `timeline` mit `references`                                                                                                            |

Regel: neuer Inhalt auf einer Unterseite darf Home-Texte nicht wortgleich wiederholen; Home verweist, die Unterseite vertieft.
Belege der Systemkarte nur aus prüfbaren Site-Fakten (nichts behaupten, was nicht verifiziert ist — z. B. keine Aussagen zu DB-Rechten auf Prod).
Die drei neu geschriebenen Abwägungen (Eigenbau/Zukauf, Flexibel/Eindeutig, Aktuell/Reproduzierbar, Messen/Vermuten, Automatisch/Geprüft — drei davon neu) und der
Team-Text sind aus den Projektregeln abgeleitet: **von der Userin gegenzulesen**.

### Gate-3-Runbook (Historie — am 18.12.2026 ausgeführt, siehe „Gate 3 (erledigt)“)

Mit dem Deploy greifen die Legacy-301 sofort, `architecture`/`principles` existieren auf Prod aber noch nicht —
`/leadership` → `/principles` und `/tech-radar` → `/architecture` enden bis zum Write in **404** (nie gecacht: `no-store`).
Das Fenster klein halten:

1. **Sofort** per `payload-prod`-MCP die Seiten `architecture` und `principles` anlegen — **beide Locales**, `_status: 'published'`,
   `draft: false`; danach je Locale re-read (`_status` gilt pro Locale).
2. `career`: `timeline.references` (+ `referencesHeading`) setzen (vollständigen Datensatz lesen → ändern → komplett zurückschreiben).
3. `navigation`: `headerLinks`/`footerLinks` auf das neue Modell (ganzes Array schreiben, Zeilenzahl per Re-Read prüfen).
4. **`home`: `hero` im selben Write durch `planHero` ersetzen — nie beide im Layout** (beide tragen eine H1 → zwei H1).
5. **Einmaliger Purge** (ein Request, Content-Zone): die sechs Alt-URLs (`/de|/en` × `case-studies`, `leadership`, `tech-radar`)
   plus `/de`, `/en`, auf beiden Content-Hosts.
6. Messen: `curl -sI https://mostheimer.de/de/leadership` → `301` + `Location: …/de/principles`; Ziel → `200`; dazu `cf-cache-status`
   (erst `MISS`, dann `HIT`). Locale-los (`/leadership`) → `301` mit `cache-control: private, no-store`. Danach `#references` im Browser.

### Routenmodell Plankopf (Gate 2, Task 7)

Seiten: `home`, `architecture` (Systemkarte), `principles` (Arbeitsweise), `career` (Werdegang, `#references`), `projects`,
`contact`, Recht `impressum`/`privacy`. `/about` bleibt der `beforeFiles`-Rewrite auf `/:locale/career` (200, kein Redirect,
nie in der Sitemap).

- **`LEGACY_REDIRECTS`** (`src/lib/legacyRedirects.ts`, client-sicher, **ohne Imports**, die **einzige** Tabelle):
  `case-studies → career#references`, `leadership → principles`, `tech-radar → architecture`. `resolveLegacyRedirect(path,
fallbackLocale?)` behält das Locale-Präfix, ignoriert Trailing-Slashes, hängt Query **vor** das Fragment
  (`/de/case-studies?a=1` → `/de/career?a=1#references`) und matcht nur den exakten Ein-Segment-Slug. Ein Ziel darf nie
  wieder ein Key sein (Test). Neuer Alt-Slug = Eintrag hier, sonst nichts.
- **Proxy-Reihenfolge (`src/proxy.ts`):** (1) Skip `/admin|/api|/_next|/og|/storybook`, (2) **Legacy-301** — vor
  Locale-Redirect, Dotted-Path-404, Markdown-Rewrite und Slug-Check; locale-lose Pfade (`/case-studies`) gehen mit der
  Accept-Language-Entscheidung **direkt** auf `/de/career#references` (eine Stufe, kein Umweg über `/de/case-studies`);
  dieser locale-lose 301 trägt `Cache-Control: private, no-store` + `Vary: Accept-Language` (Cloudflare ignoriert `Vary` —
  ein gecachter 301 würde die Sprache des ersten Besuchers einfrieren), locale-präfigierte 301 bleiben ohne Zusatz cachebar,
  (3) Locale-Redirect 307, (4) lokalisierte Behandlung (Markdown-Rewrite, `imprint` 308, Projekt-/Slug-Snapshot). **301,
  nicht 307/308.** Der Slug-Cache wird für Alt-Slugs nie gefragt — sonst gäbe es 404 (Seite gelöscht) oder 200 (Seite noch da).
  Trailing-Slash: Next selbst (und am Edge Cloudflare) antwortet `/de/leadership/` vorher mit 308 → `/de/leadership` → 301
  (Standalone gemessen); die Slash-Toleranz im Resolver ist nur Absicherung.
- **Markdown-Route** (`/api/agent/markdown/…`) antwortet für Alt-Pfade **selbst** mit demselben 301 (`Location` = öffentliche
  Seiten-URL, `Vary: Accept`): die Cloudflare-URL-Rewrite-Rule schreibt Markdown-Requests am Edge direkt auf die API-Route um,
  der Proxy (Skip `/api`) sieht sie dort nie.
- **Sitemap, Route-/Purge-Registry (`registerPageSlugs`, `edgePurgePathsForTag`, `cms:pages:<alt>` → `[]`), `llms.txt`:**
  Alt-Slugs erscheinen nirgends als eigene URL, auch solange die CMS-Seite noch existiert (Gate 3/4 räumt sie auf). Der
  `llms.txt`-Seitenindex ist fest (`LLMS_PAGE_SLUGS`); neue Seiten kommen in Sitemap/Registry automatisch aus dem CMS-Read.
  Tests: `tests/int/legacy-redirects.int.spec.ts` (Tabelle, Auflösung, echte `NextRequest`s gegen `proxy()` mit gemocktem
  Slug-Cache) und `tests/int/route-index.int.spec.ts` (Sitemap, `llms.txt`, Registry, Markdown-301).
- **JSON-LD:** `career` → `ProfilePage`, `architecture`/`principles`/`contact` → schlanke `WebPage` (Default-Zweig).
  `buildCaseStudiesJsonLd` (`WebPage` + `ItemList` für `case-studies`) ist entfernt — die Route rendert nie mehr.
- **`StaticNotFoundChrome`** verlinkt das neue Modell (Labels dort sind die dokumentierte Literal-Ausnahme; an die
  Haupt-Navigation angleichen, wenn die sich ändert).
- **Nach dem Merge/Deploy prüfen** (Legacy-301 sind dann live; spätestens Gate 4): (a) das Fragment `#references` im **Browser** (Location mit Fragment, Scroll-Ziel), nicht nur per
  curl; (b) Edge-Verhalten der 301: die Content-Response-Rule cacht `lt 400`, also auch 301 auf `/de|/en/…` (1 d) — gewollt,
  aber nach dem Deploy messen; (c) **einmaliger Purge** der sechs Alt-URLs (`/de|/en` × `case-studies`, `leadership`,
  `tech-radar`) direkt nach dem Deploy: der Deploy-Purge leitet seine Liste aus der Sitemap ab und kennt sie nicht mehr, alte
  200-Objekte blieben sonst bis zu 1 d (plus SWR) am Edge; (d) Markdown-Request auf einen Alt-Pfad durch den Edge (301).

### Alt-Design-Reste: Guard + Gate-4-Allowlist (Gate 2 Task 9)

- `tests/int/legacy-design-residue.int.spec.ts` scannt `src/**/*.{ts,tsx,css}` (ohne `*.stories.tsx`, `*.generated.ts`,
  `payload-types.ts`, `src/migrations/`, `src/public/`) auf `emerald|cyan|rounded|shadow-|backdrop-blur|animate-pulse|rgba(`.
  Treffer außerhalb von `GATE4_ALLOWLIST` = rot. Seit Gate 4 enthält die Allowlist nur noch `HeroBlock.tsx` (Hero bleibt als Seitenkopf).
  Der Test prüft auch, dass jeder Allowlist-Eintrag existiert **und** noch Treffer hat — nach dem Umbau den Eintrag entfernen.
- `Chip`-Variante `cyan` heißt `accent` (`border-sea text-sea`).
- Bedienelemente-Rahmen: `border-line-2` (≥ 3:1), nie `border-line` (Deko, ~1,4:1). Primäraktion = flache `bg-ink text-paper`,
  Sekundär = `border-line-2` auf `bg-sheet`, Fokus `outline-sea` außen (`outline-offset-3`). Skeletons statisch (`bg-sea-wash`/
  `border-line`), kein `animate-pulse`.
- Utilities `dot-grid`/`grid-matrix` und `ctaMotionClass`/Arrow-Glide nutzt nur noch `HeroBlock` (`dot-grid-dense` entfernt).
- **OpSec Copy-Fallbacks:** `COPY_KEYS` dürfen keine konkreten Orte nennen (nur „vor den Toren Hamburgs“ / „Outside Hamburg“);
  Test `tests/int/copy-opsec.int.spec.ts`. Die Seed-Migration `20261108_150000_seed_ui_copy_translations` enthält noch
  Ortsnamen in `chrome.drawerStatus`/`chrome.locationBadge` (Migration bleibt unverändert, append-only) — die CMS-Zeilen
  korrigiert Gate 3 per Payload-MCP.

### Phase-2-Vorbereitung

`decisions` (Entscheidungs-Collection) importiert `LAYER_KEYS`/`LAYER_SELECT_OPTIONS` aus `src/lib/layers.ts`. Kein Code dafür in Gate 1/2.

## Deployment (Coolify)

- Deployment via **Docker Compose** auf Coolify (`docker-compose.yml` im Repo-Root; **nicht Vercel**)
- Service: nur `app` (Next.js Standalone-Build) – eigener Postgres-Service entfernt; DB ist die **zentrale geteilte `coolify-postgres`-Instanz** (Coolify-Host, SOP 31.10.2026): externes `coolify-postgres-net` im Compose deklariert, Verbindung via Hostname `coolify-postgres:5432` aus `DATABASE_URL` (Coolify-App-Env, NICHT im Compose)
- Published Host-Port: `${APP_PORT:-3300}:3000` – `APP_PORT=3300` in Coolify setzen (Port-Konflikte mit anderen Stacks vermeiden)
- **Hauptdomain = `https://mostheimer.de` (seit 05.11.2026).** `docker_compose_domains` der App enthält **ausschließlich** `{"app":{"name":"app","domain":"https://mostheimer.de","redirect":"both"}}`; der Coolify-Proxy (Traefik) routet über den **published Host-Port**, nicht über das Compose-Network. Die Alt-Domains (`mosthi.de`, `www.mosthi.de`, `www.mostheimer.de`) liefern **301 auf `https://mostheimer.de` (Pfad + Query erhalten)** — siehe Abschnitt „Domain-Konsolidierung" unten. `NEXT_PUBLIC_SERVER_URL`/`SERVICE_URL_APP`/`SERVICE_FQDN_APP` zeigen auf `https://mostheimer.de` / `mostheimer.de`.
- **KEIN weiteres `networks:`-Deklarat** ergänzen: einziger externer Netz-Eintrag ist `coolify-postgres-net` (external); alles andere bleibt implizites Projekt-Default-Netz (pro Coolify-Projekt isoliert; DNS-Aliase wie `postgres` kollidieren sonst mit fremden Stacks)
- Env setzen (siehe `.env.example`): `DATABASE_URL` (Coolify-App-Env, zeigt auf coolify-postgres), `PAYLOAD_SECRET`, `APP_PORT`
- Healthcheck: Docker `HEALTHCHECK` im Image trifft `/api/health` (force-dynamic, `{status:'ok'}`)
- Media-Uploads (Payload `media`) landen in `/app/public/media` und persistieren im Named Volume `media-data` (überleben Re-Deploys)
- Compose-Header im Repo dokumentiert den genauen Coolify-Setup-Ablauf (Resource anlegen, Compose-File angeben, Env, Domain, No-Networks-Regel)
- **Fertig (Stand 31.10.2026):** zentrale `coolify-postgres` live (`DATABASE_URL` Coolify-App-Env); Migration `20261031_224616` per `prodMigrations` auf dem postgres-Adapter (Migrate-on-Connect beim ersten Request) angelaufen; Content nativ (bento/status/tech, hero CTA2, NotFound) aus dem Vercel-DB-Dump importiert; Image 363 MB; `/sitemap.xml` `force-dynamic` (Build-Container erreicht die DB nicht)
- **Build-ARG-Secret-Leak-Schutz (01.11.2026):** Coolify injiziert ALLE App-Envs als Build-ARGs (unabhängig von Compose-Refs) → Secrets lesenbar via `docker history`. Secret-Envs (`PAYLOAD_SECRET`, `DATABASE_URL`) in Coolify mit `is_buildtime: false` (REST `PATCH /applications/{uuid}/envs`) gesetzt; Compose-`${...}`-Referenzen darauf entfernt (Compose-Headerlinien 18–19). Deployment healthy. Presence-Check nach jedem Deploy: `docker history <image> | grep -i 'SECRET\|DATABASE'` — Status/Ja-Nein only, nie Werte (Details „Gelernte Fehler").
- **Migration-Schema-Snapshots:** `payload migrate:create` diffed gegen die neueste `*.json`-Datei in `src/migrations/` (Fallback: Adapter-Default-Schema) und schreibt pro Migration einen eigenen Snapshot (`<name>.ts` + `<name>.json`). Beide committen — fehlt der Snapshot, generiert `migrate:create` dieselben Diffs erneut (bekannter Fall: SiteSettings-lokalisierte Felder → `site_settings_locales`/`_site_settings_v_locales`, Migration `20261101_103630_fix_site_settings_locales`). Handgeschriebene Migrationen zusätzlich mit Guards (IF NOT EXISTS, FK-Check via pg_constraint, Daten-Kopie vor Spalten-Drop).

## Wording-Guardrail: entfernt (09.11.2026)

Der `beforeValidate`-Guardrail (`src/cms/wording/beforeValidateWordingCheck.ts`,
`src/cms/aeo/constraints.ts`, `tests/int/wording.int.spec.ts`) ist **komplett
ausgebaut** — auf Wunsch des Owners. Es gibt keine Blockliste mehr, keine
Pflichtformulierung („Senior"), keinen Hook in `pages`, `projects`,
`projectTags`, `translations`, `site-settings` oder `not-found`.

Konsequenzen, die man kennen muss:

- **Copy wird nicht mehr automatisch geprüft.** Ein versehentlich eingetragener
  Markenname oder eine überzogene Positionsbezeichnung landet direkt im CMS.
  Prüfung ist ab jetzt redaktionell.
- Der Guard hat in der Praxis **Projekt-Dokumente blockiert**, deren Repo-URL
  den alten Markennamen enthält (`github.com/<owner>/<repo>`). Die
  Lookbehind-Ausnahme dafür existierte nur kurz und ist mit dem Ausbau
  entfallen.
- `COPY_KEYS['seo.title']` etc. bleiben die Quelle für die Layout-Metadaten;
  der Hinweis auf einen „Guardrail-Test" in `layoutMetadata.ts` ist entfernt.

## Domain-Konsolidierung (Stand 05.11.2026)

**Kanonisch ist ausschließlich `https://mostheimer.de` (Apex, ohne `www`).**

| Host                | Verhalten                                      |
| ------------------- | ---------------------------------------------- |
| `mostheimer.de`     | 200 (canonical, wird von der App bedient)      |
| `www.mostheimer.de` | 301 auf `https://mostheimer.de` + Pfad + Query |
| `mosthi.de`         | 301 auf `https://mostheimer.de` + Pfad + Query |
| `www.mosthi.de`     | 301 auf `https://mostheimer.de` + Pfad + Query |

### Mechanismus: host-exakte Traefik-Custom-Datei (KEINE Cloudflare-Redirect-Rule)

Datei auf dem Coolify-Host: `/data/coolify/proxy/dynamic/legacy-host-redirects.yaml`
(Custom-File neben `placeholder-catchall.yaml`; wird von Coolify **nicht**
überschrieben und vom file-provider per `--providers.file.watch=true` sofort geladen).

- Router-Regeln nutzen **ausschließlich exakte Hosts** (`Host(...)` nur mit den
  drei Alt-Hostnamen, nie Wildcard), EntryPoints `http` + `https`, `priority: 200`
  (über den Coolify-Docker-Label-Routern, die Default-Priority 0 haben), TLS via
  `certResolver: letsencrypt`.
- Middleware `redirectRegex` (`permanent: true` = **301**) mit
  `^https?://(www\.)?mosthi\.de/(.*)` → `https://mostheimer.de/${2}` (analog
  `^https?://www\.mostheimer\.de/(.*)` → `https://mostheimer.de/${1}`) —
  **kein** `/${1}`-Verlust: $1 ist der Authority-Teil, $2 der komplette Pfad inkl. Query.
- Service `legacy-host-absorb` (`http://host.docker.internal:3500`) ist ein
  Platzhalter und wird nie angedialt (die Redirect-Middleware antwortet vorher) —
  dadurch braucht die Datei keinen Bezug zur App-Port-Variable.
- **Warum nicht Cloudflare-Redirect-Rules:** eine Zone-Regel in `mosthi.de` würde
  auch `*.mosthi.de`-Hosts treffen (`chat`, `dashboard`, `coolify`, `scobio`,
  `halloween`, `miri` …) bzw. müsste dauerhaft host-exakt gepflegt werden; die
  Traefik-Datei ist app-lokal, versionslos im Infra-Repo dokumentiert und trifft
  ausschließlich die drei exakten Alt-Hosts.

### Nicht anfassen

- `coolify.mosthi.de` (Coolify-UI, `coolify.yaml`, EntryPoint `http`), sowie alle
  anderen `*.mosthi.de`-Apps bleiben unverändert. **Vorsicht mit APEX/DNS:** die
  Zone `mosthi.de` hat weiterhin proxied CNAMEs für Apex + `*` auf den Tunnel
  (Mail: MX/SPF/DMARC bei easyname — unverändert lassen).
- Cloudflare-Zone `mosthi.de` hat `always_use_https=on` (http→https-301 am Edge);
  die Redirect-Ziele bleiben trotzdem hart `https://`, weil der Tunnel TLS terminiert
  (`is_force_https_enabled=false` bei der App).
- **Bestehende Cloudflare-Regel nicht brechen:** in Zone `mosthi.de` liegt im
  Phase `http_request_dynamic_redirect` eine Rule (`37b1fa8281cf49289d35383917b8f0be`),
  die Trailing-Slash-URLs von `mosthi.de`/`mostheimer.de`/`www.mostheimer.de` mit
  **308** auf die Variante ohne Slash leitet. Sie läuft am Edge VOR Traefik; die
  Kombination mit dem 301 ergibt `https://host/de/ → 308 → https://host/de → 301 → https://mostheimer.de/de`.

### Verifikation / Gotchas

- **Cloudflare-Edge-Cache:** Antworten der App-Seiten kommen mit
  `cache-control: public, s-maxage=86400` und werden am Edge gecacht
  (`cf-cache-status: HIT`). Nach dem Umstellen der Domain-Router liefert der Edge
  für alte URLs so lange das **200** aus dem Cache, bis gepurged wird. Fix:
  gezielter Purge der betroffenen Alt-URLs (`POST /zones/{zone}/purge_cache`
  mit `{"files": [...]}` — im MCP `body` als **JSON-String** übergeben).
- **Stale Container während eines laufenden Deploys:** Coolify lässt den alten
  App-Container bis zum Ende des Deploys aktiv; dessen Docker-Labels halten den
  alten `Host(\`mosthi.de\`)`-Router. Nach dem Domain-PATCH greift die
  Traefik-Datei auf dem Host sofort, am Edge erst nach Purge — der alte Container
  wird beim regulären Deploy automatisch ersetzt.
- **Traefik-API ist von außen nicht erreichbar** (`--api.insecure=false`, 8080 nur
  container-intern, Host-curl schlägt fehl) — Router-Debugging nur über
  `docker inspect <container>` (Labels) bzw. Verhalten.

## Frontend-Caching (cacheComponents, Stand 01.11.2026)

Erprobt nach `nextjs-payload-caching`-Skill (yogaraum26/scobio2026-Pattern),
Profil „Docker/Coolify-Build ohne DB":

- `next.config.ts`: `cacheComponents: true`. Öffentliche Routen NICHT prerenderbar
  (Build-Container erreicht die DB nicht) → dynamische Shell:
  `await connection()` (aus `next/server`, Next 16) in `LayoutShell`
  (`[locale]/layout.tsx`) + `<Suspense fallback={LayoutSkeleton}>` — Skeleton
  statisch, kein Datenbezug.
- Datenebene: `src/cms/cache/frontend/` — alle Public-Payload-Reads über
  `'use cache'`-Queries (`cacheTag(CACHE_TAGS.ALL, Domain-Tag, Punkt-Tag)` +
  `cacheLife({ stale: 2592000, revalidate: 300, expire: 2592000 })` = 30-Tage-Stale-Net).
  `draftMode()` KEINS auf Public-Routen. Public Reads: `getCachedPageBySlug`,
  `getCachedSiteSettings/Translations/Navigation/NotFound`, `getCachedAllPages`
  (Sitemap). Tag-Schema: `cms:all`, `cms:pages`, `cms:pages:<slug>`, `cms:sitemap`,
  `cms:global:<slug>`.
- **`LayoutShell` ist auth-frei (seit 05.11.2026):** kein `getPayload()` /
  `payload.auth()` mehr im Layout — der Dokumenten-Shell liest nur
  `'use cache'`-Queries. Wer wieder einen Session-abhängigen Branch dort
  einbaut, macht die Shell pro Besucher dynamisch (Cache-Bypass) und braucht
  dafür einen eigenen Suspense-Boundary + Begründung.
- **Streamed-Shell-Höhe = `min-h-page` (nicht `min-h-screen`):** Skeleton
  (`LayoutSkeleton`) und beide `LayoutShell`-Wurzeln teilen sich die Utility
  `min-h-page` aus `globals.css` (`min-height: max(100dvh, 1400px)`). Grund:
  Skeleton und echte Shell sind ZWEI getrennte Frames; reservieren sie nur
  `100vh`, steht der Footer (`mt-auto`) im Skeleton-Frame am Viewport-Boden und
  springt im nächsten Frame ans Dokumentende. Die Höhe NIE pro Seite
  hartkodieren — die Utility wächst weiter mit dem Inhalt.
- OSR/Invalidierung: Payload-Hooks flusen via `safeRevalidate(tag, 'max')`
  (try/catch-Pflicht, sonst unhandled außerhalb Request-Kontext):
  Pages afterChange/afterDelete → `revalidatePagePathCache` + Slug-Umbenennung
  → alten Pfad mitinvalidieren; Media → `revalidateAllFrontendCmsCaches`;
  Globals → je eigener Tag. `revalidateTag(tag, 'max')` — 2-Arg-Form ist in
  Next 16 verpflichtend (Single-Arg deprecated, TS-Fehler).
- Sitemap: `connection()` statt `export const dynamic = 'force-dynamic'`
  (cacheComponents) + gecachte Query; DB-Fallback bleibt (leere Sitemap statt Crash).
- Manuelles Flush OHNE Publish: Server Action `clearAllFrontendCaches`
  (`src/cms/cache/frontend/clearCaches.ts`, `'use server'`, Auth-Gate via
  `payload.auth({ headers: await headers() })`, jede Payload-Collection =
  berechtigt) + Custom-Admin-View `src/cms/admin/views/CacheClearView.tsx` +
  Nav-Link `CacheClearNavLink` — registriert in `payload.config.ts`
  `admin.components` (`views['cache-clear']`, `actions`), Route
  `/admin/cache-clear`. Server Actions vor API-Routen für Writes
  (AGENTS-GLOBAL-Regel); API-Route nur für externe Caller (Cron/curl) —
  nicht nötig, Hooks decken Publish/Unpublish ab.

### Postgres-only (01.11.2026)

- SQLite komplett entfernt: kein sqliteAdapter/Fallback mehr; `envConfig.dbUrl`
  ohne Default (`DATABASE_URL ?? ''`).
- Zentrale Instanz überall (lokale Dev → `~/workspace/coolify-postgres`, DB/User
  `mostheimer`; Passwort in gitignored `.env` +
  `~/.secrets/mostheimer-local-db.password`).
- `push: false` am postgresAdapter: Dev-Schema-Push aus → Schemaänderungen
  IMMER via `npx payload migrate:create <name>` (Snapshot-Diff,
  `DATABASE_TYPE=postgresql DATABASE_URL=postgresql://x:x@localhost:5432/x npx
payload migrate:create ...`-Kommando falls generiert) + `npx payload migrate`.
- Learnings: Dev-Push auf Prod-parite-DB → migrate-Prompt-Contamination
  (Payload fragt interaktiv, Server hängt); deshalb DB-Fresh-Reset vor
  Prod-Verifikation und dauerhaft `DATABASE_TYPE` aus dem Projekt entfernt.

## 404-Handling: Proxy entscheidet den Status, Route rendert (Stand 05.11.2026)

**Verantwortlichkeiten strikt getrennt — nicht wieder vermischen:**

| Ebene                                | Aufgabe                                                                                                                                                                                                                                            |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/proxy.ts`                       | Locale-Redirect (`/` per Edge-Redirect, Proxy-Fallback Accept-Language), `x-pathname`-Header, **HTTP-Status 404** für unbekannte Slugs via `NextResponse.next({ status: 404 })`. **Kein** Rewrite, **kein** Redirect, **kein** Rendering-Eingriff. |
| `[locale]/[[...slug]]/page.tsx`      | wirft `notFound()` bei fehlendem Slug — bleibt der Auslöser, rendert normal weiter.                                                                                                                                                                |
| `[locale]/[[...slug]]/not-found.tsx` | **fängt** das `notFound()` und rendert die lokalisierte 404-UI (CMS-Global `not-found`, de/en).                                                                                                                                                    |
| `src/proxy-slug-cache.ts`            | In-Memory-Set der published Slugs (`slug`-Spalte only), Single-Flight, TTL + Freshness-Probe, Fail-open.                                                                                                                                           |

**Warum der Status im Proxy gesetzt wird:** mit `cacheComponents` streamt die
`[locale]`-Shell; sobald ein Suspense-Fallback rendert, ist der Status auf 200
fixiert (Next-Docs `file-conventions/loading.md` § "Status codes": „For a 404,
you can check the slug in Proxy, then rewrite it to a not-found route or return
a 404 response. Keep Proxy checks fast, and avoid fetching full content
there."). `notFound()` in `generateMetadata` hilft **nicht** — die Shell streamt
vorher (live gemessen: 200).

**Warum `NextResponse.next({ status: 404 })` und nicht `rewrite`:**
`NextResponse.rewrite(url, { status: 404 })` verliert den Status auf dem
Node-Server (`resolve-routes.js` behandelt `x-middleware-rewrite` als
307-Pfad) — gemessen: Antwort kam als `307 → /en/404`. `next({ status: 404 })`
liefert `HTTP/1.1 404` **und** rendert die Route normal.

**Warum der NotFoundGate im Layout ENTFERNT bleibt:** er war ein
Blocking-Render mit `headers()` + `getCachedPageBySlug()` pro Request — teurer
als ein Set-Lookup im Proxy, und er zwang `ensureStatic` auf `'shell'`. Der
Proxy erledigt dasselbe, bevor überhaupt gerendert wird. **`grep -rn
"NotFoundGate" src/` muss leer sein.**

**Warum `[locale]/not-found.tsx` ALLEIN nicht reicht:** `notFound()` wird von
der `HTTPAccessFallbackBoundary` **seines eigenen Segments** gefangen
(`node_modules/next/dist/client/components/http-access-fallback/error-boundary.js`
rendert `props.notFound` für Fehler aus `children`). Die Page liegt in
`[locale]/[[...slug]]`, also braucht **dieses** Segment seine eigene
`not-found.tsx`; sonst rendert die globale EN-Variante (live gemessen).

## Proxy-Slug-Cache (`src/proxy-slug-cache.ts`)

Eigene Cache-Schicht, weil der Proxy **keinen** Next-Cache hat: `'use cache'`
wirft dort („static generation store missing") und `unstable_cache` ist ein
stiller No-op — jeder Request würde Postgres treffen (gemessen). Der Proxy läuft
in der **Node.js-Runtime** (`functions-config-manifest.json` →
`"runtime": "nodejs"`), Payload/Postgres sind dort direkt nutzbar.

| Parameter           | Env                            | Default   | Bedeutung                                              |
| ------------------- | ------------------------------ | --------- | ------------------------------------------------------ |
| Kill-Switch         | `PROXY_SLUG_CACHE=0`           | an        | aus = jeder Check geht direkt in die DB                |
| Hintergrund-Refresh | `PROXY_SLUG_CACHE_REFRESH`     | `300`     | s; danach Freshness-Probe (count + newest `updatedAt`) |
| Max. Lebensdauer    | `PROXY_SLUG_CACHE_MAX_AGE`     | `2592000` | s (30 d) — Ausfall-Resistenz, danach Fail-open         |
| Negativ-TTL         | `PROXY_SLUG_CACHE_MISSING_TTL` | `60`      | s; **muss kurz bleiben** (siehe unten)                 |

- **Eine** Query für die ganze Slug-Liste (`depth: 0`, `select: { slug: true }`,
  `pagination: false`), danach reine Set-Lookups; Positive **und** Negative
  werden gemerkt (Crawler auf kaputte URLs treffen die DB nicht).
- **Single-Flight:** parallele Misses teilen ein In-Flight-Promise.
- **Fail-open:** DB nicht erreichbar → `'unknown'` → Request läuft normal durch,
  **nie** 404 auf Verdacht (verifiziert mit kaputter `DATABASE_URL`: `/de`,
  `/de/leadership` bleiben 200; `/de/dehj` dann ebenfalls 200 statt 404).
- **Re-Evaluierung einer Negativ-Antwort erzwingt die Freshness-Probe**
  (`currentSlugs({ probe: true })`). Ohne das blieb eine frisch publizierte
  Seite dauerhaft 404: der Negativ-Eintrag lief ab, wurde aber gegen den noch
  < 5 min alten Snapshot erneut als „missing" bestätigt (Bug, gefunden und
  behoben 05.11.2026). Nach dem Fix: publish → spätestens nach `MISSING_TTL`
  (60 s) HTTP 200 (gemessen).
- **Gemessen** (Standalone, je 50 Requests auf `/de/leadership`): gecacht
  p50 **9,5 ms** / p95 **12,9 ms**; mit `PROXY_SLUG_CACHE=0` p50 **13,5 ms** /
  p95 **16,9 ms**.

## Cloudflare Edge-Cache (Stand 07.11.2026)

Der Edge (Cloudflare, Zone `mostheimer.de` `97b8bfd76c5ddbe777f5f185631859bc`)
cacht das öffentliche HTML; **jede** Next.js-Revalidierung purgt die exakt
betroffenen Objekte im selben Code-Pfad, und jeder Deploy purgt einmal alles.
Die Legacy-Zone `mosthi.de` (`fc81dba86a79cddf0b956eed4a25a965`) ist seit
07.11.2026 **komplett cache-bypassed** (eine `cache: false`-Regel, sonst keine
Zone-Rules); `mosthi.de`/`www.mosthi.de` liefern nur noch 301.

### Ohne Cache-Control greift keine Cloudflare-Cache (wichtig erklärt)

Streamed HTML aus Next 16 (`cacheComponents` + `connection()`) trägt immer
Nexts eigenes `Cache-Control: no-store`/`private…` — `headers()` aus
`next.config.ts` überschreibt das **nicht** (empirisch geprüft: dev wie
Production-Build). `next.config.ts` bleibt trotzdem die Origin-Quelle der
Wahrheit; die **Durchsetzung** am Edge läuft über Cache Response Rules, die
exakt dieselben Werte schreiben. Beide Stellen MÜSSEN synchron bleiben
(`PUBLIC_CACHE_CONTROL` in `next.config.ts` ↔ Rule 1 der Response-Rules).

### TTL- und Purge-Vertrag

| Pfad                                                                                                   | Cache-Control (Edge, sichtbar beim Besucher)                                                    | TTL                        | Was purgt                                                |
| ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- | -------------------------- | -------------------------------------------------------- |
| `/de`, `/en`, `/de/…`, `/en/…` (public, **2xx/3xx**)                                                   | `public, max-age=0, s-maxage=86400, stale-while-revalidate=2592000, stale-if-error=2592000`     | **1 d fresh / 30 d stale** | Hooks (Tag-Flush, synchron) + Deploy-Purge + Admin-Flush |
| `/` (Edge-Redirect per Accept-Language)                                                                | `307` am Edge, **kein Cache-Objekt**                                                            | —                          | n/a (kein Origin, kein Cache)                            |
| `/_next/static/*`                                                                                      | `public, max-age=31536000, immutable, s-maxage=31536000`                                        | **1 Jahr**                 | nie (Invariante)                                         |
| `/sitemap.xml`, `/robots.txt`, `/llms.txt`                                                             | `public, max-age=0, s-maxage=3600, stale-while-revalidate=3600, stale-if-error=3600`            | **1 h**                    | Deploy-Purge (+ `cms:sitemap` für die Sitemap)           |
| `/og`                                                                                                  | `public, max-age=86400, s-maxage=86400, stale-while-revalidate=2592000, stale-if-error=2592000` | **1 d**                    | nie (Query-Key unbounded, Warm beim Deploy/7d)           |
| `/media/*`, `/api/media/file/*`                                                                        | `public, max-age=86400, s-maxage=86400, stale-while-revalidate=2592000, stale-if-error=2592000` | **1 d**                    | nie (Self-Heal nach 1 d; Warm beim Deploy/7d)            |
| `/favicon.ico`, `/icon*`, `/apple-icon*`                                                               | `public, max-age=86400, s-maxage=86400, stale-while-revalidate=2592000, stale-if-error=2592000` | **1 d**                    | nie (Warm beim Deploy/7d)                                |
| `/admin*`, `/api/*`, `/_next/*` (non-static), `*preview*`, `*settings*`, `/mcp*`, **alle 404/non-2xx** | `no-store`                                                                                      | keine                      | n/a — nie gecacht                                        |
| andere Hosts der Zone (`home.mostheimer.de`)                                                           | `no-store`, `DYNAMIC`/`BYPASS`                                                                  | keine                      | n/a — nie gecacht                                        |
| `mosthi.de` / `www.mosthi.de` (eigene Zone)                                                            | `cache: false` → `DYNAMIC`                                                                      | keine                      | n/a — nie gecacht                                        |

### Cache-Lebensdauern — eine Kette, drei Stellen (Stand 07.11.2026)

| Ebene            | Ort                                                                                | Refresh (Hintergrund)          | Max. Lebensdauer / Stale                                                                  |
| ---------------- | ---------------------------------------------------------------------------------- | ------------------------------ | ----------------------------------------------------------------------------------------- |
| Next Data Cache  | `cacheLife` in `src/cms/cache/frontend/queries.ts`                                 | `revalidate: 300`              | `stale`/`expire: 2592000` (30 d)                                                          |
| Proxy-Slug-Cache | `src/proxy-slug-cache.ts`                                                          | `PROXY_SLUG_CACHE_REFRESH=300` | `PROXY_SLUG_CACHE_MAX_AGE=2592000`; **negativ** nur 60 s (`PROXY_SLUG_CACHE_MISSING_TTL`) |
| Cloudflare Edge  | Cache-Rule (2xx `86400`, static `31536000`, text `3600`, og `300`) + Response-Rule | —                              | **1 d fresh / 30 d stale** (Content); Assets 1 a                                          |

**Korrektheit kommt NICHT aus der TTL, sondern aus dem Purge:** jede
CMS-Änderung läuft `safeRevalidate(..., 'blocking')` → `revalidateTag({expire:0})`
**plus** `enqueueCloudflarePurge(urls)`. Die langen Fristen sind reine
**Ausfall-Resistenz** (Origin-Container weg → Edge/Proxy liefern weiter).
Konsequenz, die man kennen muss: feuert ein Hook nicht (z. B. direkter
DB-Write, Skript), bleibt altes HTML bis zu 5 min stehen bzw. im Edge bis zum
nächsten Purge.

### 404- und Fehlerantworten werden NICHT gecacht (Stand 07.11.2026)

Die frühere Fassung (404 30 Tage am Edge) war ein Poisoning-Risiko und ist
entfernt: bei einem Origin-Ausfall übernimmt der Traefik-Catch-All
(`placeholder-404`, priority -1000), liefert 404, und die Content-Response-Rule
hätte diesen 404 mit `s-maxage=2592000` 30 Tage gecacht — auch nach Recovery
(Plain-Restart purged nicht: `[cf-purge] … already purged — skipping`).
Gemessen am 07.11.2026: erstmaliger Request während eines Container-Stops →
404, danach `HIT 404` (Age 15) nach dem Restart.

Heute (verifiziert 07.11.2026):

- Content-Response-Rule matcht nur `http.response.code lt 400`; 404/5xx fallen
  in die letzte `no-store`-Regel → `BYPASS`, nie gecacht.
- Der Placeholder liefert für `mostheimer.de`/`www.mostheimer.de` **503**
  (nicht 404), sobald die App fehlt; damit greift `stale-if-error` für
  abgelaufene Content-Objekte und Crawler sehen kein „gelöscht".
- Die Cache-Rule setzt **zusätzlich** alle 4xx/5xx auf `status_code_ttl: -1`
  (no-store) — zweite Schicht, falls die Response-Rule je fehlt oder falsch
  bearbeitet wird. (Der Origin-Header aus `next.config.ts` ist statusunabhängig
  und würde sonst auch auf 404 liegen.)
- Test: erster Request während Ausfall → **503** `BYPASS`; zweiter → weiterhin
  `BYPASS`; nach Restart dieselbe URL → 200 `MISS`. Kein 503/404 bleibt hängen.
- Bereits gecachte Content-/Asset-Objekte überleben den Ausfall (`/de` 200
  `HIT`, Assets `HIT`). Der `/`-Redirect läuft **am Edge** per
  `Accept-Language` (307 → `/de`/`/en`) und braucht kein Cache-Objekt; er
  funktioniert im Ausfall unabhängig vom Origin.

**Purge-Fehlermodus:** schlägt ein Purge fehl (429/Rate-Limit, Netz, Token),
bleibt das Objekt bis zur nächsten erfolgreichen Purge bzw. höchstens
`s-maxage`/`stale-*` = 30 Tage veraltet. Der Fehler wird geloggt
`[cf-cache] Edge-Purge '…' fehlgeschlagen (<reason>)` — **Token wird nie
geloggt**. Nach einem Fehler öffnet ein Circuit Breaker für 2 min, damit ein
kaputter Token CMS-Saves nicht mit hängenden Requests ausbremst.

### Tag → Purge-Mapping (`src/cms/cache/frontend/`)

| Tag                | Gepurgte Edge-Objekte                                                                                                         |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| `cms:all`          | alle Content-URLs + `/sitemap.xml` (ein Request; **kein** `purge_everything`)                                                 |
| `cms:pages`        | alle öffentlichen Routen (`/en`, `/de` + jede Seite), via Route-Registry (`getCachedRouteRegistry`, cached unter `cms:pages`) |
| `cms:pages:<slug>` | `/en/<slug>` + `/de/<slug>` (`home` → `/en`, `/de`), auf beiden Content-Hosts                                                 |
| `cms:sitemap`      | `/sitemap.xml`                                                                                                                |
| `cms:global:*`     | alle öffentlichen Routen (Layout rendert die Globals)                                                                         |

Hosts der URL-Purges: **nur** `https://mostheimer.de` **und**
`https://www.mostheimer.de` (die Purge-API braucht den **exakten** Host; es
gibt kein Vary-artiges Purging). Die Legacy-Hosts `mosthi.de`/`www.mosthi.de`
werden **nicht** gepurgt — sie antworten nur mit 301 (siehe
„Domain-Konsolidierung"). `NEXT_PUBLIC_SERVER_URL` kann weitere,
`;`-getrennte Content-Hosts ergänzen; Legacy-Redirect-Hosts werden dabei
herausgefiltert.

**Warum URL-Purge, nicht Cache-Tags:** Tag-Purge braucht einen `Cache-Tag`-
Response-Header auf genau der gecachten Antwort; die App kann ihn nicht setzen
(HTML-Header werden von Next/Rules gesetzt). URL-Purge braucht nichts vom
Origin und ist hier exakt, weil die Routenmenge klein und bekannt ist.
**Plan-Fakt:** Zone ist **Free** → URL-Purge verfügbar, aber **5 Purge-Requests
pro Minute** (Account-weit, Token-Bucket 25, max 100 URLs/Request). Darum
sammelt jeder Flush seine Pfade und schickt **einen** Request; `cms:all`
schlägt alle URL-Purges (ein Request statt vielen).

### Phasen-Kopplung (wichtig bei Änderungen)

Ein Purge entfernt nur Objekte, die **schon** gecacht sind. Ein Purge mitten im
Request N kann also von Requests N eigenem Render überholt werden. Deshalb:
Hooks rufen `safeRevalidate` → setzt Next-Tag **und** reiht den Edge-Purge in
eine Queue (`purges.ts`); das `[locale]`-Layout leert die Queue **vor** dem
ersten Byte (`runPendingCloudflarePurges()`). Nie den Purge aus dem Render
herausnehmen oder hinter `Suspense` verschieben.

### Env & Token-Rechte

| Variable                    | Zweck                                                                                                                                       | Fehlt sie                                         |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| `CLOUDFLARE_API_TOKEN`      | Purge-API                                                                                                                                   | Purge = No-op (lokal/Build inert)                 |
| `CLOUDFLARE_PURGE_ZONES`    | **Kanonisch:** `zoneId:host1,host2` je Zone; Default = nur die Content-Zone `mostheimer.de`                                                 | Fallback auf `CLOUDFLARE_ZONE_ID` + Content-Hosts |
| `CLOUDFLARE_ZONE_ID`        | Content-Zone (`97b8bfd76c5ddbe777f5f185631859bc`); in Coolify Prod+Preview so gesetzt, **nur Fallback** wenn `CLOUDFLARE_PURGE_ZONES` fehlt | Default-Zone greift                               |
| `CLOUDFLARE_PURGE_ON_START` | `0` = Deploy-Purge aus                                                                                                                      | Default: an                                       |
| `CF_WARM`                   | `0` = Cache-Warming aus (Deploy **und** Wochen-Cron)                                                                                        | Default: an                                       |
| `CF_WARM_CONCURRENCY`       | Parallele Asset-Warm-Requests (Default `4`)                                                                                                 | `4`                                               |
| `CF_WARM_MAX_ASSETS`        | Obergrenze Assets pro Warm-Lauf (Default `500`)                                                                                             | `500`                                             |
| `CF_WARM_SWITCH_TIMEOUT_MS` | Max. Wartezeit, bis der Public-Host dieselbe `release` meldet (Default `120000`)                                                            | `120 s`                                           |

**Beide server-only, NIE `NEXT_PUBLIC_`.** `--warm-only` braucht **keinen**
Token (nur HTTP-GETs durch den Edge). Token-Rechte: **Zone → Cache Purge
→ Purge für die Content-Zone** (`mostheimer.de`) — nichts anderes nötig. In
Coolify als App-Env mit `is_buildtime: false` setzen (Secrets gehören nicht in
den Build-ARG-Layer).

### Eine Zone ist genug: nur `mostheimer.de` wird gepurgt (Stand 05.11.2026)

`mosthi.de` und `mostheimer.de` liegen in **getrennten Cloudflare-Zonen**, aber
nur eine davon hält Content-Cache:

| Zone                               | Hosts                                                | Wird gepurgt?                                     |
| ---------------------------------- | ---------------------------------------------------- | ------------------------------------------------- |
| `97b8bfd76c5ddbe777f5f185631859bc` | `https://mostheimer.de`, `https://www.mostheimer.de` | **ja** (beide Hosts)                              |
| `fc81dba86a79cddf0b956eed4a25a965` | `https://mosthi.de`, `https://www.mosthi.de`         | **nein** — Zone ist `cache:false` (301 `DYNAMIC`) |

**Warum die Legacy-Zone raus ist:** `mosthi.de`/`www.mosthi.de` beantworten jede
Anfrage mit **301** auf `https://mostheimer.de` (Traefik, siehe
„Domain-Konsolidierung"). Seit 07.11.2026 ist die Zone per **einziger**
`cache: false`-Regel komplett gebypassed (alle anderen Zone-Rules gelöscht); die
früher mitgecachten 301-Objekte (30 d) sind damit weg. Ein Purge dorthin
evictet nichts — reine Budget-Verbrennung (Free-Plan: 5 Purge-Requests/min
account-weit).

Cloudflare-Purges bleiben **zonen-scoped**; es gibt keinen host-basierten Purge.
Eine URL aus Zone B an `/zones/<A>/purge_cache` liefert weiterhin
**`success: true` und evictet nichts**. Deshalb gilt:

1. **Ein Purge-Request pro Zone**, nie einer pro Host. Eine URL geht nur an die
   Zone, die ihren Host besitzt; URLs mit fremdem Host werden **verworfen**
   (`purgeUrlsByZone` in `src/cms/cache/frontend/cloudflare.ts`, identische
   Policy in `scripts/cf-purge.mjs`). Beide fallen ohne Config auf dieselbe
   eine Content-Zone mit denselben zwei Hosts zurück.
2. **Teilerfolg = Fehler.** Scheitert eine Zone, meldet `sendPurge` `failed`
   (mit Zone-Id im Reason) und öffnet den Circuit Breaker — sonst bleibt die
   kaputte Zone unsichtbar stale.
3. **`success: true` ist kein Wirksamkeitsbeweis.** Nach jedem Purge-Umbau
   `cf-cache-status`/`Age` **am Zielhost** nachmessen (Cache-Buster gegen den
   Origin vergleichen). Die API bestätigt auch wirkungslose Requests.

Sollte eine weitere Zone je wieder Content halten (z. B. ein neuer Alias-Host
ohne Redirect), wird sie **explizit** in `CLOUDFLARE_PURGE_ZONES` eingetragen —
nie implizit über einen Host-Default.

Token-Permission-Test ohne Secret-Output (Zone-Ids sind nicht geheim, Token nie
drucken): im App-Container `node` gegen `POST /client/v4/zones/<id>/purge_cache`
mit genau einer harmlosen URL der Content-Zone; erwartet wird **200 +
`success: true`**. Ein 401/403 zeigt die fehlende Zone-Permission an.

### Deploy-Purge (eine Purge pro Release, nie pro Restart)

- `Dockerfile`: `CMD ["/app/scripts/entrypoint.sh"]`; das Image bettet die
  Build-ID in `/app/.cf-release` ein (Build-Zeit ⇒ pro Image identisch).
- `scripts/entrypoint.sh`: startet `node server.js`, **danach** im Hintergrund
  `node scripts/cf-purge.mjs --wait-for-release`.
- `scripts/cf-purge.mjs`: wartet, bis `/api/health` der **neuen** Version
  antwortet (sonst würde der Edge den alten Origin wieder cachen), purgt dann
  die Content-URLs (Sitemap-abgeleitet, `/_next/static` gefiltert) in der
  Content-Zone und schreibt `/app/.cf-state/.cf-purge-<hash>.done` (bzw.
  `CF_STATE_DIR`). Ein Restart
  desselben Images/Restarts sieht die Markierung → **skip** (kein Purge-Storm
  bei Crash-Loop/Restart-Policy). Fail-soft überall: kein Token, Netzfehler,
  non-2xx, Kill-Switch → eine Warnung, `exit 0`, App startet immer.
- Release-ID: `RELEASE_ID` → `SOURCE_COMMIT` (Coolify) → eingebettete
  Build-ID (+ `IMAGE_TAG`).
- **Alternative** (dokumentiert, nicht nötig): Coolify-Post-Deployment-Hook auf
  der App → `node /app/scripts/cf-purge.mjs --release $SOURCE_COMMIT`. Der
  Entrypoint-Weg bleibt der Standard, weil er ohne Coolify-Konfiguration und
  ohne Deploy-Loop-Risiko funktioniert.
- **Warming nach dem Purge:** `warmCache()` läuft im selben Hintergrundprozess
  (nur wenn alle Zonen gepurged wurden und `CF_WARM != 0`). Es wartet, bis
  `https://mostheimer.de/api/health` **denselben `release`** wie der lokale
  Container meldet (sonst würde es während des Traefik-Switch die alte
  Release-Version wieder einlagern), und holt dann alle Content-Routen
  (`/de`, `/en`, jede Seite, `/sitemap.xml`, `/robots.txt`, `/llms.txt`) plus
  alle referenzierten Assets: `/_next/static/**` (JS/CSS), CSS-`url(...)`-
  Fonts/Bilder, `<img src/srcset>`, `<meta og:image>` (`/og?...`) und
  `/favicon.ico`. Bounded: `CF_WARM_CONCURRENCY=4`, max.
  `CF_WARM_MAX_ASSETS=500`; fail-soft, jeder Fehler zählt nur.
- **Wöchentlicher Re-Warm:** Coolify Scheduled Task auf der App
  (`node /app/scripts/cf-purge.mjs --warm-only`, Cron `0 4 * * 1` = Montag
  04:00) hält HTML (1 d fresh), Media/OG/Favicon (1 d) und Text (1 h) warm,
  ohne zu purgen und ohne Token. `--warm-only` überspringt Purge/Marker/Token.
  Kill-Switch: `CF_WARM=0` (Deploy-Warm und Cron) bzw. `--no-warm` (Deploy).

### Zone-Regeln (Rulesets, keine Page Rules)

Page Rules API ist für Account-Tokens gesperrt (`1011 Page Rules endpoint does
not support account owned tokens`) → alles über Rulesets.

**Cache-Rules** (`http_request_cache_settings`, Entrypoint `default`; letzter
Match gewinnt, Reihenfolge ist Teil der Korrektheit). Alle Regeln sind
host-exakt (`mostheimer.de` / `www.mostheimer.de`):

1. **Site-Hosts eligible** — `cache: true`, `edge_ttl: respect_origin` +
   `status_code_ttl` **2xx = 86400, 4xx/5xx = -1 (no-store)** (1 d fresh;
   die 30 d stehen als `stale-*` im Response-Header). RSC-Header
   (`rsc: 1`) ist ausgeschlossen.
2. **`/_next/static/*`** — `override_origin`, 2xx `31536000` (1 Jahr).
3. **`/sitemap.xml`, `/robots.txt`, `/llms.txt`** — `override_origin`, 2xx `3600`.
4. **`/og`** — `override_origin`, 2xx `86400`.
5. **`/media/*`, `/api/media/file/*`** — `override_origin`, 2xx `86400`
   (replaced files self-heal; Warm beim Deploy/7d).
6. **`/favicon.ico`, `/icon*`, `/apple-icon*`** — `override_origin`, 2xx `86400`.
7. **Site-Hosts + `RSC: 1`** — `cache: false` (Vary wird von Cloudflare
   ignoriert; ohne diese Regel könnte ein RSC-Request das HTML-HIT bekommen).
8. **`not (Site-Hosts)`** — `cache: false` (deny by default, z. B.
   `home.mostheimer.de`; die Legacy-Zone `mosthi.de` hat genau diese eine
   Bypass-Regel für `mosthi.de`/`www.mosthi.de`).

**Cache-Response-Rules** (`http_response_cache_settings`) — sie **ersetzen** den
Ursprungs-Header (Cloudflare überschreibt gestreamtes HTML sonst nie). Inhaltliche
Regeln + Catch-all, **letzte Regel gewinnt** und wird mehrfach ausgewertet:

1. **Static 200** (`/_next/static/*`) → `public, max-age=31536000, immutable,
s-maxage=31536000`; `no-store`/`no-cache`/`private`/`must-revalidate`
   entfernt.
2. **Content** (`path eq /de|/en` oder `starts_with /de/|/en/`, ohne
   preview/settings, ohne RSC, `http.response.code lt 400`) →
   `public, max-age=0, s-maxage=86400, stale-while-revalidate=2592000,
stale-if-error=2592000`. **Kein Prefix-Match** (`/design` darf nicht als
   `/de…` gelten).
3. **Text** (`/sitemap.xml`, `/robots.txt`, `/llms.txt`, 200) → 1 h.
4. **OG** (`/og`, 200) → 1 d.
5. **Media** (`/media/*`, `/api/media/file/*`, 200) → 1 d.
6. **Favicon** (`/favicon.ico`, `/icon*`, `/apple-icon*`, 200) → 1 d.
7. **Catch-all** — `no-store`, entfernt `s-maxage`/`stale-*`/`public`/
   `max-age`/`immutable`. **Expression MUSS alle cachebaren Bedingungen
   negieren** (static/content/text/og/media/favicon **inkl.
   `http.response.code`**), sonst setzt der zweite Auswertungs-Pass
   `no-store` erneut auf cachebare Antworten — genau der Bug vom 05.11.2026.

`http.response.code` ist in der Response-Phase verfügbar (Cache Response Rules
laufen nach der Origin-Antwort); dadurch werden **404/5xx nie gecacht**, ohne
dass die Content-URL-Regel sie mit `s-maxage` versieht.

**Trailing-Slash-Redirect** (`http_request_dynamic_redirect`, Zone
`mostheimer.de`): `/<pfad>/` → `/<pfad>` mit **308** (methodenerhaltend,
wichtig für `_next/static` und POST-APIs), Query bleibt. Läuft **vor** der
Cache-Phase, der Origin sieht keine Trailing-Slash-Varianten mehr. Die Regel
ist host-exakt `mostheimer.de` (nicht `www`, das ohnehin 301t); die frühere
Regel in der `mosthi.de`-Zone ist **gelöscht** (Zonen-Regeln sind zone-scoped,
die dort zusätzlich gelisteten `mostheimer.de`-Hosts waren wirkungslos).

```
(http.host eq "mostheimer.de") and
http.request.uri.path ne "/" and ends_with(http.request.uri.path, "/")
→ target: concat("https://", http.host, substring(http.request.uri.path, 0, -1))
```

- `substring(path, 0, -1)` ist die **Free-Plan-Form** (schneidet genau den
  letzten Slash). `regex_replace` ist **Business+** — API lehnt sonst ab mit
  „not entitled: … Business plan or a WAF Advanced plan is required".
- `if()`/`len()`/`sub()` gibt es in `target_url` **nicht** (Parser: „unknown
  identifier"); Query-String übernimmt `preserve_query_string: true`.
- `http.request.uri.path ne "/"`-**Guard ist Pflicht**: ohne ihn würde `/`
  auf einen leeren Pfad umgeleitet und die Sprach-Route (`307 → /en`) gekillt.
- Edge-Beleg (07.11.2026): `/de/` → `308 Location: https://mostheimer.de/de`
  **ohne** `cf-cache-status` und ohne Origin-CSP; `/de/?x=1` → `/de?x=1`.
  Direkt am Origin (`127.0.0.1:3300/de/`) antwortet weiterhin Next mit 308 —
  der Origin wird für Edge-Treffer also nicht befragt.

**Fallstricke, verifiziert (nicht wieder einbauen):**

- Rules einer Phase werden **in Reihenfolge ausgewertet, letzter Match gewinnt**
  und **mehrfach** (Request-Pass + Caching-Pass) ausgewertet. Eine Catch-all-
  Regel mit `no-store`, die nach der Content-Regel läuft, killt den Cache
  wieder (2. Pass sieht `no-store` und matcht). `no-store` gehört in die
  _letzte_ Regel und darf auf Content-Pfaden nicht wieder gesetzt werden.
- `set_cache_control` **schreibt** den Header sichtbar für den Besucher
  (kein `cloudflare_only` bei `s-maxage`), darum sehen Kunden `s-maxage` +
  unsere Direktiven — das ist gewollt (und deckt sich mit `next.config.ts`).
- `layer0`/`edge_cache_ttl`-ähnliche Overrides erzeugen genau die „Edge zeigt
  andere TTL als Origin"-Falle — deshalb `respect_origin` + Response-Rule.

### Prüfen (Live)

```bash
curl -sI https://mostheimer.de/de       | grep -iE '^(cache-control|cf-cache-status|age)'   # MISS → HIT
curl -sI https://mostheimer.de/         | grep -iE '^(http|location|cache-control|cf-cache-status|age)' # 307 am Edge (/de oder /en), kein cf-cache-status/Age
curl -sI https://mostheimer.de/de/dehj  | grep -iE '^(http|cache-control|cf-cache-status|age)' # 404, BYPASS, no-store
curl -sI https://mostheimer.de/admin    | grep -iE '^(cache-control|cf-cache-status)'       # BYPASS, no-store
curl -sI https://mosthi.de/de           | grep -iE '^(http|location|cache-control|cf-cache-status|age)' # 301, DYNAMIC, kein Age
curl -sI https://scobio2026.mosthi.de/  | grep -i cf-cache-status                            # DYNAMIC (nie gecacht)
```

Statuscode-Legende: `BYPASS`/`DYNAMIC` bei Nicht-Content = korrekt (nicht
cachebar). `HIT` auf `/de` mit `Age: 0` direkt nach einer Änderung + `Age` > 0
≥ 1 s später = Purge lief. Ein Purge ist nur am **Content-Host**
(`mostheimer.de`/`www.mostheimer.de`) prüfbar — `mosthi.de` liefert einen 301
ohne Cache-Objekt (`DYNAMIC`, kein `Age`).

### INVARIANTE: statische Assets werden NIE gepurgt (Stand 05.11.2026)

**Rule:** `/_next/static/**` ist immutable und content-addressed (pro Build) —
es wird **nie** gepurgt, weder bei CMS-Änderungen noch bei Deploys.

Begründung (alle drei treffen zu):

1. **Budget:** Free-Plan = 5 Purge-Requests/min. Assets zu purgen verbrennt
   Requests für Objekte, die sich durch einen CMS-Edit gar nicht ändern können.
2. **Korrektheit:** HTML purgen ist billig und richtig; Assets purgen ist
   sinnlos. Ein CMS-Edit ändert keinen Chunk-Inhalt.
3. **Ausfall-Resistenz (der eigentliche Grund):** Beim Ausfall des **einen**
   Origin-Containers sind die warmen Edge-Kopien von CSS/JS das Einzige, was
   die Seite noch _gestylt_ ausliefert. Genau das war der User-Bug vom
   05.11.2026 (unstyled Seite), und ein Asset-Purge würde ihn bei jedem
   Deploy/Edit/Crash-Loop reproduzierbar machen.

Umsetzung (drei Schichten, damit es strukturell nicht wiederkommt):

- **`purge_everything` ist aus dem Anwendungscode entfernt** — der Typ
  `CloudflarePurgeTarget` hat nur noch `{ type: 'urls' }`. `cms:all` mappt auf
  die vollständige Content-Routen-Liste + `/sitemap.xml` (ein API-Call).
- **`isPurgeablePath`** (`src/cms/cache/frontend/routes.ts`) ist der einzige
  Choke-Point; **`toPurgeUrls`** filtert dort noch einmal, sodass kein Aufrufer
  (auch kein künftiger) eine `/_next/static`-URL an die API geben kann.
- **Tests** (`tests/int/cloudflare-purge.int.spec.ts`) halten die Invariante
  fest: Asset-Pfade werden verworfen, „asset-only" → `nothing-to-purge` ohne
  API-Call, und kein Tag mappt je auf einen Asset-Pfad.

**Deploy-Purge (URL-Liste statt `purge_everything`):** `scripts/cf-purge.mjs`
liest `/sitemap.xml` (unauth, kann nicht driften), baut daraus
`{ files: [...] }` für die Content-URLs (+ `/`, `/sitemap.xml`,
`/robots.txt`, `/llms.txt`) beider Content-Hosts und schickt **einen** Request
an die Content-Zone. `/_next/static` wird per `isPurgeable` gefiltert.
Direkt danach läuft das Warming (siehe „Deploy-Purge" oben): Routen + alle
referenzierten Assets/Bilder, durch den Edge und erst nach
Public-Release-Match.

**Tag-Purge ist hier NICHT nutzbar (gemessen, nicht vermutet):** eine
Cache-Response-Rule _kann_ `Cache-Tag: mosthi-html` setzen (Header erscheint in
der Antwort), und die API akzeptiert `{ tags: [...] }` mit `success: true` —
aber der Purge ist ein **stiller No-op**: das Objekt blieb `HIT` mit monoton
wachsendem `Age` (445 → 449 → 453 s). Der Header-Transform läuft offenbar nach
der Cache-Key-Bildung, Tags werden nicht indiziert. Die Probe-Rule wurde wieder
entfernt.

**Edge-Case „gleicher Dateiname, anderer Inhalt"** (der dokumentierte
`immutable`-Hazard aus „Gelernte Fehler"): bewusst **akzeptiert**, nicht
automatisiert. Turbopack content-hasht die Chunks pro Build; der ursprünglich
gemessene Fall stammte von älteren Builds. Der Fallback ist ein **manueller,
explizit dokumentierter Notausgang** — `cf-purge.mjs --everything`
(`purge_everything`, Operator-only, nicht aus dem Entrypoint erreichbar) bzw.
ein `purge_everything`-Call im Incident. Bewusst nicht als Deploy-Default, weil
er genau die Ausfall-Resistenz zerstört.

### Deploy-Purge-Idempotenz (Release-ID-Reihenfolge, Stand 05.11.2026)

`resolveRelease()` in `scripts/cf-purge.mjs` — Reihenfolge ist die eigentliche
Korrektheit:

1. `--release <id>` (expliziter Operator-Override)
2. `RELEASE_ID` (expliziter Operator-Override)
3. **`/app/.cf-release`** — die im Image gebackene Build-ID (primär im Container)
4. `SOURCE_COMMIT` → `COOLIFY_COMMIT` — **nur** Local-Run-Fallback

**Nie** `SOURCE_COMMIT` vor die gebackene ID ziehen: Coolify setzt
`SOURCE_COMMIT` bei einem **Restart** auf den synthetischen Commit des Restarts
→ jeder Restart purgt erneut. Bei 5 Purges/min ist nach einem Crash-Loop das
Budget leer und CMS-Edits purgen nicht mehr. `scripts/entrypoint.sh` setzt
`RELEASE_ID` deshalb **nicht** mehr aus `SOURCE_COMMIT` (das war der Bug).
Zweitsicherung: Marker `/app/.cf-state/.cf-purge-<sha16>.done` (existiert → „already
purged — skipping").

### `.mjs`-Skripte im Standalone-Image importieren NIEMALS aus `src/**` (Fix 09.11.2026)

`scripts/cf-purge.mjs` (Entrypoint-Purge) importierte `PAGINATED_ROUTES`/
`isPurgeablePath` aus `../src/cms/cache/frontend/routes.ts`. Das Standalone-Image
bettet nur `server.js` + gebündelte Deps ein — `src/**` wird **nicht
ausgeliefert** → jeder Deploy bootte mit `Error [ERR_MODULE_NOT_FOUND]: Cannot
find module '/app/src/cms/cache/frontend/routes.ts'` in `docker logs`, das Skript
starb VOR dem ersten Purge und der Deploy-Purge lief seither still gar nicht.
Das sichtbarste Symptom: veraltete Edge-Objekte überleben Deploys (`/de/projects`
lieferte weiter das alte HTML des vorherigen Builds — `last-modified` des alten
Commits im Edge-Cache-Header prüfen).

- **Regel:** jedes `.mjs`-Skript, das nach `/app/scripts/` kommt, hängt nur von
  plain Node + eigenen Konstanten ab. Nie `src/**`, `@/**`, TS-relative Pfade.
- Routendaten kommen zur Laufzeit: `/api/purge-manifest` am **lokalen** Origin
  zuerst (`http://127.0.0.1:<port>`), Fallback Public-Host, letzte Rettung
  `FALLBACK_PAGINATED_ROUTES` als Hard-Copy-Konstante im Skript (fail-soft,
  nie throw).
- Lokal war alles grün, weil `src/` existierte — der Crash trat nur im Container
  auf und nur beim Boot-Restart sichtbar, weshalb er lange unbemerkt blieb.

### [Cache/Deploy] „Deploy-Purge feuerte, aber der Edge bleibt alt" erst nach dem BOOT-Log prüfen

Vor jeder Edge-Purge-Diagnose `docker logs` des App-Containers auf
`ERR_MODULE_NOT_FOUND` bzw. die `[cf-purge]`-Zeilen prüfen — der Entrypoint
startet das Skript als Hintergrundprozess; ein stiller Import-Crash sieht in der
App perpektivisch wie „Purge klappt nicht" aus, nicht wie „Purge skript tot".

### `/_next/static` bleibt ein Restrisiko (Client-Bundle-Skew)

Static-Chunks werden 1 Jahr `immutable` gearbeitet, und **zwei Builds erzeugen
identische Chunk-Namen** (siehe Gelernte Fehler). Seit der Never-Purge-Invariante
räumt **kein** Deploy mehr die Edge-Kopie der Chunks (Edge **und** Browser behalten
sie) — dafür ist der ebenfalls gecachte Cache-Layer wertvoller im Ausfall.
Für „neuer Deploy, alter Client-Bundle":
`ReleaseGuard` (`src/components/ReleaseGuard.tsx`) holt `/api/health`
(`release` = **Next BUILD_ID**, aus `/app/.cf-release`, siehe `src/lib/release.ts`),
vergleicht sie mit der des Tabs und lädt einen alten Tab beim Mount/Fokus
**höchstens einmal pro Release** hart neu. Härteste Lösung bleibt
Next-Skew-Protection (`deploymentId`) — offen.

### Release-ID: EINE Quelle, an die Image-ID gebunden (07.11.2026)

`src/lib/release.ts` → `getReleaseId()` ist die **einzige** Quelle für
`/api/health` `release`. Reihenfolge: `/app/.cf-release` (vom Dockerfile aus
`.next/BUILD_ID` gebacken) → `.next/BUILD_ID` (lokaler Build-Baum) →
`NEXT_RELEASE_ID` → `null`. Dieselbe Datei liest `scripts/cf-purge.mjs`; Health,
Deploy-Purge und `ReleaseGuard` teilen damit **eine** Identität.

**NIE einen Zeitstempel als Release-ID.** `build-${Date.now()}` (der frühere
Fallback in `next.config.ts`) ist pro Build verschieden, auch beim Redeploy
desselben Commits — Coolify liefert `include_source_commit_in_build=false`, also
kommt `SOURCE_COMMIT` im Build **leer** an. Folge: jeder Build = „neues Release".

## Dependencies & Audit (Stand 05.11.2026)

- **Exakt gepinnt, keine Ranges:** `package.json` enthält 0 Verstöße gegen die
  Regel (kein `^`/`~`/`latest`/`*` in `dependencies`/`devDependencies`), Dockerfile
  nutzt durchgängig `node:26.15.0-alpine3.25` (volle Version mit Patch), die
  Compose-Datei hat **kein** `image:` (baut lokal).
- **Transitive CVE-Fixes via `overrides`:** `"dompurify": "3.4.17"` (via
  `monaco-editor`/`@payloadcms/ui`). `npm audit fix --package-lock-only` hebt
  solche von Zwischen-Deps gepinnten Ranges nicht — Override + Lockfile-Regen.
- **Audit-Stand 05.11.2026:** 24 Findings, **0 HIGH / 0 CRITICAL** (9 low,
  15 moderate). Kein Handlungsbedarf in diesem Zuge.
- **Offene Majors (bewusst NICHT angehoben):** `graphql` 16 → 17 (Payload-Peer
  prüfen), `jsdom` 30 → 31 (nur Tests), `typescript` 6 → 7 (bricht
  typescript-eslint-Peer `<6.1` und die JS-API — TS 7 läuft hier nur als
  `@typescript/native`-Advisory, siehe Tech-Stack). Minor/Patch (z. B.
  `@playwright/test` 1.65, `lucide-react` 1.69) erst mit eigener Test-Runde.

## Clipboard (E-Mail kopieren, Stand 05.11.2026)

- `src/components/ui/CopyButton.tsx` — echte `<button type="button">`, Fokusring
  via `focus-visible:*`, Ergebnis-Ansage über `role="status"` + `aria-live="polite"`
  **neben** dem Button (der sichtbare Label bleibt über alle Zustände konstant,
  damit der Accessible Name nicht springt). Schreibt `navigator.clipboard`, mit
  `execCommand`-Fallback; im Fehlerfall **kein** falsches „kopiert".
- Texte aus dem `translations`-Global, Gruppe **`clipboard`** (`copyLabel`,
  `copiedMessage`, `failedMessage`), Migration
  `20261105_210002_add_clipboard_translations` (nur additive
  `ADD COLUMN … DEFAULT … NOT NULL`, Snapshot `*.json` mitcommittet).
- Der `mailto:`-Link bleibt das sichtbare Element; der Copy-Button ist eine
  **Zusatz**-Aktion daneben und ersetzt ihn nie.
- Die Komponente liest den Context über `useTranslationsOrNull()` (wirft NICHT
  ohne Provider — der Block rendert auch auf der 404-Fallback-Chrome) und hat
  einen Per-Feld-Fallback, falls die Global-Gruppe fehlt.

## QA-Iteration 2 (06.11.2026) — deployed as `e497df4`: Card-Eyebrows, Hero-Varianten, Legal-Content im CMS

Erprobt auf Prod (`mostheimer.de`) gegen die Screenshots aus `mostheimer-screenshots-2026-11-05.zip`.

### Eyebrows sind optional, nie ein Platzhalter

- `CardHeader` (`src/components/ui/industrial.tsx`) hat **kein** Default-Meta mehr und rendert
  **nichts**, wenn weder `label` noch `meta` gesetzt sind. Vorher hängte
  `TechSectionBlock` an jede Karte `meta="tech section"` — auf `/privacy` 20×, auf
  `/contact` 4×, auf `/leadership` 6× (Sah aus wie ein Template-Rest).
- `techSection.sectionLabel` **ist** die Eyebrow. Fehlt sie, gibt es keine Zeile — nie einen
  Blocknamen als Fülltext erfinden.
- Kontextuelle Labels je Seite werden im **CMS** gepflegt (`contact` → `DIRECT CHANNELS`,
  `AVAILABILITY & SCOPE`; `privacy` → `§ 5 DDG / LEGAL NOTICE`, `HOSTING & OPERATION`, …;
  `leadership` → `ENGINEERING LEADERSHIP 01/02`, `ENABLEMENT & ADRs`).

### Hero: `home` vs. `compact` (Seitenkopf statt Boilerplate)

`HeroBlock` nimmt `variant` (`src/app/(frontend)/[locale]/[[...slug]]/page.tsx` entscheidet):

| variant   | Wo                    | Was                                                                                                         |
| --------- | --------------------- | ----------------------------------------------------------------------------------------------------------- |
| `home`    | nur `slug === 'home'` | volle H1-Größe, Stack-Zeile, Portrait-Box, 4-Metrik-Streifen über volle Breite                              |
| `compact` | jede andere Route     | Breadcrumb-Eyebrow (`Start // Kontakt`), kleinere H1, `line-clamp-3`-Lead, Inline-Metriken, Portrait nur lg |

- Die 4 Metriken (`~10 yrs`, `composable`, `remote (DE)`, `< 24 h`) bleiben als `METRICS`
  in `HeroBlock`, damit sie nicht driften — `compact` rendert sie aber **schmal eingebettet**
  statt als Vollbreiten-Streifen. Die Vorgabe „Metriken nur auf Home" kollidierte mit
  `HeroBlock` als Content-Baustein; wer sie komplett entfernen will, streicht sie im Hero,
  nicht pro Seite.
- `blocks.tsx` und `PreviewBlocks.tsx` reichen `locale` an die lokalisierenden Blöcke durch
  (Timeline-Chip, Case-Study-Spalten, Bento-Chips). **Beide** Dispatcher pflegen.
- `/impressum` ist eine **eigene Route** (`src/app/(frontend)/[locale]/impressum/page.tsx`),
  keine CMS-Seite — sie liefert `hreflang`, aber **keinen** englischen Text (Authoren-Todo).

### Footer-Copyright aus dem CMS

- Neuer `translations.footer`-Block (`rightsReserved`, `eyebrow`), Migration
  `20261106_095612_add_footer_translations` + Daten-UPDATE für `de` im selben Lauf.
- **Lokalisierte Globals mit `fallback: true`:** der englische `Read` liefert Werte, die
  faktisch aus dem deutschen Datensatz stammen (hier: Cookie-Copy), obwohl der lokale Dev-Datensatz
  für `en` keine eigene Zeile hat. Beim Vergleich Dev↔Prod also nie „nur weil die API etwas
  zurückgibt" auf korrekte Locale schließen.

### Proxy/Standalone: `_next` ist keine Locale

- Beim manuellen Start des Standalone-Servers (`node .next/standalone/server.js`) matcht der
  Proxy-Matcher zuerst `^/(?!(de|en))` und **nicht** wie in Produktion `_next`. Ergebnis:
  `/_next/static/...` landete in `handleLocalizedRequest` → Slug `_next` → **Postgres-Fehler
  `invalid input value for enum _locales: "_next"`** und ungestylte Seiten.
- Fix (zwei Schichten): `proxy.ts` skippt `/_next` explizit **und** `pathnameToSlug` gibt für
  Pfade mit `.` `null` zurück. Nie „wegsehen" — ohne Skip ist jeder Asset-Request eine Query.

- **`.next/static` fehlt nach `rm -rf .next/cache`:** `cp -r .next/static .next/standalone/.next/static`
  muss danach **neu** laufen; `cp -r` legt bei existierendem Ziel ein `static/static` an.
  Vor jedem Screenshot-Check: `curl -o /dev/null -w '%{content_type}' <css-url>` muss `text/css`
  liefern — sonst prüft man ungestyltes HTML.

### Impressum ist eine CMS-Seite unter alter URL

- `/impressum` bleibt Route (`STATIC_CHILD_ROUTES` im Proxy), rendert aber die **CMS-Page
  `imprint`** über `getCachedPageBySlug('imprint', locale)` — Tag `cms:pages:imprint`, also
  greifen die normalen Publish-Hooks + Edge-Purge. Der statische Hardcode (inkl. `§ 5 TMG`)
  ist weg; DE/EN-Copy wird ausschließlich im Admin gepflegt.
- `KeyFactActionButton` funktioniert dort ohne `TranslationsProvider`-Annahme (useTranslationsOrNull).

### Produktive Payload-Writes über `payload-prod` — Publish-Disziplin

- Ein MCP-`update` **ohne** `draft: false` / explizites `_status` kann das Dokument auf `draft`
  setzen und die publizierte Locale-Zeile leeren (heute: eine EN-Seite war ~1 min leer).
  Regel: Locale lesen → mergen → **komplett** mit `draft: false` + `_status: 'published'`
  zurückschreiben → re-read verifizieren.
- Nach Schema-Änderungen (`footer`, `contactActions`) lehnt das **laufende** Prod-Schema
  unbekannte Keys ab (`Unrecognized key`), bis das Deploy mit der Migration durch ist —
  Content-Writes mit neuen Feldern also **nach** dem Deploy nachziehen.

### Edge-Purge nach Deploy ist nicht garantiert

- Heute gemessen: nach dem Deploy lieferte `/de/impressum` noch `cf-cache-status: HIT` mit
  `Age` ~53 000 s (altes Objekt), Cache-Buster dagegen die neue Version. Das Deploy-Purge-Skript
  hat diese Objekte nicht evictet.
- Nach jedem Deploy deshalb **nachmessen** und bei Bedarf einen gezielten
  `{files:[…]}`-Purge auf die Content-URLs beider Hosts fahren (ein Request, Free-Plan-Budget),
  danach erneut `cf-cache-status`/Inhalt prüfen (MISS → 200 mit neuem Inhalt).
- `CardHeader` uppercased seine Labels in der UI — CMS-Labels normal schreiben
  (`Anbieterkennzeichnung`), Großschreibung ist keine Redaktionsaufgabe.

## Workflow-Regeln

1. **Nach jeder Dateiänderung** `npm run lint:fix` ausführen.

2. **Kein `any`** – immer konkrete Typen verwenden.
3. **Keine `eslint-disable`-Kommentare** – Code stattdessen korrigieren.
4. Nach Payload-Schema-Änderungen `npm run generate:types` ausführen.
5. Pfad-Aliase (`@/*`) für Imports bevorzugen.
6. **Vor jedem Commit** AGENTS.md aktualisieren (siehe [AGENTS.md-Pflege](#agentsmd-pflege)).
7. **Nach jedem Commit** einen Pull Request öffnen, sofern für den aktuellen Branch noch keiner existiert (`gh pr create`).
8. TypeScript nach Änderungen validieren: `tsc --noEmit`.
9. Nach Komponenten-Änderungen Import Map neu generieren: `payload generate:importmap`.

## AGENTS.md-Pflege

Vor jedem Commit wird diese Datei auf Aktualität geprüft und bei Bedarf ergänzt. Ziel ist kontinuierliche Verbesserung der Verhaltensregeln, damit bekannte Fehler nicht erneut auftreten.

### Was dokumentiert werden soll

- **Neu entdeckte Fehlerquellen** – Muster, die zu Bugs oder Laufzeitfehlern geführt haben
- **Projektspezifische Eigenheiten** – Abweichungen vom Standard-Verhalten von Next.js, Payload oder Tailwind
- **Bewährte Lösungen** – Konkrete Code-Patterns, die sich als korrekt erwiesen haben
- **Verworfene Ansätze** – Lösungen, die nicht funktioniert haben, mit Begründung

### Prozess

1. Vor dem Commit: Rückblick auf die gemachten Änderungen
2. Fehler oder Lernpunkte aus der Session identifizieren
3. Relevante Abschnitte in AGENTS.md ergänzen oder korrigieren
4. Veraltete oder falsche Regeln entfernen
5. AGENTS.md in denselben Commit aufnehmen (`git add AGENTS.md`)

### Gelernte Fehler (laufend ergänzt)

- **[Diagnose/Fonts] „Body-Klasse verschwindet nach Hydration" war KEIN Font-Bug — es war ein React-Tree-Totalabsturz** (05.11.2026). Live-Symptom auf **allen** Frontend-Routen (`/de`, `/en`, `/de/case-studies`, `/de/settings`, `/de/impressum`, `/de/contact`): Server-HTML korrekt (`<html lang="de" class="dark">`, `<body class="S5Rq9G_variable _5Hl15a_variable font-body antialiased">`), nach dem Laden aber `document.body.className === ''` und `getComputedStyle(h1).fontFamily` = `system-ui, "Segoe UI", Roboto, …`. Das sah nach einem `next/font`-Scoping-Problem aus und wurde als solches (falsch) dokumentiert.

  Tatsächliche Ursache: **nicht** die Font-Tokens. Next hatte den kompletten React-Tree verworfen und durch seine Error-Shell ersetzt:

  ```
  document.documentElement.id      === '__next_error__'   ← der eigentliche Beweis
  document.documentElement.class   === null               ← auch <html> verliert "dark"!
  document.body.textContent         ~ "This page couldn't load / A server error occurred"
  Konsole                          ~ "Minified React error #441"
  ```

  Weil **beide** Root-Attribute (`<html class="dark">` **und** `<body class="…">`) gleichzeitig verschwinden, kann die Ursache keine body-lokale Klassenzuweisung und keine Token-Kaskade sein — das ganze Dokument wurde ersetzt. Ein „Font-Fix" (Font-Variablen auf `<html>`, Tokens nach `:root`) hätte daran **nichts** geändert.

  **Diagnose-Regel (verbindlich):** Eine fehlende Body-Klasse ist **kein** Beweis für einen Hydration-/Font-Bug. Vor jeder Font-Diagnose zwingend prüfen: (1) `document.documentElement.id === '__next_error__'`? (2) Konsole auf `#441` / Error-Boundary-Meldungen? (3) Ist `<html class>` ebenfalls weg (dann Tree-Discard, nicht CSS)? (4) `document.querySelector('h1').textContent` — steht dort eine Fehlermeldung statt der Überschrift?

  **Behebung:** Ein **einfacher Redeploy** (Merge von PR #57 = `09667ee`, der ausschließlich Migrations-/Type-Dateien änderte, **kein** App-Code) hat den Fehler behoben. Kein Code-Fix war nötig. Korrelation mit dem Cache-Header-Problem unten (`/_next/static/*` wird `immutable` für 1 Jahr und über Cloudflare gecacht, während die Chunk-Dateinamen über Deploys **stabil** bleiben) — die genaue `#441`-Triggerkette wurde **nicht** vollständig bewiesen (vom Auftraggeber depriorisiert).

- **[Fonts] Verifizierter IST-Zustand der Font-Ebene — bitte NICHT erneut „reparieren"** (05.11.2026, live gemessen auf `/de` und `/en`, nach dem Redeploy):

  | Check                                               | Wert                                                                              |
  | --------------------------------------------------- | --------------------------------------------------------------------------------- |
  | `getComputedStyle(h1).fontFamily`                   | `"Space Grotesk", "Space Grotesk Fallback", ui-sans-serif, …`                     |
  | `getComputedStyle(document.body).fontFamily`        | derselbe Stack                                                                    |
  | `document.fonts.check('700 40px "Space Grotesk"')`  | `true`                                                                            |
  | `document.fonts.check('400 12px "JetBrains Mono"')` | `true`                                                                            |
  | `<html>` / `<body>` Attribute                       | `class="dark"` / `class="S5Rq9G_variable _5Hl15a_variable font-body antialiased"` |

  Design ist intakt: **Space Grotesk** für Headings + Body, **JetBrains Mono** für Code/Metadaten/Tags. Aufbau: `next/font` setzt die Variablen (`--font-space-grotesk`, `--font-jetbrains-mono`) als Klassen auf dem `<body>`; die Stack-Tokens (`--font-space-grotesk-stack` → `--font-heading`/`--font-body`/`--font-mono` …) liegen deshalb **bewusst im selben Scope** (`body { … }` in `globals.css`), weil ein Token in `:root`, das `var(--font-space-grotesk)` referenziert, dort _invalid at computed-value time_ wäre und leer vererbt würde. `@theme` deklariert die Font-Namespace-Tokens nicht (siehe Kommentar dort). **Verifikation immer über `document.fonts.check(...)` + `getComputedStyle(h1).fontFamily` im echten Browser**, nicht über das Vorhandensein von CSS-Regeln oder Klassen im Server-HTML.

- **[Cache/Deploy] `/_next/static/*` = über Deploys hinweg **stabile** Dateinamen, aber `immutable` für 1 Jahr und Cloudflare-Cache davor** (05.11.2026, verifiziert). Gemessen:

  ```
  curl -I https://mostheimer.de/_next/static/chunks/0fkvblgiahdcs.js
    cache-control: public, max-age=31536000, immutable
    etag: W/"7547-1a1a8e9d478"        (Edge, age ~33000s)
    last-modified: Wed, 04 Nov 2026    (Edge = alter Deploy)
    cf-cache-status: HIT
  # mit Cache-Buster (?nocache=…), am Edge vorbei:
    etag: W/"7547-1a1aae0aef0"
    last-modified: Thu, 05 Nov 2026    (Origin = aktueller Deploy)
  ```

  Zwei unabhängige Builds (verschiedene `buildId`: `R8rhf4k4hJ1NzNwQgCEsu` vs. `a0M9HE5GJnCR_Xd_1x3lO`) emittieren **identische** Chunk-Namen (`07lthtoft5uqb.js`, `0fkvblgiahdcs.js`, …) — die URL `/_next/static/chunks/0fkvblgiahdcs.js` zeigt also über Deploys hinweg auf **unterschiedliche Inhalte**, wird aber 1 Jahr `immutable`-gecacht. Die CSS-Chunk-Namen änderten sich zwischen Builds (`2dy0uvsr3271r.css` vs. `0kravsi33yf3x.css`), die JS-Namen nicht. Genau dieses Muster erzeugt „läuft im CI, beim Besucher kaputt": ein Client kann HTML des neuen Deploys mit JS/CSS eines alten Edge-Cache-Eintrags mischen — ohne Revalidierung, weil `immutable` sie verbietet.

  **Wichtig:** `Cache-Control` für diese Assets ist **nicht** über `next.config.ts` `headers()` überschreibbar (Next-Doku, `headers.md` §Cache-Control: „It cannot be overridden"; `self-hosting.md`: „It cannot be overridden"). Ein Header-Patch in `next.config.ts` ist also **kein** gangbarer Weg.

  **Empfohlene Optionen** (nicht angewendet, Entscheidung offen):
  1. **Skew Protection** via `deploymentId` (Next 16, `next.config.ts` bzw. `NEXT_DEPLOYMENT_ID`): hängt `?dpl=<deploymentId>` an alle Static-Asset-URLs, setzt `x-deployment-id` auf Navigationen und erzwingt bei Mismatch eine Hard-Navigation. Löst die Asset-Mischung an der Ursache. **Achtung:** Static Assets werden dadurch nach jedem Deploy erneut geladen (~1 MB) — der Cache-Gewinn der `immutable`-Header sinkt; `'use cache'`-Keys invalidieren bei jeder Deploy-ID (hier unkritisch, Deploys sind selten).
  2. **Cloudflare-Purge nach Deploy** (z. B. Coolify-Deploy-Hook → CF-Cache-Purge für `/_next/static/*`): behebt den Edge-Stale-Teil, lässt aber Browser-Caches (1 Jahr `immutable`) unberührt.
  3. Nichts tun + im Deploy-Runbook vermerken: Bei „Seite lädt nicht / Hydration bricht" zuerst Hard-Reload + CF-Cache prüfen.

  **Regel:** Nach jedem Deploy bei unerklärlichem Client-Crash zuerst `last-modified`/`etag` eines Chunk-Files am Edge gegen einen Cache-Buster-Request vergleichen (`cf-cache-status`). Weichen sie ab, ist es Cache-Skew, kein App-Bug.

- **[i18n] `de`-Diagramm-Copy war korrekt, `en` leakt Deutsch (offen)** (05.11.2026): Der `architectureDiagram`-Block auf `home` (id 4) rendert auf `/de` vollständig deutsch (4 Layer × 3 Prinzipien). Ein erneutes Schreiben der deutschen Texte ist **nicht** nötig und wurde bewusst unterlassen (kein Busywork, kein Überschreib-Risiko). Tatsächliches Problem an anderer Stelle: `de` und `en` sind im `translations`-Global und bei mehreren `home`-Blöcken **byte-identisch** — `en` erbt die deutschen Texte (bekannt, siehe „Still wrong" in `.visual-test/HANDOVER-UI.md`). Wer `en` „repariert", muss zuerst prüfen, ob die Quelle tatsächlich der `en`-Locale-Eintrag ist und nicht ein Fallback.

- **[Payload/Seed+Drafts]** `payload.create` bei drafts-enabled Collections defaultet `_status: 'draft'` — seeding-created Seiten waren unsichtbar für die published-only Public-Reads (Gate 404 trotz erfolgreichem Write). Merke: ein Create ohne explizites `_status: 'published'` + `draft: false` landet als Draft. **Heute gilt:** Content wird via Payload-MCP gesetzt (dort `_status`/`published` explizit mitgeben); der frühere Live-Hotfix via REST `PATCH /api/pages/<id>` ist **nicht mehr erlaubt** (siehe „Payload-MCP"). (04.11.2026, /skills-404 nach Seed; Regel verschärft 05.11.2026).

- **[Payload/Blocks]** `layout`-blocks-Field ist **NICHT jsonb**: Payload 4 + Postgres normalisiert jeden Blocktyp in eigene Tabellen (`pages_blocks_<slug>` + `pages_blocks_<slug>_items` + `_pages_v_blocks_<slug>*`-Versions-Tabellen). Neuer Blocktyp = **IMMER `npx payload migrate:create <name>`** (Snapshot-Diff, `*.json` mitcommitten) + Deploy erst danach — sonst seedet Local API gegen `relation "pages_blocks_skillset" does not exist` (500). Falsche Annahme „Block = JSON im layout-Field → keine DDL" (04.11.2026, Skillset-Feature; Seed 500, Migration nachgereicht).
- **[Payload/Blocks]** `type: 'text', hasMany: true` in einem Block (z. B. `tags` als „array of text") erzeugt KEINE block-spezifische Tabelle, sondern eine **geteilte Join-Tabelle pro Collection** (`pages_texts` + `_pages_v_texts`), diskriminiert über die `path`-Spalte — anders als `type: 'array'`-Felder, die `pages_blocks_<slug>_<field>`-Tabellen bekommen. Auch das ist echte DDL in der Migration (kein jsonb), also normal committen. (04.11.2026, spec-rebuild-Blöcke CaseStudy/Timeline/Testimonial/TechRadar).

- **[Coolify/Build] `payload build` (v4-beta.6) bricht DB-less-Build (03.11.2026, PR #28-Revert `fix/db-less-build`):** Das Aggregat-CLI (`payload build` = importmap+types+next build) lädt die Payload-Config über `createRuntime` bei Build initial und initialisiert den Postgres-Adapter → `Error: DATABASE_URL is missing` (`envConfig` hard-fail). Bricht den Coolify-Build (`is_buildtime:false` → keine DB-Env im Build-Container), während die klassischen CLI-Subkommandos (`payload generate:importmap`/`generate:types`) env-less funktionieren. Lokal grün, weil Projekt-`.env` die `DATABASE_URL` liefert — Docker-Repro bestätigt Fehler nur ohne .env. Fix: `build` bleibt `next build`; Re-Trial-Bedingung: Datenbank-tolerantes Runtime-Load in Payload (createRuntime ohne DB für generate-only) oder Coolify-Prod-abweichendes Build-Env. Besehen in `node_modules/payload/dist/cli/runtime/createRuntime.js`.

- **[Next-16/ensureStatic]** `ensureStatic` (seit 16.4.0, braucht `cacheComponents` + `partialPrefetching`): `'shell'` ist der aktuell genutzte Level für `settings` + `impressum` (App Shell des default-Link-Prefetchs muss statisch). `'navigation'` (vollstatisch, hart validiert) verlangt eine statisch prüfbare Route — mit dem dynamischen `[locale]`-Shell (Streaming) und dem Frontend-Datencache bricht der Build mit `static-route-dynamic`. **Update 05.11.2026:** der frühere Grund (NotFoundGate als bewusster Blocking-Render im Layout) ist entfallen — der Gate ist entfernt, der 404-Status entsteht im Proxy. Ein Upgrade auf `'navigation'` ist damit wieder prüfbar, aber NICHT verifiziert; nicht ohne Messung anheben.

- **[TS 6/Upgrade]** TypeScript 6.0.3 (01.11.2026, exakt gepinnt, letzte JS-Compiler-Serie vor TS 7 — TS 7 native hat keine JS-API, typescript-eslint-Peer `>=4.8.4 <6.1.0` zwingt zu <6.1): tsconfig braucht `types: ["node"]` (TS 6 defaultet `types: []` → sonst `process.env`-Typing weg) und `baseUrl` ist deprecated/entfernt — `paths` funktionieren ohne (Entries relativ zur tsconfig); Projekt nutzte baseUrl nur als paths-Präfix, kein Code-Change nötig. Verify-Kette (tsc/lint/generate:types/build/vitest) lief ohne weitere Anpassungen durch.
- **[TS/TS7-Hybrid]** Natives TS 7 (Go-Compiler, keine JS-API) parallel als Alias-DevDep `"@typescript/native": "npm:typescript@7.0.2"` (EXAKT pinnen, kein `^` — dist-tag latest wandert; `@typescript/native` existiert nicht auf npm, `npx @typescript/native` → E404). TS 6.0.3 bleibt kanonisch (typescript-eslint-Peer <6.1, Payload-CLI/tsx/next build laden `require('typescript')`). Fallstricke: (1) `.bin/tsc` bei zwei Packages mit `bin: tsc` wird von npm **lautlos last-wins** verlinkt — im Projekt resolved `npx tsc` dadurch jetzt auf TS 7.0.2 (nicht TS 6!), deshalb Skript **Direkt-Pfad-Pflicht**: `node node_modules/@typescript/native/bin/tsc --noEmit`; Kanonisch tsc-Aufrufe nur via explizitem `node node_modules/typescript/bin/tsc`. (2) Next 16 `useTypeScriptCli` resolvet das echte `typescript`-Package (unberührt → Build-Autorität bleibt TS 6). (3) TS7-Advisory `npm run typecheck`: 0 exit, ~1.0 s vs. TS6-TSC 3.1 s (ohne npm-Overhead). (4) Keine Shim-Variante (`typescript: npm:@typescript/typescript6`) — kein `bin.tsc`, bricht Next-CLI-Discovery. Upgrade-Pfad zu echtem TS 7 erst wenn typescript-eslint #10940/#12803 (TS7-API) und vercel/next.js #97334 (Shim-Aliase) released sind.

- **[Payload/Secret-Rotation] `PAYLOAD_SECRET` NIEMALS naiv per Coolify-PATCH tauschen — zerstört die API-Keys (MCP!)** (05.11.2026, verifiziert gegen die installierte Payload-Version + Docs). Das Secret ist **nicht** nur ein JWT-Signaturschlüssel: es **verschlüsselt die `api_key`-Felder at rest und bildet den `api_key_index`** (HMAC), über den API-Keys nachgeschlagen werden. Ein reiner Env-Swap macht damit **jeden** API-Key unlesbar → der Payload-MCP (`Authorization: users API-Key …`) authentifiziert nicht mehr, bis re-keyed ist. Stand der Messung: genau ein User (`agent@mosthi.de`) hat einen aktiven Key (`api_key`/`api_key_index` gesetzt), die anderen zwei nicht. Passwort-Logins bleiben unberührt (per-User-Salt, kein Secret). Korrekter Ablauf (alle Bausteine sind in `payload@4.0.0-beta.6` vorhanden, `payload/dist/auth/rotateSecret.d.ts`):
  1. Neues Secret erzeugen, als aktives `secret` setzen **und** das alte in `previousSecrets: [...]` (`buildConfig`) aufnehmen — beides als Env (`PAYLOAD_SECRET` neu, `OLD_PAYLOAD_SECRET` alt), `is_buildtime: false`.
  2. Deployen; in diesem Fenster verifizieren alte JWTs weiter, neue Daten werden unter dem neuen Secret geschrieben.
  3. `rotateSecret({ payload, oldSecret, dryRun: true })` → dann ohne `dryRun` laufen lassen: re-keyed `apiKey`/`apiKeyIndex` idempotent und fail-closed (Zeile, die zu keinem Secret passt, bricht ab, ohne zu schreiben).
  4. Erst **nach** erfolgreichem Re-Key `previousSecrets` leeren und erneut deployen.
     Merke: Die Rotation invalidert **alle** Admin-Sessions per Design (Re-Login nötig) — das ist erwartet, nicht ein Fehler. Ein Deploy ist nur nötig, weil `previousSecrets` Config ist; ohne Schritt 1+2 gibt es kein Zero-Downtime-Fenster.

- **[Payload/Upload]** `media`-Collection erlauben nur explizite image-mimeTypes (`image/png`, `image/jpeg`, `image/webp`, `image/avif`) — SVG ausgeschlossen (XSS via Upload-Storage), kein Wildcard `image/*`. User-Auth-Cookies via `cookies: { secure: true, sameSite: 'Strict' }` in der Users-Collection-Config gehärtet (Live-Preview-iframe ist same-origin → Strict ok).
- **[Sicherheit]** ~~Seed-Routen (`/api/seed-home`, `/api/seed-globals`)~~ — **entfernt am 05.11.2026.** Die Routen (samt `src/app/api/_seedGuard.ts` und `ALLOW_SEED`) sind gelöscht; **Content wird ausschließlich via Payload-MCP gesetzt** (Verbot + Ausnahmen siehe Abschnitt „Payload-MCP"). Nicht wieder einführen. Die generelle Regel bleibt: externe API-Routen nie ohne Auth-Gate + Prod-Gate, Error-Responses nie mit Stack/Debug-Details (nur serverseitiges `console.error`).
- **[Payload-Admin]** `admin.components.actions`-Einträge sind direkt `CustomComponent` (= `PayloadComponent`; String-Pfad via importMap baseDir oder `{ path }`) — kein `{ Component: '...' }`-Wrapper (TS2353). Custom-Views (`AdminViewConfig`) dagegen WOHL mit `Component`, `path`, `meta`. `@payloadcms/ui`-Button: `buttonStyle="destructive"` (kein `'error'`).
- **[Cache]** `revalidateTag` in Next 16 verlangt 2-Arg `revalidateTag(tag, 'max')` (Single-Arg deprecated → TS-Fehler); `connection()` kommt aus `next/server` (nicht `react`) und muss inside `Suspense` laufen, sonst blockierende Navigations-Shell (Next-16 cacheComponents).
- **[TS]** "Cannot find module" auf Barrel: Ursache war das falsche Pfadlevel (`../cache/frontendCache` statt `../cache/frontend/frontendCache`) — zuerst Pfadlevel/Trace-Resolution (`tsc --traceResolution`) prüfen, nicht TS-Config fixen.
- **[Deployment]** Cloudflared-Tunnel + Traefik `is_force_https_enabled=true` (default) → Redirect-Loop (Tunnel-Ingress trifft Traefik auf :80, wird zu https geforced, Cloudflare ruft wieder http auf … endloser Redirect) → Lösung: `docker_compose_domains` mit `"is_force_https_enabled": false` per PATCH setzen (Tunnel/Cloudflare übernimmt HTTPS-Terminierung).
- **[Deps/Audit]** Transitive Critical-CVEs (z. B. dompurify 3.4.15 via monaco-editor/@payloadcms/ui) werden von `npm audit fix --package-lock-only` nicht gehoben, wenn der betroffene Range von einer Zwischen-Dep gepinnt ist → Lösung: npm-`overrides`-Block in `package.json` (exakte Version, z. B. `"dompurify": "3.4.17"`) + Lockfile-Regen. Begleitender Rollback der Zwischen-Dep (monaco 0.57.0→0.56.0) ist okay, solange das Audit danach nicht schlechter ist. Lockfile-Regen mit Remote-Tarball-Deps braucht `NPM_CONFIG_ALLOW_REMOTE=all` (npm ≥ 12).
- **[Payload-V3→V4-Migration]** Deployment ohne `src/migrations` → frisches Postgres-Volume ohne Schema (App-Container bootstrapped die DB nicht). → Lösung: generierte Migrationen committen; frisches Volume über One-Shot-Tooling-Container (`npx payload migrate`) bootstrappen — das CI-Script (`payload migrate && next build`) läuft im Standalone-Image nicht.
- **[Migration-Generierung]** Vor Postgres-only diffte `payload migrate:create` mit Default-sqlite-Adapter Postgres-Snapshots (`concurrently`/`method`-Index-Keys) → Drizzle-Zod-Validation-Fehler; es brauchte `DATABASE_TYPE=postgresql DATABASE_URL=postgresql://x:x@localhost:5432/x npx payload migrate:create <name>` als Prefix. Seit Postgres-only (01.11.2026) ist der postgresAdapter der einzige/Default-Adapter — `npx payload migrate:create <name>` diffed direkt gegen den Postgres-Snapshot, Live-DB nicht nötig.
- **[Migrations-Data-Default]** Auto-generierte `migrate:create`-Migrationen übernehmen Feld-Default-Datenblind (beim Draft-Feature-Aktivieren: `pages_locales._status DEFAULT 'draft'` → Bestandsdocs wurden draft, Public-Read published-only lieferte Null → gesamt /en 404 auf Prod). → Flow: nach migrate:create immer Datenspalten-Defaults prüfen; für Bestandsdaten-Defaults direkt handgeschriebene Daten-Korrektur-Migration hinterher (Guard IS DISTINCT FROM), zusätzlich Prod-Daten-Hotfix während Deploy.
- **[Coolify/Domain-Routing]** `docker_compose_domains`-PATCH akzeptiert in der aktuellen Coolify-Version nur `name`/`domain`/`redirect` — `is_force_https_enabled` im JSON führt zu 422 („Only name, domain, and redirect fields are supported"). Force-HTTPS ist App-Setting/Default, nicht Domain-Item.
- **[Sicherheit]** Container-Env-Probe (`docker exec <app> env`) druckt `DATABASE_URL` inkl. Passwort in den Chat → Lösung: nie Env-Werte ausgeben; bei Leak `POSTGRES_PASSWORD` rotieren via Postgres-`ALTER USER` + Coolify-Env-PATCH (`PATCH /applications/{uuid}/envs`) – Volume-Reset nicht nötig; App-Env via Force-Redeploy propagieren.
- **[Next-16/Streaming] Unbekannter Slug lief HTTP-200 statt 404** (final behoben 05.11.2026): sobald die Shell streamt (Suspense-Fallback/`loading.tsx`) oder `generateMetadata` auflöst, ist der Status auf 200 fixiert (Doku: Streaming page responses begin with a `200` status code). `notFound()` aus Page UND `generateMetadata` half NICHT (live gemessen). **Lösung:** Status im **Proxy** setzen (`NextResponse.next({ status: 404 })`), Route rendert normal, `[[...slug]]/not-found.tsx` fängt das `notFound()`. `rewrite(..., { status: 404 })` funktioniert NICHT (wird zu 307). Der frühere NotFoundGate im Layout ist entfernt und bleibt entfernt (siehe Abschnitt 404-Handling). Verifikation: `/de/dehj`, `/en/nix`, `/de/foo/bar/baz` → 404 mit lokalisierter Seite inkl. Header/Footer; `/de`, `/en`, `/de/leadership` → 200.
- **[Payload-Version] Upgrade beta.6 → beta.7 (07.11.2026)** — alle `@payloadcms/*`-Pakete + `payload` exakt auf `4.0.0-beta.7`; `@payloadcms/next` peer verlangt weiterhin `next >=16.4.0 <17` (16.4.5 ok), `graphql ^16.8.1` (16.14.2 ok). Die einzige Schema-Änderung ist additiv: Migration `20261107_112826_add_session_refresh_columns` (`refresh_count`/`refreshed_at` auf `users_sessions` + `_users_v_version_sessions`, nullable) aus dem neuen Feature „refresh tokens". Upgrade-Flow: `package.json` pinnen → **`node_modules` + `package-lock.json` löschen und frisch installieren** (inkrementelles `npm install` scheitert mit `ERESOLVE` „Conflicting peer dependency: payload@4.0.0-beta.11", weil npm die alt gepinnten `@payloadcms/*`-Peers nicht auflösen kann) → `npx payload migrate` → `generate:types` + `generate:importmap` → lint/typecheck/vitest/`npm run build` → Standalone-Smoke (`/de`, `/en`, `/admin`, `/api/health`, 404-Slug). Verhaltens-Notiz: `auth.refreshTokens` ist **opt-in** (Feld bleibt aus, Login liefert weiterhin nur `token`); der `-original`-Suffix für retained upload originals entfällt — nicht relevant, weil `media` keine `retainOriginal`-Nutzung und keine solchen Dateien hat. Import-Map-Regenerierung: beta.7 schreibt **ohne** Semikolons (Prettier-konform), Diff ist rein kosmetisch.
- **[Payload-Version] Upgrade beta.7 → beta.11 (23.11.2026)** — alle `@payloadcms/*` + `payload` exakt `4.0.0-beta.11`; `next` 16.4.6 / `react` 19.3.1 erfüllten die neuen Peers bereits. **Node-Minimum neu `^24.22.3 || >=26.13.1`** (beta.9) — Dockerfile pinnte schon `node:26.13.1-alpine3.24`, lokal war 26.13.0 im Einsatz (npm-Warnung, kein Build-Bruch; `nvm install 26.13.1`). Schema-Änderungen (Migration `20261123_161222_beta11_schema_and_icon_enum`): `users_sessions`/`_users_v_version_sessions` + `label`/`type`/`metadata` (Session-Metadaten), `media`/`_media_v` + `_stored`/`_transforms`/`original__stored`/`variants_*__stored` (neues File-Transformer-Contract: nur das Original wird gespeichert, Varianten werden request-time erzeugt) — alles additiv/nullable. Zweiter Teil derselben Migration ist **kein** Payload-Thema: der `icon_name`-Enum der feature_grid/skillset-Blöcke driftete durch `lucide-react` 1.76.0 (PR #117) gegen den Snapshot (48 Icons neu, 8 `Fold*`/`Unfold*`/`SquareCenterline*`/`TrianglesCenterline*` entfernt) — Prod-Daten enthielten 0 Zeilen mit den entfernten Namen, sonst wäre der `SET DATA TYPE`-Cast hart gescheitert. **Merke:** `npm run lint` nach `npm run build` hängt, weil `prebuild` den Storybook-Bundle nach `src/public/storybook/` schreibt und `eslint.config.mjs` dieses (gitignored) Verzeichnis NICHT ignoriert → vor Lint `rm -rf src/public/storybook` oder `globalIgnores` erweitern. ERESOLVE beim Lockfile-Update (wie bei beta.7): `npm install --package-lock-only --force` löst es, Diff bleibt auf Payload + 3 Transitives (`deepmerge` raus, `@vscode/diff` rein) begrenzt.
- **[Payload-beta.6/LocalAPI]** Local-API-Default hat sich geändert — Local-Operations defaulten `overrideAccess: false`, Int-Test `tests/int/api.int.spec.ts` schlug mit „Forbidden" fehl; Fix: `overrideAccess: true` im Test (bewusster Stack-Verifikations-Bypass).
- **[Payload-LocalAPI]** `revalidateTag`-Fortschritt via tsx-Subprozess-Script (Local API) → `Invariant: static generation store missing` → `safeRevalidate` skippt. Verifizier-Tooling für OSR: Mutieren statt via Subprozess via REST `PATCH /api/pages/<id>?locale=en` (Cookie-Session) — Hooks feuern dann im Next-Server-Kontext.
- **[Feature-Rückbau] Wartungsmodus komplett entfernt (05.11.2026)** — nicht neu bauen ohne Auftrag. Entfernt: `src/components/MaintenanceScreen.tsx`, `src/cms/maintenance/*` (`state`/`snapshot`/`server`), `src/cms/globals/siteSettings/maintenance.ts`, `src/cms/globals/translations/maintenance.ts` (Gruppe `translations.maintenance`), Felder `maintenanceMode`/`maintenanceWindow`/`maintenanceMessage`, `CACHE_TAGS.maintenance` + `revalidateMaintenanceCache()`, der `maintenanceMode`-Branch **und der `payload.auth()`-Read** im `[locale]`-Layout. DB-Rückbau als **neue** Drop-Migration `20261105_140354_remove_maintenance_mode` (`DROP COLUMN IF EXISTS`), die alte `20261101_194051_maintenance_mode` bleibt unangetastet (Historie append-only). Lernpunkt: ein Session-Read (`payload.auth()` im Layout, nur für „eingeloggte Admins sehen die echte Seite") ist die teuerste Art, eine Shell zu bauen — er zwingt die komplette `LayoutShell` in den per-Visitor-Pfad und entwertet `'use cache'`. Wird so ein Feature angefragt, den Auth-Check in einen eigenen Suspense-Boundary legen statt um den ganzen Shell.
- **[Cache/OSR] „Globals revalidieren, Pages nicht" (04.11.2026, Root-Cause verifiziert):** Next 16 markiert Invalidierungen als In-Doubt-Timestamp (`revalidatedAt`); ein Cache-Entry ist nur stale, wenn `entry.timestamp <= revalidatedAt` (`node_modules/next/dist/server/lib/incremental-cache/file-system-cache.js`). `revalidateTag(tag, 'max')` (= 1-Jahr-Stale-Fenster) liefert bei Treffer weiter den ALTEN Entry und revalidiert nur im Hintergrund — im langlaufenden Container ohne neuen Route-Request kommt nie frische Daten. Zusätzlich cacht der Layout-Entry SiteSettings+Navigation zusammen (`cms:global:*`), deshalb fiel ein Globals-Flush spürbar aus dem Cache. **Fix:** `safeRevalidate(tag, label, 'blocking')` → `revalidateTag(tag, { expire: 0 })` (Read-your-own-writes); `revalidatePagePathCache` invalidiert zusätzlich das Domain-Tag `cms:pages`. Merke: für CMS-Content NIE `'max'` verwenden.
- **[Next-16/Headers]** Security-Header auf `next.config.ts` (HSTS/nosniff/Referrer/Permissions-Policy, scobio2026-Muster — non-CSP-Teil): `X-Frame-Options: DENY` NICHT nutzen bei Payload-Live-Preview (Admin embeddet `/preview` Route als iframe; gleiche Origin) → SAMEORIGIN. **SAMEORIGIN allein reicht NICHT** — siehe Live-Preview-Eintrag unten (`frame-src 'self'`).
- **[Live-Preview/CSP] Der Blocked-Frame-Placeholder im Admin kam von `frame-src` des EINBETTENDEN Dokuments, nicht von `frame-ancestors`/`X-Frame-Options`** (05.11.2026, lokal am Prod-Standalone-Build bewiesen).

  Symptom: Live Preview im Admin zeigt „Dieser Inhalt ist blockiert …" (Chrome/Android), obwohl `/de/preview` mit 200 + `X-Frame-Options: SAMEORIGIN` + `frame-ancestors 'self'` antwortet und `payload.auth()` den User sauber liefert (Preview war NICHT auf „Kein Zugang" gefallen).

  Beweis (Konsole des **Admin**-Dokuments beim Framen der same-origin Preview):

  ```
  Framing 'http://127.0.0.1:3005/de/preview?slug=home' violates the following
  Content Security Policy directive: "frame-src https://www.googletagmanager.com".
  The request has been blocked.
  ```

  Ursache: `next.config.ts` setzte global `frame-src https://www.googletagmanager.com` (nur GTM-iframe) — **ohne `'self'`**. `frame-src` steuert, was das Dokument SELBST einbetten darf; das Admin-Panel embeddet `<iframe id="live-preview-iframe" src="<admin-origin>/<locale>/preview?slug=…">`. `X-Frame-Options`/`frame-ancestors` regeln nur die Gegenrichtung. Wirkungslos geprüfte Hypothesen: (a) Origin-Mismatch — Payload löst relative `livePreview.url`-Pfade per `formatAbsoluteURL()` gegen `window.location.origin` auf (`@payloadcms/ui/dist/utilities/formatAbsoluteURL.js`), Preview-Origin ist also deterministisch die Admin-Origin; Alt-Domains 301-en auf `mostheimer.de`; (b) `SameSite=Strict` auf `payload-token` — Cookie-Send entscheidet die Site, nicht die Origin, und `Strict` blockt nur Cross-**Site**; (c) `cacheComponents`/`connection()` — die Route rendert pro Request (`cache-control: private, no-cache, no-store`, kein `use cache` im Layout-Shell, `data-x-preview-probe` änderte sich bei zwei identischen Requests).

  Fix: `frame-src 'self' https://www.googletagmanager.com` (Enforce **und** Report-Only), `frame-ancestors 'self'` + `X-Frame-Options: SAMEORIGIN` bleiben unverändert strikt. Verifikation lokal: Admin-Edit-View → iframe lädt Preview-Inhalt, keine CSP-Violation (`/tmp/opencode/preview-check.png`), anonymer Aufruf ohne Cookie liefert weiter „Kein Zugang". **Lehre:** Ein blockierter same-origin-iframe immer erst über die Konsole des **embedder**-Dokuments prüfen (`frame-src` / „Refused to frame"), nicht über `frame-ancestors` am eingebetteten Dokument — die beiden Direktiven sind entgegengesetzte Richtungen.

  **Erledigt 05.11.2026 — `router.refresh()`/Reload-Ansätze sind ABGELÖST durch `useLivePreview`.** Der Preview-Inhalt ist jetzt eine **Client-Komponente** (`src/components/preview/PreviewLive.tsx`, `'use client'` + `@payloadcms/live-preview-react`), die die Admin-Formularwerte clientseitig merged und aus **Daten** rendert (Preview-Block-Dispatcher: `src/components/preview/PreviewBlocks.tsx`). Die Offen-Notiz gilt nur noch historisch.

- **[Live-Preview/useLivePreview] Kein `router.refresh()`, kein Reload — der Preview rendert aus GEMERGTEN DATEN** (05.11.2026, Prod-Standalone gemessen).

  **Aufbau (Verantwortungsgrenze Server/Client, verbindlich):**

  | Ebene                                                                        | Wo                                                                                                | Bemerkung                                            |
  | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
  | Auth-Gate (`payload.auth()` + `payload-token`-Cookie)                        | `src/app/(frontend)/[locale]/preview/page.tsx` (Server)                                           | **darf nie** in den Client wandern                   |
  | Draft-Fetch (`draft: true`, `overrideAccess: false`, `depth: PREVIEW_DEPTH`) | dieselbe Page (Server) → `initialData`                                                            | Ergebnis ist der **einzige** Datenweg in den Browser |
  | Rendering + Live-Merge                                                       | `src/components/preview/PreviewLive.tsx` (`'use client'`, `useLivePreview`) + `PreviewBlocks.tsx` | Blocks sind reine Prop-Renderer → client-tauglich    |

  Warum die naheliegenden Wege alle scheiterten (jeweils gemessen, nicht vermutet):

  | Ansatz                                            | Ergebnis                                                                                                                                                                                                                    |
  | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `router.refresh()` (Payload `RefreshRouteOnSave`) | RSC-Fetch `?_rsc=…` kommt (200), aber der Baum wird **aus dem prerenderten Shell** bedient → iframe bleibt auf dem alten Stand. Next-Docs (`use-router.md`): „`refresh()` … does **not** invalidate the server-side cache." |
  | `location.reload()` bei `payload-document-event`  | Funktioniert (Draft-Fetch ist `no-store`, ~1 s), ist aber ein **Voll-Reload pro Save**: Typing erscheint nicht live, Scroll-/Formularzustand im Frame geht verloren, und der Admin muss den `ready`-Handshake neu machen.   |
  | Admin-Formular-State clientseitig mergen          | **Funktioniert und ist der jetzige Weg** — keine Navigation, Live-Typing, Save ohne Roundtrip.                                                                                                                              |

  **Warum es jetzt funktioniert:** Der Blocker war **nicht** die Message-Zustellung (die kam immer an), sondern der Versuch, einen _Server-Render_ zu erzwingen: `RefreshRouteOnSave` → `router.refresh()` reichte mit `cacheComponents` + gestreamter `[locale]`-Shell (`connection()`) keinen neuen RSC-Payload durch; `location.reload()` war der Workaround, weil der einzige Weg zu „Save sichtbar" ein frisches Servierdokument war. `useLivePreview` braucht keinen Server-Render: die Admin-`payload-live-preview`-Message enthält die **Formularwerte**, der Hook holt sie sich per `POST /api/pages/<id>` mit `X-Payload-HTTP-Method-Override: GET` (→ populated/localized wie ein Find, Auth via Cookie `credentials: 'include'`) und re-rendert React aus **Daten**. Keystroke-für-Keystroke-Merge, kein Reload, kein Cache-Tag, keine OSR-Frage.

  Verifizierte Nachrichtenlage (`@payloadcms/ui` `LivePreviewWindow`, Beta.6): `payload-live-preview` (bei **jedem** Form-Change, trägt die Formularwerte, `origin = Admin-Origin`), `payload-document-event` (nach Save/Publish). `ready` meldet der Preview an `window.opener ?? window.parent` — der Hook macht das selbst (`ready()` in `@payloadcms/live-preview`); ohne diesen Handshake bleibt `appIsReady` false und der Admin postet **gar nichts**.

  **Gemessene Belege** (Prod-Standalone, Playwright, `/de/preview?slug=home` im Admin-iframe): Tippen im Heading-Feld → Preview-H1 ändert sich **live** (`FRESH-…` → `FRESH-… LPTEST`), `framenavigated` im iframe: **0** während Tippen, **0** nach „Save Draft", **0** nach Revert+Save. Screenshots: `/tmp/opencode/lp-before.png`, `lp-typing.png`, `lp-after.png`. `/de/preview` ohne Cookie → weiter „Kein Zugang" (200), `/de/dehj` → 404 unverändert.

  **Gotchas / Regeln:**
  - `PREVIEW_DEPTH` liegt in `src/cms/preview/constants.ts` und wird von Server-Fetch **und** Hook importiert — getrennte Kopien driften und Relationships kommen als id statt Objekt zurück.
  - **`serverURL`** kommt aus den Request-Headern (`x-forwarded-proto` + `host`) als Prop; er ist gleichzeitig `postMessage`-Origin-Filter (`event.origin === serverURL`) und Basis der Merge-URL — nie aus der Message lesen.
  - Ein Merge-Dokument ist **Formulardaten**, keine gefetchte `Page`: ein gerade angelegter Block kann ohne `blockType` ankommen → `isRenderableBlock()` filtert, sonst crasht der Frame.
  - **`components/blocks.tsx` NICHT `'use client'` machen:** die Preview hat einen eigenen Dispatcher (`PreviewBlocks.tsx`), also ein **typgespiegelter** Switch (neuer Blocktyp muss in beiden stehen). Der öffentliche Pfad bleibt Server-Component-Struktur. Gemessen (Chunks nach `/_next/static/`): `/de` 531.1 KB → 533.3 KB (**+2.2 KB, +0.4 %**, 12 Chunks vorher wie nachher, kein Live-Preview-Fragment auf `/de`/`/de/leadership`); `useLivePreview` liegt nur im Preview-Pfad (`0u39oviivm7mp.js`, ~40 KB, nur `/de/preview`). Die ±2 KB sind der neu gebaute, inhaltsgleiche Shell-Chunk (Turbopack-Shuffle), nicht die Preview.
  - Der Merge-Request geht per `fetch` gegen `serverURL` → **`connect-src 'self'`** in der CSP ist Pflicht (vorhanden).
  - **Test-Falle (kostete mehrere Fehlmessungen):** Der Admin merkt sich die zuletzt benutzte Locale (`locale`-Preference). Wer `#field-layout__0__heading` füllt, während der Preview `/de/preview` zeigt, schreibt in die **en**-Locale und sieht nie eine Änderung — die Preview war korrekt, die Erwartung nicht. Vor Live-Preview-Tests `iframe.src` prüfen (`/en/` vs `/de/`) und in dieser Locale editieren.
  - Verifikations-Hinweise: Admin-Login im E2E braucht einen **frisch gesetzten** Passwort-Hash (Local-API-`update` schreibt den Hash erst beim Speichern zuverlässig — nach jedem `tsx`-Update neu einloggen); Live Preview ist ein **icon-only** Toggle (`.doc-header button[aria-label*="Live Preview" i]`, nicht visible → `state: 'attached'`); DE-Locale über `?locale=de` in der Admin-URL.

- **[CSP]** Nonce-CSP in `proxy.ts` verboten (Next-Docs: Nonce erzwingt all pages dynamic → zerstört cacheComponents/ISR). Enforce-CSP folgt Nonce-freiem Docs-Muster: `script-src 'self' 'unsafe-inline'` (`unsafe-eval` nur dev), `style-src 'self' 'unsafe-inline'`; Der frühere verschärfte Report-Only-Header (script/style-src strict) ist **entfernt** (18.12.2026, siehe Lighthouse-Eintrag): ohne Report-Endpoint war er nur in DevTools sichtbar, meldete jedes Inline-Skript/-Style als Issue und drückte Lighthouse Best Practices auf 77. Einen unsafe-inline-Abbau sauber messen: temporär Header setzen, nie dauerhaft in Prod. Nonce/Hash-Alternative wäre `experimental` SRI (statisch-kompatibel).
- **[Consent/CSP]** Inline-`<head>`-Bootstrap (`dangerouslySetInnerHTML`) braucht unter der Nonce-freien CSP `script-src 'self' 'unsafe-inline'` — vorhanden. Ohne `connect-src` blockiert `default-src 'self'` JEDEN GTM-Beacon (fetch/sendBeacon an `google-analytics.com`), obwohl `script-src` das Container-Script erlaubt; beides zusammen testen, nicht nur das Script-Load. (05.11.2026, GTM-Feature.)
- **[Consent/Migration]** Feldgruppe in einer localized-Global-Definition (`Translations.cookies`) ohne Migration = `translations`-Global 500 in Prod, sobald die Definition auf `main` ist (Payload selektiert alle konfigurierten Felder). Neue Globals-Felder immer im selben Merge wie die Spalten-Migration ausliefern; rein additive `ADD COLUMN IF NOT EXISTS … DEFAULT … NOT NULL` füllt Bestandszeilen ohne Backfill. (05.11.2026, PR #57.)
- **[Consent/State]** Banner blieb nach Klick auf „Nur notwendige"/„Alle akzeptieren" offen, obwohl die Entscheidung korrekt in `mosthi.consent.v1` landete: `visible = mounted && (open || initialConsent === undefined)`. Der `initialConsent`-Anteil war für Erstbesucher DAUERHAFT `true` (nie nachbelegt), damit konnte `setOpen(false)` den Banner nie schließen — und bei unveränderten Toggles bailt React sogar gänzlich ohne Re-Render aus. Fix: explizites `undecided`-Boolean als EINZIGER Auto-Open-Trigger, das `decide()` (und `closeIfDecided`) auf `false` setzt; Toggle-/Speicher-Init kommt aus EINEM `getStoredConsent()`-Read im Lazy-Initializer. Merke: „automatisch offen" nie als Ableitung aus einem State formulieren, den der Schließ-Pfad nicht selbst mutiert — es braucht ein Flag, das der Aktions-Handler explizit löscht. Repro-Beleg: genau 2 Render-States (`mounted:false/true`) vor+`open:false` nach Klick, Banner trotzdem sichtbar. (05.11.2026, Bugfix.)
- **[Dev/Client]** `next dev` (Turbopack) in diesem Setup hydratisiert KEINE Client-Komponenten (Header-Suche inert, Banner erscheint nicht, HMR-Websocket `ERR_INVALID_HTTP_RESPONSE`, keine Console-Errors). Consent-/Client-Verhalten daher IMMER gegen den Produktions-Standalone-Build prüfen: `npm run build`, `cp -r public .next/standalone/ && cp -r .next/static .next/standalone/.next/`, dann `node .next/standalone/server.js` (nicht `next start` — warnt bei `output: 'standalone'`). Playwright-Browser: `chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })`, weil die lokal installierte Playwright-Revision nicht zur Projekt-Version passt. CLS immer als **Delta** messen (mit vs. ohne Banner via vorbelegtem `mosthi.consent.v1`): Hero-Typing-Animation trägt ~0.021 vorbestehend bei, der Consent-Banner exakt 0. (05.11.2026, GTM-Verifikation.)
- **[Cache/Statics] „Unstyled Seite" = Cloudflare-Catch-all setzte `no-store` auf `/_next/static`** (05.11.2026, Prod-Bug). Symptom: HTML kam aus dem Edge-Cache (`HIT`), CSS/JS fehlten beim Besucher → Seite mit Inhalt, aber ohne Styles. Header-Beweis: der **Origin** lieferte korrekt `public, max-age=31536000, immutable` (geprüft via `ssh coolify "curl -sI http://127.0.0.1:3300/_next/static/…"`), durch Cloudflare kam dieselbe URL als `public, max-age=31536000, immutable, no-store` mit `cf-cache-status: BYPASS`. Ursache: die Catch-all-Response-Regel `no-store` (`20ea9da823…`) hatte die Expression `not (<content paths>)` — `/_next/static` ist **kein** Content-Pfad, also **matchte** die Catch-all-Regel die Assets und hängte `no-store` an. `no-store` gewinnt gegen `immutable` → Cloudflare cacht nie. `next.config.ts` war unschuldig (`headers()` setzt nie `Cache-Control` für Assets; Next-Doku: „cannot be overridden"). Fix: eigene `_next/static`-Regel **vor** der Content-Regel **plus** `_next/static` aus der Catch-all-Expression ausnehmen (zweiter Auswertungs-Pass!). Merke: „Catch-all `not (content)`" ist **kein** Catch-all für „nicht cachebar", sondern für „alles, was ich nicht bedacht habe" — jeder neue cachebare Pfad (`/_next/static`, `/fonts`, `/media`) muss dort ausgenommen werden, sonst stiller `BYPASS`.
- **[Cloudflare/Zone-Scope] Zwei Zonen existierten, aber nur EINE hält Content-Cache — die zweite zu purgen war reine Budget-Verbrennung** (Politik-Wechsel 05.11.2026). Cloudflare-Purges sind **zonen-scoped**, es gibt keinen host-basierten Purge; eine URL aus Zone B an `/zones/<A>/purge_cache` liefert **`success: true` und evictet nichts**. Das war ursprünglich als Grund fürs Purging BEIDER Zonen dokumentiert (`mosthi.de` + `mostheimer.de`), ist aber nach der Domain-Konsolidierung falsch herum: `mosthi.de`/`www.mosthi.de` beantworten nur noch **301** auf `https://mostheimer.de` (Traefik-Custom-File), und Redirect-Antworten liegen nicht als Content-Objekte im Edge-Cache. Ein Purge dort evictet also nichts und kostet einen der 5 Free-Plan-Requests/min. **Neue Politik:** gepurgt wird ausschließlich Zone `97b8bfd76c5ddbe777f5f185631859bc` (`mostheimer.de`) mit **beiden** Hosts `https://mostheimer.de` + `https://www.mostheimer.de`; Legacy-Hosts werden aus jeder Purge-Liste gefiltert (`resolveOrigins`/`contentOrigins`, Host-Filter in `purgeUrlsByZone`). `CLOUDFLARE_PURGE_ZONES` ist optional; ohne Wert greift genau EINE Zone (Default-Id, überschreibbar via `CLOUDFLARE_ZONE_ID`) — **nie** eine zweite implizit. Die generelle Lehre bleibt: Zonen-Scope ist real, `success: true` beweist nichts, und eine Zone, die nur redirectet, gehört nicht in die Purge-Liste.

- **[Cloudflare] `purge_everything` ist für einzelne Content-Objekte ebenfalls KEIN garantierter Flush** (05.11.2026, gemessen): zwei `purge_everything` (Operator-Skript `cf-purge.mjs --everything` im Container + MCP `POST /zones/{zone}/purge_cache`) plus ein URL-Purge lieferten alle `success: true`, während `/de` und `/en` weiter `cf-cache-status: HIT` mit **monoton wachsendem `Age`** (3536 → 3643 s) und der alten `last-modified` blieben. Gegenbeweis gleicher Zeitpunkt: `/de/impressum` wurde nach dem Purge mit `Age` 374 neu gecacht, und `/de?cb=<rand>` (Cache-Buster) liefert den aktuellen Stand vom Origin. Diese beiden Edge-Objekte altern also aus, statt zu purgen. Konsequenz: „API sagt success" ist bei **jedem** Purge-Typ kein Wirksamkeitsbeweis — immer `cf-cache-status`/`Age` nachmessen; bei hartnäckig bleibenden Objekten mit Cache-Buster gegen den Origin vergleichen, um Origin- von Edge-Problemen zu trennen.

- **[Cloudflare] Purge-by-Tag ist in diesem Setup ein stiller No-op** (05.11.2026, gemessen): Header-Transform-Rule setzt `Cache-Tag: mosthi-html` (Header ist in der Antwort sichtbar), `POST /purge_cache {"tags":[…]}` ⇒ `success: true`, aber das Objekt bleibt `HIT` mit monoton steigendem `Age` (445 → 449 → 453 s). Purge-by-tag ist damit **kein** Weg zur strukturellen Asset-Ausnahme; URL-Purge + Filter (`isPurgeablePath`) ist die funktionierende Variante. „API gibt 200" ist **kein** Beweis, dass ein Purge gewirkt hat — immer `cf-cache-status`/`Age` nachmessen.
- **[Cloudflare/Redirect]** Trailing-Slash-Regel: Free-Plan kann **kein** `regex_replace` in `target_url` (Fehler „not entitled … Business plan or a WAF Advanced plan"), und `if()`/`len()`/`sub()` sind dort **nicht** im Sprachumfang (`unknown identifier`). Funktioniert: `ends_with(path,"/") and path ne "/"` + `concat("https://", http.host, substring(http.request.uri.path, 0, -1))` + `preserve_query_string: true`, Status 308. `substring(…, 0, -1)` schneidet genau ein Zeichen — kein Regex, plan-konform.
- **[Cloudflare/Cache] 404-Poisoning bei Origin-Ausfall — die Content-Regel MUSS `http.response.code` prüfen** (07.11.2026, live reproduziert). Stoppt man den App-Container, verschwinden die Coolify/Traefik-Labels; der Catch-All (priority -1000) liefert den Placeholder. Die Content-Response-Rule (Host + `/de…`) überschrieb dessen `no-store` mit `s-maxage=2592000`, die Cache-Rule hatte `404 → 2592000` → der 404 wurde **30 Tage** gecacht und blieb nach dem Restart (`HIT 404`, Age 15). Plain-Restart purged nicht (`[cf-purge] … already purged — skipping`). Fix: Content-Regel nur `http.response.code lt 400`, 404/5xx fallen in die Catch-all-`no-store`-Regel, 404-`status_code_ttl` entfernt; Placeholder liefert für die Site-Hosts **503**. Verifiziert: erster Request während Ausfall → 404 `BYPASS`, zweiter → `BYPASS`, nach Restart → 200 `MISS`. **Lehre:** ein Placeholder, der 404 statt 5xx liefert, ist Gift für `stale-if-error` und für jede 404-TTL.
- **[Cloudflare/Cache] `/` (Sprach-Redirect) darf nicht in die Content-Cache-Regel** (07.11.2026, gemessen). Der Proxy entscheidet `/` per `Accept-Language` (`de` → `/de`, sonst `/en`); Cloudflare ignoriert `Vary`. Die Content-Rule ergänzte `s-maxage=2592000` auf den 307 → der erste Besucher fror die Sprache 30 Tage ein (`en-US` bekam `location: /de`, Age 61 184). `/` ist von CMS-Hooks nicht purgbar (`edgePurgePathsForTag` kennt nur `/de`/`/en`). Fix: `/` am Edge per `Accept-Language` redirecten (zwei Dynamic-Redirect-Rules, 307, Query bleibt) — kein Origin, kein Cache-Objekt; der Proxy-Fallback negotiiert weiterhin. Kein Cloudflare-Cache-Key-Vary auf Free.
- **[Cloudflare/Cache] Prefix-Match `/de` fängt `/design` & Co.** (07.11.2026). `starts_with(path, "/de")` matcht auch `/design`, `/demo`, `/eng…`; der sprachabhängige 307 wurde 30 Tage gecacht. Fix: segment-exakt (`path eq "/de" or starts_with(path, "/de/")`, analog `/en`). Ein einzelner alter HIT bleibt bis zum Purge — nach dem Regelwechsel Prefix-Purge (`prefixes: ["mostheimer.de/de","mostheimer.de/en"]`) fahren.
- **[Cloudflare/Cache] `status_code_ttl` überschreibt `s-maxage`** (07.11.2026, Doku + Messung). Die Cache-Rule `2xx = 86400` kappt **alle** 2xx, inklusive `/_next/static` (1-Jahr-Header) und Text/OG. Deshalb eigene Cache-Rules mit `override_origin`: static `31536000`, text `3600`, og/media/favicon `86400`. Der 30-d-`stale-if-error` bleibt trotzdem als Ausfall-Puffer. `s-maxage` im Response-Header ist für Besucher sichtbar, die echte Edge-TTL kommt aus `status_code_ttl`/`override_origin`.
- **[Cloudflare/Zone] „alle Rules löschen" reicht für `mosthi.de` nicht** (07.11.2026). Zone `mosthi.de` hat jetzt **eine** Regel: `cache: false` für `mosthi.de`/`www.mosthi.de`; Response- und Dynamic-Redirect-Ruleset gelöscht. Ohne diese eine Regel cached Cloudflare per Default weiter statische Extensions und 301s (`cache_level: bypass` ist als Zone-Setting **ungültig**, API 1007). Ergebnis: `301` + `cf-cache-status: DYNAMIC`, kein `Age`. Die Trailing-Slash-Regel lebt jetzt in der `mostheimer.de`-Zone (host-exakt apex); die alte mosthi-Regel listete `mostheimer.de`-Hosts, war dort aber zone-scoped wirkungslos.
- **[Cache/Warming] Warming erst nach Public-Release-Match** (07.11.2026). Nach dem Purge wird `https://mostheimer.de/api/health` gepollt, bis sie **dieselbe `release`** wie der lokale Container meldet; sonst würde das Warming während des Traefik-Switch die **alte** Release-Version vom noch aktiven Container wieder einlagern. Erst dann Routen + Assets durch den Edge holen. Bei fehlendem Match: Skip mit Warnung (Deploy bleibt grün). `--warm-only` (Cron/Operator) überspringt Purge/Marker/Token; Deploy-Warm läuft nur bei `failed === 0`.
- **[Cache/Warming] Bild-Assets brauchen relative CSS-Auflösung** (07.11.2026). `next/font` referenziert Fonts in CSS als `url(../media/<hash>.woff2)`; ein naiver `/_next/static/`-Regex findet sie nicht. Der Warm-Extraktor löst `url(...)` gegen die **CSS-URL** auf (→ `/_next/static/media/…`) und sammelt aus HTML `src`/`href`/`poster`/`srcset`/`imagesrcset`, `<meta og:image|twitter:image>` sowie `/favicon.ico` (Content-Hash-Query). `/media/*` und `/api/media/file/*` sind jetzt 1 d cachebar (Response-Rule entfernt `no-store`), `/og` 1 d, Favicon 1 d; 7-Tage-Cron hält sie warm, 30-d-`stale-if-error` überbrückt längere Ausfälle.
- **[Coolify/Scheduled Task] Wochen-Warm** (07.11.2026): App `mostheimer` (`vcfotnzye7fklxrh10i81npl`), Task `node /app/scripts/cf-purge.mjs --warm-only`, Cron `0 4 * * 1` (Montag 04:00). Kein Token nötig, kein Purge, keine Marker-Datei; läuft im App-Container. Kill-Switch `CF_WARM=0` wirkt auch hier.
- **[Cloudflare/Response] `set_cache_control` mit `max-age: 0` überschrieb die Browser-TTL der Bilder** (07.11.2026, Review). Die Content-Vorlage setzte `max-age=0` für **alle** Regeln; damit bekamen `/og`, `/media/*`, `/api/media/file/*` und `/favicon.ico` trotz `next.config`-`max-age=86400` ein `max-age=0` (jeder Bild-Request revalidiert). Fix: eigene `assetDay`-Vorlage mit `max-age=86400` für OG/Media/Favicon; Content behält `max-age=0`. Live: Favicon/OG `max-age=86400`, `HIT`.
- **[Cloudflare/Cache] Origin-404 trug öffentliche Cache-Header** (07.11.2026, Review). `next.config.ts` `headers()` ist statusunabhängig; der 404 vom Origin hatte `public, s-maxage=86400`. Bisher schützte nur die Response-Catch-all-Regel. Fix: Cache-Rule setzt **zusätzlich** `status_code_ttl` 4xx/5xx = `-1` (no-store) — zweite Schicht. Live: 404 `no-store` `BYPASS`.
- **[Coolify/Env] `CLOUDFLARE_ZONE_ID` zeigte auf die Legacy-Zone** (07.11.2026, Review). Prod + Preview standen auf `fc81dba8…` (`mosthi.de`); solange `CLOUDFLARE_PURGE_ZONES` gesetzt ist, gewinnt die Map (Log: Zone `97b8bfd7`). Fällt die Map weg, gingen Purges still an die falsche Zone (`success:true`, evictet nichts). Fix: beide Envs auf `97b8bfd7…` gesetzt, Kommentar „fallback only".
- **[Cache/Purge] 100-URL-Cap verwarf silently** (07.11.2026, Review). `sendPurge` slice-te auf `MAX_URLS_PER_REQUEST` und zählte trotzdem alle URLs. Fix: Warnung `[cf-cache] … URL(s) not purged` + Zählung nur der gesendeten URLs. Heute 40 URLs, unkritisch; bei Wachstum sichtbar.
- **[Cache/Root] `/` wird am Edge redirected, nicht gecacht** (07.11.2026). Free kann keinen Cache-Key nach `Accept-Language` (nur Enterprise; `Vary` wird ignoriert). Ein gecachter negotiated Redirect würde die Sprache des ersten Besuchers 30 d einfrieren. Fix: zwei Dynamic-Redirect-Rules am Edge — `lower(accept-language) contains "de"` → `/de`, sonst `/en` (307, Query bleibt). **First match wins**, die deutsche Regel steht deshalb vor dem Fallback. Kein Origin, kein Cache-Objekt, im Ausfall weiter 307. Der Proxy-Fallback negotiiert weiterhin (lokal/direkt).
- **[Turbopack/Stale-Cache #2]** `npm run build` im frisch erzeugten Worktree panickte mit `invalid utf-8 sequence of 1 bytes from index …` (SourceMap-Asset), obwohl derselbe Commit auf `origin/main` sauber baute. Ursache: vererbter/inkrementeller `.next`-Zustand aus dem Worktree-Anlegen (Nutzer lesen `node_modules`/`.next` vom Haupt-Checkout). Fix: `rm -rf .next` und erneut bauen → grün. Merke (wie beim `@tailwindcss/turbopack`-Fall): bei „Build-Panic ohne Codebezug" **zuerst** `.next` löschen, bevor Deps/Code verdächtigt werden.
- **[Coolify/Build-ARGs]** Coolify injiziert ALLE App-Envs als Build-ARGs (unabhängig von Compose-Refs) → Secrets landen in `docker history`-Layer. Fix: Coolify-Env-Flag `is_buildtime: false` (REST PATCH envs) + Compose-`$SECRET`-Referenzen entfernen. Nach jedem Deploy: `docker history <image> | grep -iE 'SECRET|DATABASE'` (presence-only, nie Werte drucken).
- **[Turbopack/Standalone] `file-type` braucht `strtok3` explizit im Standalone-Build** (09.11.2026). Symptom: **alle** Bilder auf `/de/projects` (und jede `/api/media/file/*`-URL) antworten **500**, nicht 404 — die Dateien liegen aber korrekt und vollständig in `/app/public/media/`. Im Log:

  ```
  ERROR: Cannot find module '/app/node_modules/strtok3/lib/index.js'
         imported from /app/node_modules/file-type/source/index.js
  ⨯ internal image response failed for /api/media/file/<name>-768x432.png 500
  ```

  Ursache: Payloads Upload-MIME-Erkennung ruft `file-type.fromFile()`, das `strtok3` nur über `importAtRuntime('strtok3')` = `import(variable)` nachlädt. Turbopack kann das nicht tracen und kopiert nur den **statisch** importierten Subpath (`strtok3/core` → `lib/core.js`); `lib/index.js`, `types.js`, `FileTokenizer.js` und `NotRegularFileError.js` fehlen im Image. Messbar im Container: `docker exec <app> node -e "require('strtok3')"` → `MODULE_NOT_FOUND` (gegen `require('strtok3')` im **Standalone-Ordner** lokal reproduzierbar).

  **Fix — beide Teile nötig (einzeln jeweils verifiziert unzureichend):**
  1. `serverExternalPackages: ['file-type', 'strtok3', 'token-types', '@tokenizer/inflate']` in `next.config.ts` — Paket bleibt external, ganze Dateien werden kopiert statt gebündelt.
  2. Statischer Side-Effect-Import in der Payload-REST-Route (`src/app/(payload)/api/[...slug]/route.ts`): `import 'strtok3';` — zwingt Turbopack, den **Package-Entry** zu tracen.

  **`outputFileTracingIncludes` ist hier wirkungslos:** Next 16 überspringt den kompletten Include/Exclude-Pass unter Turbopack (`build/index.js`: `if (bundler !== Bundler.Turbopack && …) collectBuildTraces(…)`) — die Globs sind ein stiller No-op. `@tokenizer/token` ist **nur types** (`.d.ts`) und `peek-readable` ist kein Dep von `strtok3` v10 — keines davon listen (fehlender Pfad bricht den Build).

  **Verifikation:** `[ -e .next/standalone/node_modules/strtok3/lib/index.js ]` + `cd .next/standalone && node -e "require('strtok3')"`, danach in Prod `curl -s -o /dev/null -w '%{http_code} %{content_type}' https://mostheimer.de/api/media/file/<name>-768x432.png` → `200 image/png` (vorher 500).

- **[Secure-Cookie]** `cookies: { secure: true }` + Safari: Secure-Cookie wird auf `http://localhost` NICHT gesetzt → Dev-Login in Safari bricht (Chrome/FF ok, localhost gilt dort als secure context). Hinweis-Only.
- **[CORP]** Media wird auch via `/api/media/file/:file*`-Endpoint ausgeliefert → CORP-Header doppelt setzen (beide Paths in `next.config.ts` `headers()`).
- **[ESLint/FlatConfig Overrides]** Spätere Entries in `eslint.config.mjs` gewinnen per-File: `files: ['src/migrations/**']` → `unused-imports/no-unused-vars: 'off'` für Payload-Codegen-Hook-Signaturen (`payload/req/db` ungebraucht). Override VOR dem globalen Plugin-Block wird stillschweigend von dessen Regel-Definition zugeschlagen (21 Warnings blieben) — Exemption gehört ans Array-Ende.
- **[Next-16/Metadata-File-Conventions]** `opengraph-image.tsx` (und alle Metadata-Dateikonventionen) sind im optionalen Catch-All `[locale]/[[...slug]]` NICHT colocierbar — Build bricht mit `Optional catch-all must be the last part of the URL` (die interne Metadata-Route `opengraph-image-<hash>` wird als Kind-Segment hinter den optionalen Catch-All gehängt; verifiziert 16.4.5). Per-Page-OG-Images stattdessen: explizite `openGraph.images` in `generateMetadata` → dedizierte Route `/og` (src/app/og/route.tsx; Query-Params t/s/loc, searchParams = on-demand ƒ). Zwei Folge-Constraints: (a) der Proxy (src/proxy.ts) redirectet `/og` sonst ins Locale-Format (307 für OG-Crawler) — exakt `/og` in die Skip-Liste (matcher skipped nur `_next`/`admin`/`api`/dot-Paths); (b) die `/og`-Route legitimiert die API-Route-Ausnahme (PNG-Byte-Response für externe OG-Fetcher, kein Write, daher keine Server Action). Zusätzlich: `src/public` ist im Dev-Server NICHT erreichbar (Docker kopiert es erst in den Runner unter /app/public) — statische Text-Assets wie `llms.txt` gehören als Route-Handler (`src/app/llms.txt/route.ts`, default-cached ○, kein DB-Read, Konstante in `src/cms/aeo/llmsTxt.ts`).
- **[Turbopack/Stale-Cache]** `Error: Cannot find module '@tailwindcss/turbopack'` beim Build, obwohl das Package installiert ist (npm ls sauber) → Stale-Turbopack-Build-Cache aus der Phase VOR `npm ci`/Node-Modules-Wechsel (Worktree über hart kopiertes node_modules, Concurrent-Prune am Main). Fix: `rm -rf .next` vor Dep-Debugging (verifiziert 03.11.2026).
- **[AEO/SEO-Schema]** JSON-LD- und Metadata-Layer (04.11.2026, Branch `feat/seo-schema-lighthouse`): `Person` (`src/components/StructuredData.tsx`) trägt `jobTitle` (Senior Fullstack Developer), `description`, `sameAs` (GitHub + LinkedIn), `email`/`telephone` (plain — NICHT `mailto:` in `contactPoint.email`, schema.org erwartet die nackte Adresse), `address`, `worksFor` (valantic DXA), `knowsLanguage`; bewusst KEIN `image`, `seeks` oder Verfügbarkeits-Claim. Per-Page-Aufbau: home → `WebSite` + `Person`-Graph; career → `ProfilePage` mit `Person.hasOccupation` aus den Timeline-Einträgen (`parsePeriod` versteht `09/2024`, `Seit 09/2024 – Heute`, `2012 – 2014`; offene Enden liefern nur `startDate`, unklare Strings gar nichts); case-studies → `WebPage` + `ItemList` aus den `caseStudy`-Blöcken (**entfernt** Gate 2 Task 7: Route ist ein 301); tech-radar/leadership/contact → schlanke `WebPage` (heute: architecture/principles/contact, siehe „Routenmodell Plankopf“) (contact zusätzlich mit `Person`-Kontaktknoten); alle übrigen (privacy/imprint) neutraler `WebPage`. Metadaten: `pages` hat KEIN description-Feld → `derivePageDescription` (`src/cms/aeo/pageMetadata.ts`) leitet pro Seite aus dem ersten Block mit ≥ 40 Zeichen ab (hero.subheading → statusBlock.description → techSection.body → caseStudy → lexical richText), kürzt auf ~155 Zeichen an einer Wortgrenze; Seiten ohne verwertbaren Text erben die Layout-Default-Description (kein leeres Tag). `title: { absolute }` verhindert doppelte Brand-Suffixe; `alternates.languages` enthält `x-default` → `/de` (Primäraudienz) — `x-default` IST in Next 16 als `UnmatchedLang` im Metadata-Typ verifiziert (`node_modules/next/dist/lib/metadata/types/alternative-urls-types.d.ts`), die frühere held-back-Notiz war ein false negative. `llms.txt` listet die acht aktuellen Slugs statt der gelöschten (skills/tech-stack/engineering/ai-projects/off-screen/track-record) — seit Gate 2 Task 7 `LLMS_PAGE_SLUGS` (home, architecture, principles, career, projects, contact, impressum, privacy).
- **[Perf/CLS] Hero-Typing-Animation = CLS-Treiber** (04.11.2026, Lighthouse-Snapshot: Performance 85, alle anderen Metriken 100): `TypingHeading` tippte den LCP-Text zeichenweise und ließ die `h1` zeilenweise wachsen — der komplette Content darunter wurde mitgeschoben (gemessen 0.257 Layout-Shift bei 1280×900, ~1/3 Viewport). Fix: Der Wrapper reserviert die **Endhöhe** des Textes an einer unsichtbaren Volltext-Kopie (`ResizeObserver` + `document.fonts.ready` für Resize/Font-Swap) und die Animation läuft darin als reiner Paint-Effekt ohne Reflow; bis zur Messung `min-height: 1em`. Verifiziert im Kontrollharness: 0.115 → 0.000, identische Endhöhe. Merke: Tipp-/Reveal-Animationen auf mehrzeiligen Headings immer gegen die finale Geometrie klemmen.

- **[Perf/CLS] Verbleibender CLS auf `/de` + `/en` = Font-Swap der Hero-Subheadline, NICHT die Typing-Animation** (05.11.2026, Lighthouse mobil). Die H1-Höhenreservierung funktioniert (verifiziert: H1-Höhe konstant 166 px, während der Text von 205 → 297 Zeichen wächst — **keine** Reflow-Bewegung). Der Shift kommt eine Ebene tiefer: `p.mb-8` (Hero-Subheadline, `text-base`) wird zunächst mit `"Space Grotesk Fallback"` gemessen und bricht nach dem Laden der Web-Font auf eine Zeile mehr um.

  Gemessen (Lighthouse-Mobilbreite, Zeilenumbruch-Verhalten):

  | Font                                  | Höhe Hero-`p`     |
  | ------------------------------------- | ----------------- |
  | `"Space Grotesk Fallback"` (vor Swap) | 234 px (5 Zeilen) |
  | `"Space Grotesk"` (nach Swap)         | 260 px (6 Zeilen) |

  Layout-Shift-Eintrag: `startTime ≈ 391 ms`, `value 0.0495`, Quelle `P.mb-8` + CTA-Row. Lighthouse-CLS schwankt dadurch stark (0.309 / 0.58 in zwei Runs, `/de/settings` dagegen 0.000 → seiten-spezifisch, nicht global). Warme Session (Consent gesetzt, Fonts im Cache) misst nur **0.058**, davon ~0.05 der Subheadline-Rest.

  **Bewertung:** vorbestehend (die `display: 'swap'`-Konfiguration und die Fallback-Face stammen aus dem nächsten/font-Setup, nicht aus dieser Änderung) und **nicht** behoben — ein blinder Patch hier wäre Risk ohne Messung.

  **Fix-Kandidaten (nächster Schritt, bewusst nicht angewendet):**
  1. `adjustFontFallback` (Standard bei `next/font`, hier aktiv) liefert für die Subheadline keine ausreichende Deckung, weil sich die **Zeilenanzahl** ändert (5 → 6), nicht nur die Metrik pro Zeile. Wirksam wäre `size-adjust`/`ascent-override` auf einer dedizierten Fallback-`@font-face`-Familie, die auf dieselbe Zeilenanzahl kalibriert ist.
  2. `display: 'optional'` für Space Grotesk: Web-Font wird nur im ersten ~100-ms-Fenster verwendet, sonst bleibt der Fallback für diesen Load → kein Swap-Shift. Trade-off: Erstbesuch sieht ggf. den Fallback (zwei Besuchertypen, unterschiedliche Typo).
  3. Höhen-Reservierung des `p.mb-8` analog zur H1 (feste `min-height` in `em` auf Basis der erwarteten Zeilenanzahl je Breakpoint).
     Merke: CLS-Diagnose auf dieser Site **immer** pro Element via `PerformanceObserver` (`type: 'layout-shift'`, `entry.sources[].node`) machen — Lighthouse-Gesamtwerte schwanken hier zwischen 0.3 und 0.58, ohne dass sich die Substanz ändert.

- **[Perf/CLS] Ursache war die H1 (Typing-Animation ohne SSR-Text), NICHT die Subheadline — behoben 05.11.2026** (`fix/hero-cls`, Branch-PR). Die obige Bewertung „Subheadline-Font-Swap" war **falsch**; per `PerformanceObserver` über 5 Viewports × 2 Locales gemessen:

  | Was                         | Vorher                                                | Nachher                  |
  | --------------------------- | ----------------------------------------------------- | ------------------------ |
  | Quell-Knoten des Shifts     | `p.mb-8`, `dl`-Metrikzeile, CTA-Row, `mt-8`-Stack-Row | —                        |
  | Shift-Zeitpunkt             | 156–277 ms                                            | —                        |
  | CLS `/de` 768 / 1280 / 1920 | 0.0313 / 0.0236 / 0.0107                              | 0.0013 / 0.0032 / 0.0012 |
  | CLS `/de` + `/en` 375 / 390 | **0.000** (schon vorher, Umlaufdominanz)              | 0.0012–0.0029            |
  | Hero-`p`-Höhe vor/nach Swap | **konstant 104 px / 88 px** (kein Muster!)            | unverändert              |

  Widerlegung der Font-These: die Subheadline-Höhe ändert sich über den Font-Swap **nie** (Live-Sampling jedes Frame: 88 px bleibt 88 px). `next/font`s `Space Grotesk Fallback` ist zwar ~20 % schmaler (1180 vs. 1418 px), `system-ui` dagegen ~5 % breiter (1459 px) — beide ergeben bei 672 px Box 3 Zeilen. Erst bei 375–390 px kippt `system-ui` auf 4 (balancierte Wrapper-Box), deshalb dort 0 Shift.

  Echte Ursache: das `<h1>` war im **Server-HTML LEER** (`min-height: 1em`), die Typing-Animation tippte es erst nach Hydration — live getraced: `h1` 69 px (1 Zeile) bei 128 px, dann 138 px (2 Zeilen) bei ~199 ms. Genau dieser Sprung schob Metrik-/CTA-/Stack-Row.

  Fix (`src/components/TypingHeading.tsx`): der **Server rendert den Text jetzt sichtbar** (erste Paint = finale Geometrie). Nach dem Mount übernimmt ein Overlay, dessen Box-Höhe auf die SSR-Höhe gelockt ist (`overflow: hidden`); die Animation startet erst, wenn die **700-Face** geladen ist (`document.fonts.check('<weight> 1em "Space Grotesk")`, 1.5 s Safety-Timeout) — dadurch kein Swap mitten in der Animation. `useSyncExternalStore` (Server-Snapshot `false`) markiert „client-only" ohne `setState` im Effect (ESLint `react-hooks/set-state-in-effect`).

  Verworfen mit Messung: (a) kalibrierte Fallback-Faces (`size-adjust`-Sweep 104–112 %, Arial/system-ui/Palatino) — kein einziger Treffer möglich, weil **kein** Fallback den Vorteil konsistent hält und halb getippte Wörter (`Mayra Osthei|mer`) an willkürlichen Stellen brechen; (b) `display: 'optional'` — hätte den echten (H1-)Shift gar nicht adressiert.

  **Rest-CLS (Footer):** bei schnellem Laden schob `footer.mt-auto` einmal von `y=749` auf `y≈2004` (konstante Höhe 151 px, ~1 von 5 Laden). Ursache war NICHT der Hero, sondern der `Suspense`-Skeleton-Frame — der bringt eigenen Header/Footer mit, die Shell ist während des Streams exakt `100vh` hoch, `mt-auto` legt den Footer an den Viewport-Boden, im nächsten Frame springt er ans Dokumentende (CLS bis 0.4042 bei 375×667). Fix: `@utility min-h-page { min-height: max(100dvh, 1400px) }` in `globals.css`, gesetzt auf Skeleton UND beide Shell-Wurzeln statt `min-h-screen`. Verifiziert 375/390/768/1280 ohne Sprung; 1920×1080 bleibt bei ~50 px, weil der Inhalt (~2000 px) das 1400-px-Reservat übersteigt — neue Inhalte, die darunter bleiben, bringen den Sprung zurück, dann **das eine Reservat** anheben statt pro Seite zu patchen. Messfallen: der Sprung ist nur im Live-DOM-Zustand oder per Screencast sichtbar (nicht in `rAF`) — Details im Git-Verlauf von PR mit `min-h-page`.

  **Zweiter Mess-Fallstrick (wichtig für Nachmessen):** der Rest-CLS nach dem Fix ist **100 % der Typing-Caret** (`span.ml-1.inline-block`, fixe 22×53 px, wandert zeilenweise mit). Gemessen bei 1280: Gesamt 0.0074, davon **non-caret 0.0000**. Ohne Aufteilung nach `entry.sources[].node` sieht das aus wie ein Rest-Shift der Subheadline, ist aber reine Cursor-Position. Für die Akzeptanz zählt der Non-Caret-Anteil.

  **Kaum-Fehler beim Einbau (06.11.2026, live aufgefallen):** die Box-Höhe per `setState` + `useLayoutEffect` zu setzen ist EINEN Frame zu spät — React painted das Overlay erst ungeklemmt (`h1` 485 px) und schrumpfte dann auf 346 px (CLS 0.048 live, obwohl lokal 0.000). Bei kurzem lokalem Copy fiel das nicht auf, weil beide Höhen zufällig gleich waren. Richtig: Clamp **synchron im Ref-Callback** (`node.style.height = staticRef.height`) — der läuft beim DOM-Attach, vor dem Paint. Merke: Geometrie-Reservierung nie über State, wenn das Element im selben Commit schon sichtbar ist.

- **[Perf/CLS] `h1` darf KEIN `display:flex` sein, wenn ein `absolute`-Kind darin liegt** (06.11.2026, der eigentliche Live-Rest). Das Hero-`<h1>` hatte `flex justify-start`. Ein `absolute`-Kind ist im Flex-Kontext **trotzdem ein Flex-Item** und bekommt einen eigenen Platz im Row-Layout — die unsichtbare Mess-Kopie „fraß" Breite, das sichtbare Overlay wurde auf 485 px / **7 Zeilen** gequetscht statt 354 px / 4 Zeilen (in der Live-Messung als `span.block.w-full 184->181` + `p.mb-8 708->567` sichtbar). Fix: `flex justify-start` entfernt (war ohnehin wirkungslos, ein einziges Kind). Merke: Layout-Shift-Untersuchungen immer **auch** die eigenen Container-Displays prüfen — `absolute` heißt nicht „raus aus dem Layout", wenn der Parent Flex/Grid ist.

  Nach dem Fix (Live-Copy, lokal, Production-Standalone): 375 = 0.0033, 768 = 0.0030, 1280 = 0.0067, 1920 = 0.0032 — **non-caret überall exakt 0.0000**, H1-Endhöhen 166/125/346/354 px (= echte Space-Grotesk-Geometrie).

  **Mess-Fallstrick Nummer 2:** bei JS-off/SSR-Messung des Hero-`h1` die **sichtbare** Span nehmen (letztes Kind des `span.relative`-Wrappers). Die unsichtbare Mess-Kopie und der `sr-only`-Span liefern sonst falsche Zeilenzahlen (5 statt 3), was jede Fallback-Kalibrierung unbrauchbar macht.

- **[A11y/Command-Palette] Keycap im Trigger landete IM Accessible Name** (05.11.2026, live gemessen auf `/de`). Der Header-Suchbutton hatte `aria-label={`${t.triggerText}K — ${t.triggerLabel}`}` — also wurde das „K" der `<kbd>` doppelt in den Namen gebaut („SearchK — Search — open command palette"). Ein `aria-label` auf einem `<button>` **überschreibt** zwar den Inhalt als Namen, aber der falsch zusammengesetzte String war die Ursache, nicht das `<kbd>`. Fix: `aria-label={t.triggerLabel}` (identisch zum Mobile-Trigger) **und** `<kbd aria-hidden="true">` — Deko bleibt dekorativ, der Name ist genau ein Label. Verifikation im Accessibility-Tree (Playwright-Snapshot): `button "Search — open command palette"` mit Kind `generic [aria-hidden]: K`. Merke: „Keycap/Hint" gehört **nie** in den `aria-label`-String — bei Buttons mit sichtbarem Text reicht der Text selbst, bei Icon-only der Label; Zusatzinfos wie „⌘K" sind reine Deko.

- **[A11y/Copy-Button] `CopyButton` liest seine Texte aus dem `TranslationsProvider`, nicht als Props** (05.11.2026). `TechSectionBlock` ist eine **Server**-Component; `useTranslations()` gibt es dort nicht, und ein `await getCachedTranslations()` hätte den Block (und damit `BlockRenderer`) **async** gemacht — Kaskade durch den halben Seitenbaum. Stattdessen holt sich `CopyButton` (`'use client'`) die `clipboard`-Gruppe selbst aus dem Context. Fallstrick dabei: `TechSectionBlock` rendert **auch** auf der 404-Fallback-Chrome, wo der Provider fehlt (`SiteChrome showConsent=false`) → `useTranslations()` würde werfen. Dafür gibt es jetzt `useTranslationsOrNull()` (nicht-werfende Variante, neuer Export in `TranslationsProvider.tsx`) plus Per-Feld-Fallback in der Komponente. Annotation: `role="status"` + `aria-live="polite"` **neben** dem Button (nicht im Button) — der sichtbare Label-Text bleibt über Zustände stabil, damit der Accessible Name nicht springt. Fokus-Ring kommt explizit über `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary`; kein CLS, weil nur ein `sr-only`-Span seinen Textinhalt wechselt.

- **[Payload/Migration-Drift] `migrate:create` nimmt fremde Default-Diffs mit** (05.11.2026). Die erzeugte `add_clipboard_translations`-Migration enthielt zusätzlich `ALTER COLUMN "site_name" SET DEFAULT 'Mayra Ostheimer'` — kein Clipboard-Schema, sondern der nachgezogene Default-Drift aus `SiteSettings.ts` (Snapshot trug noch `'Mostheimer'`). Regel: **die generierte Migration vor dem Commit lesen** und fachfremde Statements in ein eigenes Commit/Migration ziehen (oder bewusst lassen, wenn der Default-Drift ohnehin gewollt ist) — sonst koppelt man zwei unabhängige Schema-Themen in einem Rollback. Der Snapshot (`*.json`) bleibt dabei der Wahrheit für den **nächsten** Diff und muss mit dem TS übereinstimmen.

- **[Dev-Server] Stale `next-server` überlebt `rm -rf .next` als Deleted-CWD** (05.11.2026, kostete eine Fehlmessung). Nach `pkill -f "next dev"` lief ein `next-server`-Kindprozess weiter, dessen CWD auf ein **gelöschtes** `.next/standalone` zeigte (`/proc/<pid>/cwd -> … (deleted)`). Der Server antwortete weiter mit **altem** HTML, während die Quelle schon geändert war — es sah aus wie „mein Fix wird nicht übernommen". Diagnose: `lsof -i :3000 -sTCP:LISTEN` → PID → `readlink /proc/<pid>/cwd`. Behebung: `pkill -9 -f next-server` **plus** `pkill -9 -f "next dev"`, warten bis der Port frei ist (`ss -ltnp | grep :3000`), dann neu starten. Merke: „Server liefert alten Stand" niemals am Code debuggen, bevor die **PID und ihr CWD** geprüft sind.

- **[Beiwerk statt Verifikation] `ReleaseGuard` + `sessionStorage` erzeugte beim Messen eine Navigationsschleife** (05.11.2026). Nach mehreren Server-Neustarts mit unterschiedlichen Build-IDs hielt der Tab eine alte Release-ID; der Guard lädt bei Mismatch hart neu, was in der Messsitzung wie ein Endlos-Redirect aussah (`Execution context was destroyed` / „interrupted by another navigation"). Vor Browser-Verifikation daher `sessionStorage.clear()` + `localStorage.clear()` im Tab (oder frischer Context). Kein Produktbug — aber es kostet Messzeit, wenn man ihn nicht kennt.

- **[Brand/Mark] `MarkArtwork.paint()` emittierte `var(--mark-m-left)` für Gradient-Stop 0, CSS deklariert aber `--mark-m-left-0`** (Gate 1, Task 4, vorbestehend auf `main`). Eine nicht deklarierte Custom Property ist „invalid at computed-value time" → Stop 0 ungesetzt = schwarz → sichtbarer Schwarz→Farbe-Verlauf auf M/O. Fix: Array-Slots bekommen den Index-Suffix. `brand.int.spec.ts` prüft jetzt, dass **jede** im gerenderten Mark referenzierte `var(--mark-*)` in `globals.css` deklariert ist (rot ohne Fix).
- **[Fonts/CLS] Schibsted mit `display: 'swap'` ließ das Hero-`h1` beim Font-Wechsel umbrechen** (Gate 1, Task 2). Gemessen non-caret CLS 0.011 (`/de` 1280) und 0.044 (`/en` 375). Fix: `display: 'optional'` + metrische Fallback-Faces (`Atkinson … Fallback`) und `TypingHeading` wartet per `document.fonts.load(...)` statt `check()`. `size-adjust` des Text-Fallbacks war empfindlich: 98.7 % ergab 0.0054 (Umbruch der Hero-Lead), 99.5–101.5 % jeweils 0 — nach Änderungen an Copy/Breite neu messen. **Nachmessung 18.12.2026:** die Hero-Lead (Alt-`HeroBlock`, reiner Atkinson-Body) kippt zwischen 99,375 % (`/en` 375: 0,00779) und 99,4375 % (0); die Plankopf-Fixture bräuchte ≤ 99,375 % → Trade-off, Wert bleibt 100 % (Tabelle unter „Fonts“). Ergebnis kalt/gedrosselt: non-caret CLS 0.0000 auf `/de` + `/en` bei 375/768/1280.
- **[Storybook/Farbmathe] `ctx.fillStyle = css` schluckt ungültige Farben still** (Gate 1, Task 8): ein Tippfehler im Token blieb auf dem Vorwert (`#000`), `rgba(0,0,0,0)` wurde zu `{0,0,0}` und die Kontrastzeile sah plausibel aus. `parseColorWith(ctx, css)` prüft jetzt mit zwei Sentinel-Farben (`#ffffff`/`#000000`) und gibt bei ungültig **oder** Alpha ≠ 255 `null` zurück; die Colors-Story zeigt dann „⚠ nicht auflösbar" (Icon + Text). Absichtlich nicht gegen `paper` komponiert: ein transparenter Token heißt fast immer „Token fehlt", und eine berechnete Farbe würde das als plausiblen Wert tarnen. Chromium normalisiert `oklch()`/`color(srgb …)` über denselben Weg korrekt. Der CSS-Build minifiziert `900ms` zu `.9s` — die Motion-Story rechnet zurück.
- **[Migration] `add_plankopf_blocks` kam churn-frei aus `migrate:create`** (Gate 1, Task 7: nur neue Tabellen/Enums, keine `*_icon_name`-Drops) — die Prüfung bleibt trotzdem Pflicht (Snapshot-Diff gegen den Vorgänger, Enum-Zählung vor/nach up/down/up, Drift-Check mit `< /dev/null`). Auf der Test-DB wurden 12 286 `*_icon_name`-Werte nie berührt; Prod-Daten beweist das nicht. Die Migration läuft mit dem Merge/Deploy (Freigabe 18.12.2026, siehe „Merge/Deploy“) — danach das up-Ergebnis in Prod prüfen: `payload_migrations`-Zeile vorhanden, `pg_enum`-Zählung der `*_icon_name`-Enums unverändert, Drift-Check „No schema changes detected".
- **[Tailwind/Fonts] `font-heading` war seit dem Rebrand ein stiller No-op** (gefunden 18.12.2026, Gate 2 Task 10). Tailwind v4 erzeugt
  `font-<name>` nur für Tokens im `@theme`-Namespace; `--font-heading`/`--font-body` liegen absichtlich im `body`-Scope. Folge: weder im
  Storybook- noch im Next-Build gab es eine `.font-heading`-Regel, alles außer `h1`–`h6` lief in Atkinson. Erkannt an
  `getComputedStyle(<p class="font-heading">).fontFamily` = Atkinson. Fix: `@utility font-heading`/`font-body` in `globals.css` + Kompilier-Test.
  **Merke:** eine Klasse im Markup beweist nichts — im gebauten CSS nach der Regel suchen bzw. computed style messen.
- **[Page/H1] Seitentitel-H1 neben `planHero` wäre ein zweites H1 gewesen.** `[[...slug]]/page.tsx` rendert den Seitentitel als `<h1>`, sobald
  kein `hero`-Block da ist — die Plankopf-Startseite (planHero, kein hero) hätte „Home“ + Headline als zwei H1 gezeigt. Regel jetzt zentral:
  `needsPageTitleHeading(layout)` (`hero`/`planHero` tragen ihre H1 selbst); Seite und Storybook-Kompositionen nutzen `PageTitleHeader`.
- **[Anker] `scroll-mt-*` addiert sich zu `html { scroll-padding-top: 6rem }`.** `SystemMapTabs` hatte `scroll-mt-24` → `#layer-<key>` landete
  bei 192 px. Ziele bekommen höchstens `lg:scroll-mt-4` (88-px-Header) wie `#references`; Test in `system-map.int.spec.tsx`.
- **[Fonts/Folgen] Ein Font-Fix verschiebt Breiten in ~40 Dateien — jede Zeile mit knapper Reserve neu messen** (18.12.2026).
  Nach `@utility font-heading` lief die Desktop-Nav in Schibsted und brach bei 1280 px + large-font um (→ `nav-desktop`-Variante,
  siehe Header-Abschnitt). Der Komponenten-Check (Standalone, 320–1440 px × normal/large, kalt gedrosselt + warm) fand außerdem
  drei vorbestehende, font-unabhängige Fehler: Burger 25 px außerhalb (320 px + large-font), Drawer-Label auf 14 px gekürzt,
  Alt-`StatusBlock` ab `lg` mit 170-px-Beschreibungsstreifen (lange Badge-Zeile, jetzt `lg:max-w-[40%]`). **Offen, vorbestehend:**
  Atkinson-Swap-CLS 0,0177 auf `/de/projects/<slug>` 768 px und 0,0172 auf `/de/projects` 768 px + large-font (Lead `text-lg`
  bricht im Fallback eine Zeile mehr; kein `size-adjust`-Wert 98,75–102 % hält beide Zellen bei 0) — braucht Höhenreservierung, nicht Kalibrierung.
- **[Lighthouse/Best Practices 77] Zwei Abzüge, keiner im Seitencode** (18.12.2026, lokal mit `lighthouse@13.8.0` aufgeschlüsselt: `npx lighthouse@13.8.0 <url> --only-categories=best-practices`, `CHROME_PATH=/usr/local/bin/chromium`, Chrome-Flags `--headless=new --no-sandbox`; Details per `node -e` aus der JSON-Ausgabe, Audits `inspector-issues` und `deprecations`). (1) `inspector-issues` (CSP): der Report-Only-Header. Erst fehlte GTM im `script-src` (Fix in #156), danach meldete er jedes Inline-Skript/-Style — also genau seinen Zweck. Ohne Report-Endpoint nutzlos in Prod → Header entfernt, Enforce-CSP unverändert. (2) `deprecations` („StorageType.persistent is deprecated“) kommt aus Cloudflares injiziertem `/cdn-cgi/challenge-platform/scripts/precursor/main.js` (Snippet `__CF$cv$params` am Body-Ende). **Behoben 19.12.2026 (Best Practices 81 → 100):** das Skript gehört zu Cloudflares **Precursor**, nicht zu JS Detections. Die API meldete `default_mode: "off"` und injizierte trotzdem. Wirkungslos waren `bot_management.enable_js=false`, `fight_mode`, `bot_preference_sync_enabled`, `browser_check`, `security_level`, `privacy_pass`. Wirksam: einmal explizit `PUT /zones/<id>/precursor` mit `{"default_mode":"off"}` (Feld heißt `default_mode`, `mode` scheitert mit 400). Danach auf allen Seiten kein `challenge-platform` mehr, Lighthouse 100. Kann nach Cloudflare-Änderungen wiederkommen → `curl -s "<url>?cb=$RANDOM" | grep -c challenge-platform`, ggf. denselben PUT wiederholen. Skill: `cloudflare-precursor-script`.
- **[Lint] Generierte Payload-Dateien sind in `eslint.config.mjs` ignoriert** (18.12.2026) — `src/app/(payload)/admin/importMap.js` und `src/migrations/20261211_235026_payload_beta13_api_key_indexes.ts` trugen 82 Prettier-Fehler (Generator formatiert ohne Semikolons) und hielten CI (`verify`, Step Lint) seit dem 17.12. rot. Das Format gehört dem Generator, nicht uns: **nie** umformatieren, nie per `lint:fix` anfassen lassen; neue generierte Dateien mit abweichendem Format ebenfalls in `globalIgnores` aufnehmen. `npm run lint` ist damit lokal und in CI grün. Ein einmaliger `Segmentation fault` (Exit 139) am 18.12.2026 war kein Befund — Exit 139 ist kein „Lint grün“, im Zweifel mit `NODE_OPTIONS=--max-old-space-size=8192` wiederholen.

## CMS-Linkfelder: Scheme-Allowlist (10.11.2026)

**Jedes CMS-Feld, dessen Wert in ein `href` geht, hat `validate: validateHref`** aus
`src/lib/safeHref.ts` — und jeder Renderer prüft zusätzlich mit `safeHrefOrNull()`.

- **Warum zwei Schichten:** der `validate` stoppt neue Writes, aber Altbestand (oder ein
  direkter DB-Write) würde weiter gerendert. `safeHrefOrNull()` gibt `null` zurück, und der
  Renderer lässt den Link weg (bzw. `StatusScreen` rendert ein `<span>`). Ein schlechter Wert
  kann so nie ein klickbares `javascript:` werden.
- **Erlaubt:** `#anchor`, `/pfad`, `./`/`../`, `http(s):`, `mailto:` (mit Ziel), `tel:`
  (nur Ziffern/Formatierung). **Abgelehnt:** jedes andere Schema, `//host`, Steuerzeichen
  (`java\tscript:`-Schmuggel), Nicht-Strings.
- **Betroffene Felder:** `hero.ctaLink`/`ctaLink2`, `callToAction.buttonLink`,
  `bentoGrid.items[].ctaLink`, `skillset.ctaLink`, `caseStudy.link`,
  `navigation.headerLinks[].link`/`footerLinks[].link`, `translations.cookies.privacyLink`,
  `not-found.buttonLink`. **Neues Linkfeld → Validator mitgeben**, sonst ist die Lücke wieder offen.
- Der Home-Hero nutzt `#architektur` (de) / `#architecture` (en) — Anker **müssen** gültig
  bleiben, ein „nur relative Pfade"-Validator würde ihn brechen.
- Tests: `tests/int/safe-href.int.spec.ts`.

## Payload-CSRF-Allowlist (10.11.2026)

`src/payload.config.ts` setzt jetzt **`serverURL`, `csrf` und `cors`** auf `CONTENT_ORIGINS`
(`envConfig.serverUrl` + `https://www.mostheimer.de`).

- **Warum:** ohne `serverURL` bleibt `config.csrf` ein leeres Array, und Payloads Cookie-
  Extraktion (`extractJWT`) akzeptiert das `payload-token`-Cookie dann für **jeden** `Origin`
  und für Requests ohne Origin, bevor `Sec-Fetch-Site`/`Referer` überhaupt geprüft werden.
  Damit war SameSite im Browser die einzige CSRF-Kontrolle.
- `cors` bleibt auf dieselben Origins begrenzt — keine öffentliche API, kein Wildcard.
- Test: `tests/int/csrf-allowlist.int.spec.ts` (pint die Allowlist und den Gate).

## Cookie-Serialisierung: NICHT „reparieren" (10.11.2026, gemessen)

Payloads REST-Login serialisiert wörtlich
`payload-token=…; Path=/; Secure=true; HttpOnly=true; SameSite=Strict`.

**Alle drei Attribute greifen** — bitte nicht auf „kleingeschriebene Werte" umstellen:

- `SameSite` wird laut RFC 6265bis **case-insensitiv** verglichen; Chromium, Firefox und
  WebKit akzeptieren `Strict`.
- `Secure`/`HttpOnly` werden per **Attribut-Namen** gematcht (§5.2.5/§5.2.6), der Wert `true`
  ist irrelevant.
- `'strict'` wäre außerdem in den gepinnten Typings kein gültiger Wert
  (`'Lax' | 'None' | 'Strict' | boolean`) → TS-Fehler.
- Die normalisierende Stelle (`auth/serverFunctions/cookies.js`, `toLowerCase()`) liegt im
  Server-Function-Pfad, den die REST-Endpunkte nicht nutzen — das ist Payload-Verhalten, kein
  Projekt-Defekt.
- `secure` leitet sich auch aus `sameSite === 'None'` ab, deshalb ist die Schreibweise im
  Config-Wert konsistent zu lassen.

Gemessen mit einem reinen Funktionsaufruf von `generatePayloadCookie` (kein DB/Netz nötig):
`env -i node -e "…"` im Repo-Root.

## `MobileNavPortal`/`Footer`: gefilterte Linkliste (10.11.2026)

Beide filtern `navLinks` vor dem Mappen über `safeHrefOrNull()` — ein ungültiger CMS-Link
verschwindet aus dem Menü, statt mit kaputtem `href` zu rendern. TypeScript sieht den
Non-Null nach `filter()` nicht, deshalb `href as string | UrlObject` am `next/link`.

## `next typegen` gehört vor jeden Typecheck (10.11.2026, korrigiert)

`src/app/(frontend)/[locale]/projects/[project]/page.tsx` meldete im Advisory-Typecheck
(TS 7) `TS2344`/`TS2345` auf `PageProps<'/[locale]/projects/[project]'>`, während
**TS 6 fehlerfrei blieb**.

**Ursache war NICHT der Code und nicht TS 7:** `.next/types/routes.d.ts` war veraltet
(Build vom Vortag, vor dem Projects-Feature) und enthielt die Route nicht. `AppRoutes` ist
generiert; `tsconfig.json` inkludiert `.next/types/**/*.ts`, also prüft `tsc` dagegen.
Nach `npx next typegen` waren beide Compiler bei **0 Fehlern**.

- **Deshalb hängt `pretypecheck` jetzt an `npm run typegen`** (`next typegen` →
  `generate:css`) — `npm run typecheck` regeneriert die Route-Registry selbst.
- Diagnose-Regel: **`page.tsx`-Fehler auf `AppRoutes`/`PageProps` zuerst mit `next typegen`
  prüfen**, bevor am Code gedreht wird. Ein TS6/TS7-Unterschied ist bei `packageId`-Drift
  der generierten Dateien möglich — aber erst nach dem Generator-Lauf bewerten.
- `next-env.d.ts` ist gitignored; `.next/types` ebenfalls — beide entstehen lokal.
  Ein Worktree ohne frischen Build hat diesen Fehler immer.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Navigation: aktive Seite + Bento-Pillar-Zustände (07.11.2026)

Zwei Beschwerden aus dem Review, beide mit derselben Ursachenklasse: **eine
Eigenschaft, die an mehreren Stellen abgeleitet wird, statt aus einer Quelle zu
kommen.**

### Aktive Seite im Menü — `isActiveNavLink()` ist die einzige Regel

- `src/components/navLinkState.ts` entscheidet für Desktop-Leiste, Drawer **und** Footer:
  Locale-Root (`/de`) matcht **exakt** (sonst leuchtet „Startseite" auf jeder
  Unterseite), Unterseiten matchen exakt oder als Pfad-Präfix
  (`/de/principles/2025` → Arbeitsweise bleibt aktiv), Trailing-Slash/Query/Hash
  werden ignoriert, `#anchor` und `http(s)://`/`mailto:` sind **nie** aktiv.
- **Aktivzustand = Tonnenrot (`signal`), nie nur Farbe** (Plankopf Gate 2, Task 8):
  Desktop-Leiste und Footer 2 px `signal`-Unterstreichung (`border-b-2`, inaktiv
  `border-transparent` → Slot reserviert) **plus** `font-semibold`; Drawer 2 px
  `signal`-Leiste links (`border-l-2`) plus Halbfett plus Marker `// {chrome.currentPage}`
  (Copy, kein Literal — das frühere hartkodierte `// now` ist weg); Palette `signal`-Leiste +
  `sea-wash`-Tönung + Halbfett + Enter-Glyph. Die Information für Screenreader ist
  `aria-current="page"` (Palette: `aria-selected`). **Beides setzen** — nur Farbe ist buggy.
  Die Desktop-Leiste reserviert die Halbfett-Breite über eine unsichtbare Kopie des Labels
  (kein Wackeln beim Seitenwechsel).
- **„Austausch“ wird am Ziel erkannt, nicht an der Position:** `splitHeaderNavLinks()`
  (`navLinkState.ts`) trennt die `headerLinks` in Themen und den Link auf
  `/<locale>/contact` (abgesetzte Gruppe rechts, Haarlinie `border-l border-line`, kein
  Pill). Locale-Root (`/de`) fällt in der Desktop-Leiste weg (das Lockup ist der Home-Link),
  unsichere Ziele fallen weg, nur der erste Kontakt-Link zählt. Alte/fehlende CMS-Zeilen
  ergeben weniger Einträge, nie ein leeres Element; ganz ohne Links rendert `DesktopNav`
  gar kein `<nav>`. Test: `tests/int/navigation.int.spec.tsx`.
- Der **Footer ist eine Server Component**: kein `usePathname()`. Er nutzt
  `getPathname()` (`src/components/serverPathname.ts` → `x-pathname` aus dem
  Proxy, dieselbe Quelle wie die not-found-Boundaries). Der Footer nicht in
  eine Client-Component umwandeln, nur um einen aktiven Zustand zu bekommen —
  das zieht `ConsentSettingsLink` mit ins Browser-Bundle.
- **Desktop-Navigation ab `xl`** (`src/components/DesktopNav.tsx`, reiner
  Prop-Renderer, Pfad kommt aus `usePathname()` des Headers — wird im SSR aufgelöst,
  kein Client-Sprung). Landmark-Name = `translations.common.menu` (wie der Drawer;
  beide sind nie gleichzeitig sichtbar).

### Bento-„Säulen sehen komisch aus, wenn inaktiv" — zwei unabhängige Ursachen

1. **Leere Icon-Ringe.** Der CMS-Select bot **alle** Lucide-Namen an
   (`Object.keys(icons)`), der Renderer kennt nur `ICON_CATALOG` (~25 Pfade).
   `Bot`, `Users`, `Heart` waren live gespeichert → `Icon` gab `null` zurück,
   der **Rahmen** blieb stehen: ein leerer Emerald-Kreis, der wie ein
   Ladefehler aussieht. Fix: (a) die drei Icons in den Katalog aufgenommen,
   (b) **beide** Selects (`BentoGrid`, `Skillset`) speisen sich jetzt aus
   `ICON_NAMES` — eine Quelle, kein Drift, (c) `BentoCard` rendert den Frame
   nur noch bei `isKnownIcon(item.iconName)`. Merke: _ein Select darf nie mehr
   Werte anbieten, als der Renderer zeichnet._
2. **`isEmphasis` aus der Position UND aus `highlight` abgeleitet.**
   `item.featured || item.highlight || index % 3 === 0` markierte praktisch
   **jede** Kachel: `highlight` ist eine Teaser-Zeile pro Karte
   („Millions of requests."), die fast alle Pillars haben, und die
   Positions-Regel hob zusätzlich 01 und 04 ohne Inhaltsgrund hervor. Ergebnis:
   fünf Pillars zeigten ein gleichförmig emerald umrandetes Set, die
   „core"-Karten wirkten wie halb-geladene Kopien der Featured-Karte statt wie
   eine gewollte Hierarchie. Fix: `isEmphasis = Boolean(item.featured)` — die
   **einzige** Quelle ist jetzt das CMS-Flag; „core"-Kacheln haben neutralen
   Hairline (`border-border-strong/70`) und leuchten erst im Hover, die
   Featured-Karte zusätzlich über emerald Corner-Ticks (`CornerTicks` nimmt
   jetzt `className` und zeichnet `border-current`). Merke: ein Feld namens
   `highlight`, das auf jeder Karte gesetzt ist, ist ein **Textfeld**, kein
   Zustand — erst prüfen, wie oft es befüllt ist, bevor es Styling steuert.

- Auch das Status-Label war eine Ableitung: stand früher auf jeder Karte
  (`FEATURED`/`core`). Jetzt erscheint `Featured` **nur** auf der
  Featured-Karte — „core" ist der Normalfall und braucht kein Schild.
- `Säule 0X` wird über `locale` gerendert (`Säule`/`Pillar`); die zuvor
  hartkodierte deutsche Variante war auf `/en` falsch.

### Verifikation (Produktions-Standalone, nicht `next dev`)

`next dev`-Turbopack hydratisiert hier weiterhin nicht (bekannt) — der
Drawer öffnet sich dort gar nicht. Messweg: `npm run build`, `src/public` und
`.next/static` nach `.next/standalone/` kopieren, `node .next/standalone/server.js`.
**Achtung:** `'use cache'`-Queries halten die alte HTML-Antwort, also immer mit
Cache-Buster (`?cb=$RANDOM`) gegen den Origin prüfen, sonst misst man den
vorherigen Build. Tests: `tests/int/nav-state.int.spec.ts` (10 Fälle, ohne DB).

## QA Iteration 3 — Anchor-IDs, Wording, Security (07.11.2026)

- **Anchor-IDs sind locale-abhängig:** die Architektur-Sektion (`BentoGridBlock`) rendert
  `id="architektur"` (de) bzw. `id="architecture"` (en). Der Hero-CTA muss dazu passen —
  im CMS ist `en/home → hero.ctaLink = "#architecture"`, `de/home = "#architektur"`. Die
  Command-Palette zieht über `anchor: { de, en }` in `commandItems.ts` nach (`EN_LABELS` gibt es
  nicht mehr). **Nie einen deutschen Anchor in
  EN-Content schreiben**: erloescht still (kein Scroll, kein Fehler).
- **„Schön Klinik" ist vorerst aus allen Inhalten entfernt** (Case Study + Career-Timeline,
  beide Locales). BORA, Allianz und hoerzu.de bleiben. Bei Textänderungen an den
  caseStudy-/Timeline-Einträgen also weiterhin ohne Schön-Klinik-Erwähnung.
- **Anrede DE:** Content-/UI-Seiten duzen, nur `impressum` und `privacy` siezen. Neue
  UI-Texte im `translations`-Global entsprechend duzen.
- **Keine hartkodierten deutschen UI-Labels in React-Komponenten:** `BentoCard` bekommt
  `locale` als Prop — der
  Card-Header (`Säule 0X` / `Pillar 0X`) wurde vorher hart deutsch gerendert.

## Header: Navigation, Theme + Settings — Desktop inline ab `xl`, darunter im Burger-Menü (07.11.2026, Grenze `xl` seit 18.12.2026)

Der Header zeigt ab `xl` (1280 px): Lockup · vier Themen · Haarlinie · „Austausch“ · Suche ·
Sprache · Theme · Settings. Unterhalb `xl` gibt es **Navigation, Theme-Umschaltung und
Settings-Link nicht in der Leiste** — sie sitzen im Burger-Drawer (`MobileNavPortal`), Theme
und Settings als eigene Zeilen unter der Nav-Liste, abgetrennt mit `border-t`.

- **Sichtbarkeit über `hidden xl:flex`/`hidden xl:block`/`xl:hidden`, nicht über CSS-Order.**
  Der Desktop-Block in `Header.tsx` ist ein `<div className="hidden items-center gap-2 xl:flex">`,
  die Leiste `DesktopNav … className="ml-auto hidden xl:block"`, der Burger `xl:hidden`; der Drawer
  rendert die beiden Zeilen unabhängig davon. Dadurch ist immer nur **eine** der beiden
  Kopien fokussierbar (kein doppelter Tab-Stop, kein doppelter Accessible Name).
- **Der Drawer bekommt die Werte als Props** (`themeIcon`, `themeLabel`, `onThemeToggle`,
  `settingsHref`, `settingsLabel`) — der Theme-State lebt in `SettingsProvider`, den Locale-
  Pfad kennt nur der Header. `MobileNavPortal` bleibt damit frei von CMS-/Context-Reads und
  rendert auch im 404-Fallback gleich.
- **Text-Label statt Icon-only im Drawer:** Zeilen im Nav-Rhythmus (`min-h-11`, `mono-label`,
  Label links, Icon rechts), damit das 44px-Touch-Target hält und „Theme"/„Settings" auch bei
  `large-font` verständlich bleibt. Verifiziert mit `large-font` + `light`: einzeilig, kein
  Umbruch, Drawer scrollt.
- **`xl` (1280 px) ist die Grenze, nicht mehr `lg`** (Gate 2, Task 8, gemessen): die Zeile mit
  Navigation braucht DE 1072 px (normal) bzw. 1167 px (`large-font`), EN 996/1081 px — bei
  1024 px stehen nur 960 px Inhalt zur Verfügung, bei 1280 px 1216 px. Dafür wurden schon
  gestrichen: das `// dev`-Label neben dem Lockup und das Wort „Suche“ im Paletten-Trigger
  (erst ab `2xl`, `aria-label` unverändert). Die Header- und Footer-Breite ist jetzt
  `max-w-[84rem]` (= 80rem Inhalt wie die Plankopf-Blöcke + 2 × 2rem Padding). Längere
  CMS-Labels (Gate 3) → neu messen, bevor Gaps verkleinert werden. Bei 390 px: fokussierbar
  nur Suche, Sprache und Menü.
- **Seit `.font-heading` wirkt (18.12.2026), ist die Grenze die Variante `nav-desktop`** (`globals.css`):
  `xl`, mit `html.large-font` erst ab `90rem` (1440 px). Media-Queries rechnen rem mit 16 px, nicht mit
  der 18-px-Root — deshalb eine eigene Schwelle statt `xl`. Gemessen im Standalone mit der lokalen
  (Alt-)Navigation in Schibsted: 1280 px normal Zeile DE 1158 / EN 1136 px von 1216 px (Reserve
  Lockup→Nav 71 / 93 px); 1280 px + large-font DE 1264 / EN 1239 px von 1208 px → „Tech-Radar“,
  „Case Studies“ brachen zweizeilig (vorher in Atkinson 1167 px, passte). 1440 px + large-font:
  1368 px Platz, Reserve 118 / 143 px. `large-font` setzt `FONT_SIZE_BOOTSTRAP` vor dem ersten Paint,
  der Wechsel springt also nicht. Klassen: `hidden nav-desktop:block|flex`, Burger `nav-desktop:hidden`;
  Test kompiliert die Variante (`navigation.int.spec.tsx`).
- **Schmal + large-font (320 px):** Lockup-Link `min-w-0`, SVG `max-w-full` (statt `max-w-[46vw]`),
  Controls `shrink-0` — vorher endete der Burger bei 345 px (25 px außerhalb). Drawer: der
  „// aktuelle Seite“-Marker bricht per `flex-wrap` um, statt das Label per `truncate` auf 14 px
  („H…“) zu kürzen.
- **Alle Header-Bedienelemente sind 44 px** (`h-11 w-11`, auch ab `xl`; früher `lg:h-9`).
- **Scroll-Kompression entfernt (Gate 2 Task 9):** sie schaltete die sticky Zeile beim Scrollen
  von `h-16`/`lg:h-[88px]` auf `h-14` → der Inhalt im Normalfluss rutschte mit (gemessen
  Scroll-CLS 0.0089 @375, 0.0250 @1280; Header 89 → 57 px). Jetzt feste Höhe `h-16 lg:h-[88px]`,
  kein Scroll-Listener, kein `data-header-compact`; Scroll-CLS danach 0.0000. Nicht wieder
  einbauen — eine schrumpfende Leiste bräuchte einen `position: fixed`-Header mit Platzhalter.
- Der **MobileNavPortal-Prop-Vertrag ist erweitert** — wer den Drawer je von woanders
  rendert, muss die fünf neuen Props mitgeben (TypeScript erzwingt das).
- **Drawer-Fokus fiel beim Öffnen auf `<body>`** (gemessen, Gate 2 Task 8): der Container
  transitionierte `visibility` auch beim Öffnen, Chromium meldete das Ziel im ersten Frame noch
  als `hidden` und verwarf `focus()`. Jetzt läuft die `visibility`-Transition nur im
  geschlossenen Zustand (`open ? 'visible' : 'invisible … transition-[visibility]'`).
- **Sprachumschalter:** sichtbarer Code (`de`/`en`) steht **am Anfang** des Accessible Name
  (`sr-only`-Satz dahinter), kein `aria-label`. axe 4.14 (`label-content-name-mismatch`) verlangt
  den sichtbaren Text am Namensanfang.
- **Command-Palette-ARIA:** `listbox` → `group` (`aria-labelledby` Gruppentitel) → `option`;
  keine `ul`/`li` im `listbox`, Leer-Zustand **außerhalb** des `listbox` (axe
  `aria-required-children/parent`).
- **CLS `large-font` (behoben Gate 2 Task 9):** vorher setzte erst der `SettingsProvider` die Klasse
  nach der Hydration → ganzseitiger Shift (gemessen non-caret 0.28 `/de` 375, 0.07 `/de` 1280,
  0.24/0.08 `/en`). Jetzt `FONT_SIZE_BOOTSTRAP` vor dem ersten Paint (gleicher Key/Wert wie der
  Provider, `<html suppressHydrationWarning>`); danach non-caret 0.0000 auf `/de`+`/en` bei 375/1280.
  Test: `theme-tokens.int.spec.ts` (`FONT_SIZE_BOOTSTRAP`).

## Scroll-Animationen & Micro-Interactions (07.11.2026) — größtenteils abgelöst

> **Stand 17.12.2026 (Plankopf Gate 1):** Die dekorative Schicht (Reveal, Spotlight, Decode-Keyframes,
> Scroll-Progress, Puls, Glint) ist **entfernt**; maßgeblich ist „Redesign Plankopf → Motion-Regel". Gültig
> bleiben hier der Motion-Guardrail (`motionEnabled()`, `motion-assets`/`no-animations`), `tabular-nums`
> bei Zahlen und die CLS-Regeln. Die Datei-Tabelle unten beschreibt den Stand VOR Gate 1; `useScrollReveal`, `useBentoSpotlight`,
> `MotionWrappers`, `Decode`, `ScrollProgressBar` sind seit 18.12.2026 gelöscht, `motionEnabled()` liegt in `src/lib/motion.ts`.

Umsetzung der Spec „High-Performance Scroll Animations". Leitregel: **nur
`transform`/`opacity`**, kein Scroll-Jacking, CLS = 0.

### Dateien

| Datei                                     | Rolle                                                                                                                                                  |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/hooks/useScrollReveal.ts`            | `IntersectionObserver` (`threshold .12`, `rootMargin "0px 0px -40px 0px"`), einmalig; exportiert `motionEnabled()` als **einzige** Motion-Entscheidung |
| `src/hooks/useBentoSpotlight.ts`          | EIN rAF-gedrosselter `pointermove`-Listener aufs Grid, schreibt `--mouse-x/--mouse-y` auf die Karte — **kein React-State**                             |
| `src/hooks/useTimelineProgress.ts`        | Scroll-Fortschritt → `--rail-progress` + `data-active` auf der aktiven Station                                                                         |
| `src/components/ui/MotionWrappers.tsx`    | `RevealGrid` / `SpotlightGrid`: Client-Wrapper, nehmen Server-`children` (Seiten bleiben RSC)                                                          |
| `src/components/ui/Decode.tsx`            | Mono-Decode (280ms) + Count-Up (350ms) für numerische Metriken                                                                                         |
| `src/components/ui/ScrollProgressBar.tsx` | **rendert `null`** (Gate 1); frühere Top-Bar mit `animation-timeline`/`--scroll-progress` entfernt                                                     |
| `src/components/ui/LiveDot.tsx`           | statischer Punkt (Puls/Ring in Gate 1 entfernt)                                                                                                        |
| `src/components/blocks/TimelineRail.tsx`  | Client-Island für die Timeline-Rails (Beam `scaleY`)                                                                                                   |

### Dual Motion-Guardrail — EINE Quelle, `<html>`

- `MOTION_BOOTSTRAP` (`DocumentShell`, `<head>`, **vor** dem ersten Paint) setzt
  `html.motion-assets` (an) bzw. `no-animations` (aus). `SettingsProvider`
  spiegelt die Klasse auf `<html>` **und** `<body>`.
- `motionEnabled()` prüft `html.no-animations`, `body.no-animations` **und** das
  Fehlen von `html.motion-assets` → in allen Fällen `false`.
- **Gotcha:** `SettingsProvider` toggelt historisch `root.classList`
  (= `<html>`), meine CSS-Regeln zielten zuerst nur auf `body`. Beides muss
  abgedeckt bleiben — sonst greift der Guardrail je nach Schreibweg nur halb.
- **Gotcha:** Der `@media (prefers-reduced-motion)`-Block setzt nur Dauern auf
  `0.001ms`; er **kann einen per Klasse gesetzten Startzustand (`opacity:0`) NIE
  aufheben.** Der frühere Sonderblock für `[data-reveal]`/`[data-decode]`/
  `[data-scroll-progress]` ist mit den Selektoren in Gate 1 entfallen — wer je wieder
  einen versteckten Startzustand einführt, braucht dafür einen eigenen Override.

### Startzustand ist per Default SICHTBAR

Ohne JS / ohne `motion-assets` ist **alles sichtbar**. Der versteckte Zustand
(`data-reveal="pending"`) wird erst clientseitig gesetzt, und Elemente im ersten
Viewport werden sofort gezeigt (sonst wirkt der Hero wie ein Ladezustand).
Nie `opacity:0` als CSS-Default auf Reveal-Ziele schreiben.

### CLS-Regeln, die hier gelten

- ~~Header-Kompression `h-16 → h-14`~~ — **entfernt** (Gate 2 Task 9): die sticky Leiste liegt im
  Normalfluss, jede Höhenänderung schiebt den Inhalt (gemessen bis 0.025). Header-Höhe bleibt fest.
- Zahlen, die sich ändern, brauchen `font-variant-numeric: tabular-nums`, sonst zittert die Breite.
- Spotlight/Glint färben nur `border-color`/`background` — keine Boxänderung.

### Wording/Content

- `clipboard.copiedInline` (neues Feld, Migration
  `20261107_221931_add_clipboard_copied_inline`, DE-`UPDATE` im selben Lauf):
  sichtbares Inline-Label `[ KOPIERT // 200 OK ]` / `[ COPIED // 200 OK ]`.
- **`CopyButton` pinnt jetzt `aria-label` auf `copyLabel`**, weil das sichtbare
  Label während der Bestätigung wechselt. Die volle Bestätigung läuft weiter
  über den `sr-only` `role="status"`-Span.

### Gotcha: `payload migrate:create` interaktiv

Läuft es ohne `< /dev/null`, fragt es „No schema changes detected. Would you like
to create a blank migration file?" und **erzeugt bei Nichtantwort gar nichts**
(Exit 0, keine Datei). Immer `< /dev/null` anhängen oder die Frage beantworten.

## Brand: MO-Monogramm, Lockups & Icon-Set (08.11.2026)

**Eine Geometrie, alle Flächen.** Das aktuelle Artwork („Precision Ribbon
Monogram") liegt **ausschließlich** in `src/components/brand/markGeometry.ts`.
Wer Pfade, Farben oder Boxmaße ändert, ändert sie dort — Header, 404-Chrome,
OG-Card und sämtliche Icon-Dateien leiten daraus ab.

| Datei                                     | Rolle                                                                                                                    |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `src/components/brand/markGeometry.ts`    | **Single Source**: Pfade, Reticle, Paletten, Lockup-Typografie, ViewBoxen                                                |
| `src/components/brand/MarkArtwork.tsx`    | Mark-Renderer; `paint()` schaltet zwischen fester Palette (Raster/OG) und `var(--mark-*)` (Inline-SVG)                   |
| `src/components/brand/LogoLockupMark.tsx` | Header: zwei Kompositionen (`compact` unter `lg`, `full` ab `lg` mit Subline)                                            |
| `src/components/brand/LogoLockup.tsx`     | Voller Lockup mit Subline für große Flächen                                                                              |
| `scripts/brand-icons.ts`                  | `npm run generate:icons` → `icon.svg`, `favicon.ico`, `apple-icon.png`, `icon-192/512(-maskable).png`, `logo-lockup.svg` |
| `src/app/manifest.ts`                     | Web-App-Manifest (`icon-512-maskable.png` separat)                                                                       |
| `tests/int/brand.int.spec.ts`             | Invarianten, ohne DB/DOM                                                                                                 |

### Subline nur ab `lg` — und der Header wird dort höher

Die Subline ist eine **dritte** Zeile. In einer 64-px-Bar landet sie rechnerisch
bei **2 px** (gemessen: Subline 2.02 px, Wortmark 6.75 px) — das ist kein „etwas
klein", sondern unlesbar. Deshalb:

- **`lg`-Header ist `lg:h-[88px]`** statt `h-16`; der Lockup bekommt
  `lg:h-[84px]`. Ergebnis: Wortmark ~22 px, Subline ~9 px (Kommentar in `Header.tsx`).
  Die Komposition wechselt weiter bei `lg`; die Desktop-**Navigation** erst bei `xl`.
- Unter `lg`: nur Mark + Wortmark (`compact`-Komposition), keine Subline.
- **Warum zwei SVGs statt CSS-Hide:** die Subline braucht eine _höhere_ Box. Ein
  `viewBox` ist ein Attribut, kein Style — keine Media-Query kann ihn tauschen,
  und Überlaufen würde abgeschnitten. Also rendern beide Kompositionen, `lg`
  entscheidet, welche im Layout ist. Genau eine ist sichtbar → kein doppelter
  Tab-Stop, kein doppelter Accessible Name, kein CLS.

### Farben: Theme über CSS-Custom-Properties

Ein Inline-SVG kann keine Tailwind-Klassen auf `fill` anwenden. Brücke sind die
`--mark-*`-Properties in `globals.css` (`:root, .light` = Tag, `.dark` = Nachtausgabe);
`MarkArtwork.paint()` referenziert sie. **Die Werte spiegeln
`MARK_PALETTE_LIGHT` / `MARK_PALETTE_DARK` — nicht ein drittes Mal duplizieren** (der Test erzwingt Parität).

- Tag: M/Code **ink** `#121C22`, O/Reticle A **sea** `#29534C`, Falte `#3F4C54`, Brücken-Lücke = paper `#EEEFEA`.
- Nachtausgabe: ink `#E7EAE5`, sea `#8DB8AD`, Falte `#A7B2AE`, Lücke `#10161A`. Flach, keine Verläufe
  (Gradient-Stops identisch, die Slots `-0/-1/-2` bleiben für das Renderer-Schema).
- Gemessene Kontraste jeder Mark-Farbe ≥ 4,5:1 gegen ihren Grund (Tag ink 14,96 / sea 7,46; Nachtausgabe ink 15,02 / sea 8,33).
- Wortmarke nutzt `currentColor` → folgt der Textfarbe in beiden Themes.
- **Statische Icons nutzen IMMER die Nachtausgabe-Palette auf einer `#10161A`-Platte.** Ein Favicon kennt kein Theme,
  und helle Tinte auf hellem Tab verschwindet.

### Icon-Set: Fallstricke

- **16 px braucht ein einfacheres Emblem.** Reticle (2-Unit-Stroke ≈ 0.1 px) und
  `</>` zerfallen zu Rauschen — das Favicon las sich als grüner Blob (per
  16-px-Studie gemessen). `favicon.ico` rendert deshalb `detail: false` (nur
  M/O-Ribbons, `pad 0.015`); ab 180 px bleibt das volle Emblem.
- **Maskable braucht eigenes Padding.** `pad 0.2` + `icon-512-maskable.png` als
  eigener Manifest-Eintrag; dieselbe Datei für `any` wirkt unmaskiert zu klein.
- **iOS ignoriert Transparenz** → `apple-icon.png` mit Platte.
- **ICO selbst gebaut** (kein `png-to-ico`/ImageMagick im Projekt): 6-Byte-Header
  - 16-Byte-Directory + PNG-Payloads, Vista+-Format; `sharp` liefert die PNGs.
- **Negative `pad` braucht einen breiteren viewBox**, sonst clippt der Renderer
  still — im Generator über `bleed` gelöst.

### Boxmaße messen, nicht raten

Die Subline (Atkinson Hyperlegible Mono 600, `SUBLINE_WEIGHT`) ist im Header-Lockup **744 Units**
(`SUBLINE_INK.header`), im Display-Lockup 496 breit (Text `SUBLINE.text` = `SENIOR FULLSTACK ENGINEER`, linear aus der Zeichenzahl gerechnet, nicht im Browser nachgemessen — bei Textwechsel neu messen); die Wortmarke (Schibsted Grotesk) misst
`WORDMARK_INK = 625`. Eine hartkodierte Box schnitt die Subline früher ab (`"WEB & APPLICATION A"`, alter Text).
`LOCKUP_BOX` leitet Breite/Höhe aus diesen gemessenen Konstanten (max aus Wortmarke und Subline)

- Padding ab, `MARK_TOP_PAD` (12) gibt dem Reticle Luft, und
  `tests/int/brand.int.spec.ts` prüft, dass Text in jeder Box Platz hat.

### Gotchas

- `LogoLockup*.tsx` sind **Server**-Components (kein `'use client'`): `useId()`
  reicht, State gibt es keinen. Der 404-Chrome (Server) rendert denselben Lockup.
- Der **Statische-404-Chrome** zeigt jetzt das echte Mark; das alte „MO"-Textbadge
  ist entfernt.
- Die **OG-Card** ist immer dunkel (Platte `#10161A`, sea-Linie) und malt flache Fills (`MARK_PALETTE_DARK`):
  Satori löst weder `var()` noch `currentColor` verlässlich auf.
- `src/public/logo-lockup.svg` wird mitgeneriert und nutzt einen
  `font-family`-Stack (kein eingebettetes woff2 mehr).

### Node-Modules im Worktree

Ein Worktree erbt kein `node_modules`. Ein **Symlink** auf den Haupt-Checkout
bricht `next build` („Could not find the Next.js package", Turbopack bleibt in
der Workspace-Root). Lösung: `node_modules` real in den Worktree kopieren
(`cp -a ../mostheimer/node_modules ./`) oder `npm ci` laufen lassen.

## Generierte Dateien: `src/404-critical.generated.ts` (08.11.2026)

`src/404-critical.generated.ts` (Tailwind-Subset + Content-Hash für die 404-Chrome) ist
**gitignored** und wird zur Laufzeit des Toolings erzeugt — nicht mehr committen.
Grund für den Rauswurf: die Datei änderte sich bei jedem CSS-Edit (Churn), trug veraltete
Hashes, wenn jemand `generate:css` vergaß, und blockierte lokal jeden Branch-Wechsel
(„local changes would be overwritten").

**Wichtig — sie wird importiert, ist also kein optionales Artefakt:**
`src/app/(frontend)/not-found.tsx` (`CRITICAL_404_HASH`) und
`src/app/404-critical.css/route.ts` (`CRITICAL_404_CSS`). Fehlt sie, bricht beides hart:

| Fehlt die Datei …   | Symptom                                                                        |
| ------------------- | ------------------------------------------------------------------------------ |
| `npm run dev`       | **HTTP 500 auf ALLEN Routen** (`Module not found: '@/404-critical.generated'`) |
| `npm run typecheck` | 2× `TS2307`                                                                    |

Deshalb regeneriert **jeder** Einstiegspunkt, der die Datei importieren kann, sie zuerst
über npm-Hooks: `prebuild`, `predev`, `pretypecheck`, `pretest`. Zusätzlich ruft
`npm run ci` jetzt `npm run build` statt `next build` — sonst wäre `prebuild` umgangen
worden und der CI-Build hätte ohne die Datei dagestanden.

Merke: Bei einer neuen, importierten Generated-Datei reicht es **nicht**, sie zu
gitignorieren — jeder Pfad, der sie lädt (dev, typecheck, test, CI), braucht einen
`pre*`-Hook. Sonst ist der Repo-Zustand nach dem Clone kaputt, obwohl lokal alles läuft.

## Keine hartkodierten UI-Texte — Copy-Architektur (08.11.2026)

**Regel: kein sichtbarer Text im Code.** Kein Label, keine ARIA-Beschriftung, kein Chip,
kein Status-Satz. Alles kommt aus dem `translations`-Global, gecacht gelesen, serverseitig
gerendert. Einzige dokumentierte Ausnahme: `src/components/layout/StaticNotFoundChrome.tsx`
(der letzte 404-Dokument-Rand muss ohne DB funktionieren — siehe dortiger Datei-Header).

### Warum `copy` ein KEY/VALUE-Array ist (und keine Gruppen)

Payloads Postgres-Adapter aggregiert eine lokalisierte Tabelle mit
`json_build_array(<ein Argument pro Spalte>)`. Postgres limitiert Funktionsargumente auf
**100**. Gemessen am 08.11.2026: mit den neuen Feldern erreichte `translations_locales`
**129 Spalten** → **jeder** `findGlobal('translations')` brach ab mit
`cannot pass more than 100 arguments to a function`. Nicht nur Schreiben — auch Lesen.

Ein lokalisiertes `array` legt seine Zeilen in eine **eigene Tabelle**
(`translations_copy`), die Spaltenzahl von `translations_locales` bleibt unverändert (59).
Neue Strings sind neue **Zeilen** → unbegrenzt skalierbar.
**Nie wieder Gruppen (=Spalten) ins `translations`-Global legen.** Alte Gruppen
(`cookies`, `common`, `clipboard`, `commandPalette`, `footer`, `settings`,
`contactActions`) bleiben als Spalten bestehen und werden weiter gelesen.

### Schichten

| Datei                                    | Rolle                                                                                                                                                                      |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/lib/translations.ts`                | **CLIENT-SAFE**: `COPY_KEYS`-Registry, `getTranslation`, `isLegacyName`/`getLegacyCopy`, `getTranslationList`, `commandItemCopy`, `interpolate`. Kein `next/cache`-Import! |
| `src/lib/translations.server.ts`         | Server-Reader (`getCachedTranslation`, `getCachedTranslationList`, `commandItemCopy`…) — `'use cache'`-Wrapper, nur aus Server Components importierbar                     |
| `src/lib/translationBundles.server.ts`   | Typisierte Bundles: `loadChromeCopy`, `loadHeroCopy`, `loadBentoCopy`, … `loadPreviewCopy`                                                                                 |
| `src/cms/cache/frontend/translations.ts` | Die eigentliche `'use cache'`-Schicht (Tag `CACHE_TAGS.translations` = `cms:global:translations`)                                                                          |

**Kritisch:** `src/lib/translations.ts` darf **nie** `next/cache` oder eine
`'use cache'`-Datei importieren. Client Components (`CopyButton`, `CookieConsent`,
`SettingsPageClient`) importieren daraus — sonst Build-Fehler
`It is not allowed to define inline "use cache" annotated functions in Client Components.`

### Cache-Vertrag

Alle Reader teilen **denselben Tag** wie der API-Read der Translations
(`CACHE_TAGS.translations`, geflusht vom Payload-Hook `revalidateTranslationsCache`).
Nie einen eigenen Tag einführen — er überlebt einen Publish und liefert alten Text.
Profil identisch zu `queries.ts` (5 min Refresh, 30 d stale). Korrektheit kommt vom
**blocking flush**, nicht von der TTL.

### Typed Keys

`COPY_KEYS` ist die **einzige** Quelle der Adressen. `TranslationKey = keyof typeof COPY_KEYS`
→ Tippfehler = Compile-Fehler, gelöschter Key = alle Verbraucher brechen. Werte sind
gleichzeitig der Fallback (identisch zum Migration-Seed), damit eine frische DB echten Text
zeigt statt leerer Flächen. `getTranslation` löst auf: **CMS-Zeile → Legacy-Spalte →
Registry-Fallback**; leerer Editor-Wert fällt durch (kein versehentliches Leeren der UI).

### Neue Copy hinzufügen (Checkliste)

1. Key in `COPY_KEYS` (bzw. `COPY_LIST_KEYS`) eintragen, mit Seed-Text.
2. Zeile in einer **neuen** Datenmigration einfügen (Muster:
   `20261108_150000_seed_ui_copy_translations.ts` — `INSERT … SELECT … WHERE NOT EXISTS`,
   `en` + `de` in einem Statement, idempotent).
3. Konsumieren: Server → `getCachedTranslation` / Bundle-Loader; Client →
   `getTranslation(useTranslationsOrNull(), …)`.
4. **Nie** Text als Literal daneben schreiben, auch nicht „nur als Fallback".

### Block-Copy als Props

Blöcke bleiben **synchrone** Renderer und bekommen `copy` als Prop. Der Dispatcher
(`src/components/blocks.tsx`) ist deshalb **async** und lädt die Bundles; die Live-Preview
(`PreviewBlocks.tsx`) ist eine Client-Insel und bekommt **alle** Bundles als ein
`PreviewCopy`-Objekt von `preview/page.tsx`. Neuer Blocktyp mit Copy → in **beiden**
Dispatchern ergänzen.

### Gotchas, teuer gelernt

- **`error.tsx` kann nicht awaiten** und bekommt keine Custom-Props von Next. Lösung:
  `TranslationsProvider` trägt zusätzlich `errorCopy` (`routes.error.*`), das Layout löst es
  auf; `useErrorCopy()` liest es. Fehlt es, rendert die Karte strukturell ohne Worte — nie
  erneut werfen (der CMS-Read ist oft _die_ Fehlerursache).
- **Zwei 404-Boundaries:** `[locale]/not-found.tsx` und `[locale]/[[...slug]]/not-found.tsx`
  — Letztere ist die, die für Page-`notFound()` tatsächlich rendert. Beide patchen.
- **Build-Guard:** `generateMetadata` (impressum) und der Skip-Link im RootLayout laufen
  **vor/nach** `connection()` außerhalb von Suspense. Ohne
  `process.env.NEXT_PHASE === 'phase-production-build'`-Guard bricht der Prerender
  (Build-Container hat keine DB).
- **Migration mit `/* */`-Kommentar:** Backticks in SQL-Kommentaren (z. B. `` `de` ``)
  beenden das `sql`-Tagged-Template → esbuild `Expected ")"`. Keine Backticks in
  Migrations-Kommentaren.
- **`migrate:create` nimmt Fremd-Diffs mit** (hier: icon_name-Enum-Churn). Entweder
  mitnehmen + Snapshot konsistent lassen, oder es bleibt Drift beim nächsten Lauf. Snapshot
  (`*.json`) und TS müssen zusammenpassen.

### Migrationen auf Prod: Enum-Churn und Reihenfolge (08.11.2026, Vorfall)

Zwei Fehler, die den Deploy von PR #86 auf Prod gestoppt haben (Payload-Init 500, **jeder**
CMS-Read tot, Frontend lief nur noch aus dem Edge-Cache):

**1. `migrate:create` nimmt fremden Enum-Churn mit und bricht an Produktionsdaten.**

Die generierte Migration enthielt sechs `DROP TYPE`/`CREATE TYPE`-Blöcke für
`*_icon_name`. Prod trägt dort den **historisch vollen** Lucide-Satz (2019/2020 Werte,
inkl. `Braces`), der aktuelle `ICON_CATALOG` ist viel kleiner. Ergebnis bei jedem
Payload-Init:

```
error: invalid input value for enum enum__pages_v_blocks_skillset_items_icon_name: "Braces"
```

Daten waren **nicht** beschädigt (Migration bricht vor dem ersten Schreibvorgang ab, die
`payload_migrations`-Zeile fehlt). Regeln:

- **Bei einem Feature-Deploy die generierte Migration lesen** und alles, was nicht zum
  Thema gehört (Enums, fremde Spalten), **entfernen**. Der Snapshot bleibt trotzdem
  konsistent, indem man den **Vorgänger-Snapshot** als Basis nimmt und nur die neuen
  Tabellen ergänzt — nicht den frisch generierten (der trägt den lokalen, abweichenden
  Enum-Stand).
- **Enums niemals neu erzeugen, solange Daten sie benutzen.** `DROP TYPE` + `CREATE TYPE`
  ist ein Datenverlust-Pfad (Werte, die nicht in der neuen Liste stehen, sind unschreibbar).
- Prod-Enum-Stand prüfen: `pg_enum` zählen (`2020`), nicht dem Snapshot vertrauen.

**2. Payload sortiert Migrationen nach `name`, nicht nach der `index.ts`-Reihenfolge.**

`20261108_150000_seed_…` lief vor `20261108_162507_add_…` → `relation "translations_copy"
does not exist`. Datenmigrationen müssen einen **kleineren** Zeitstempel als ihr
Schema-Pendant im selben Lauf haben (hier: `144000_add` → `150000_seed` → `151500_copy`).

**Verifikation vor dem Deploy** (nicht nur gegen die lokale Dev-DB, die den Drift schon
„verloren" hat):

```bash
# Prod-Zustand auf der lokalen DB simulieren: fremde Enums erweitern,
# Ziel-Tabellen + payload_migrations-Zeilen löschen, dann migrieren.
ALTER TYPE enum_pages_blocks_skillset_items_icon_name ADD VALUE IF NOT EXISTS 'Braces';
SELECT count(*) FROM pg_enum …  -- vor UND nach dem Lauf vergleichen (muss >= vorher sein)
```

Merke: Eine „grüne" lokale Migration beweist für Prod **nichts**, wenn die lokale DB den
Schema-Stand nie erreicht hat (SQLite-Historie, Downgrades, nie angewendete Drifts).

### SEO-/Identitäts-Copy: die letzten Literale (08.11.2026)

Die letzten hartkodierten Strings lagen an Stellen, die **nicht** in einem Request-Kontext
laufen und deshalb nicht einfach `await`en können. Drei Kategorien, drei Muster:

| Stelle               | Muster                                                                                                          | Warum                                                                                                                                                  |
| -------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `layoutMetadata.ts`  | Registry-Seeds als **statischer** Export (`layoutMetadata`), plus `perRequestMetadata()` für den echten Request | `export const metadata` kann nicht awaiten; der Wording-Test importiert das Objekt direkt. Das Layout nutzt jetzt `generateMetadata()` mit CMS-Werten. |
| `manifest.ts`        | Registry-Seeds (`seo.manifest*`)                                                                                | Der Browser holt das Manifest vor jeder Locale-Aushandlung; ein Install-Prompt darf nicht an einer DB-Runde hängen.                                    |
| `ogCard.tsx` / `/og` | Karte = reiner Renderer (Props), Route löst `site-settings` + `seo.ogSubtitle` auf                              | Satori läuft außerhalb des React-Request-Kontexts.                                                                                                     |
| `global-error.tsx`   | Registry-Seeds (`routes.globalError.*`)                                                                         | Letztes Dokument; darf nicht lesen, aber auch keine driftenden Literale tragen.                                                                        |
| `StructuredData.tsx` | `buildPerson(input)` statt `PERSON`-Konstante                                                                   | JSON-LD wird pro Request gebaut; Identity kommt aus `site-settings.identity`, Copy aus `seo.person*`.                                                  |

**Identität = Daten, nicht Copy.** Name, Adresse, Telefon, Profile und Sprachen liegen in
`site-settings.identity` (Gruppe, mit `sameAs`/`knowsLanguage` als Arrays). Eine Adresse ist
kein UI-Label; sie wird aus dem Impressum gepflegt. `src/lib/identity.server.ts` verbindet
beide Quellen zu `PersonIdentity` und baut den `Person`-Knoten.

**Leere Felder werden aus dem JSON-LD ENTFERNT**, nicht als `""` emittiert — schema.org
weist leere Werte zurück, und ein geleertes Feld soll den Graphen verschlechtern, nicht
zerstören.

**Merke beim Rebase/Checkout:** `git checkout <branch> -- src/cms/globals/X.ts` holt die
FREMDE Version und überschreibt lokale Arbeit. Wenn eine Config-Datei plötzlich alte Felder
(`maintenanceMode`) oder ein `pick()`-Leck hat, ist genau das passiert — die Datei gegen
`origin/main` zurücksetzen und die eigene Erweiterung neu einfügen.

## Projekt-Showcase: `projects` + `projectShowcase` (09.11.2026)

Ein paginierbares, tag-filterbares Projekt-Listing mit eigener Detailroute. Design:
`docs/design/projects-showcase.md` (Routing, Felder, Cache, Copy, Migrationen, Tag-Filter).

### Naming: `vibe*` → `project*` (Umbau 09.11.2026, verbindlich)

Das Feature hieß zuerst `vibeProjects`/`vibeTags`/`vibeShowcase` unter `/vibe-coding`. Der
Repo-Owner hat den Begriff **verworfen**: die Projekte entstehen MIT KI-Unterstützung, werden
aber an professionellen Standards gemessen (Regelwerk im Repo, Gates vor jedem Merge,
automatisierter Audit, Incidents werden diagnostiziert und behoben) — „vibe" transportiert
genau das Gegenteil. Deshalb ist „vibe" nirgends mehr erlaubt: keine Feld-, Collection-, Block-,
Typ-, URL-, Cache-Tag- oder Varianten-Namen, keine Copy.

Aktuelles Vokabular (exakt so verwenden): Collection `projects` / `projectTags`, Block
`projectShowcase`, Route `/[locale]/projects` + `/[locale]/projects/[project]`, Media-Varianten
`tile`/`tileWide`/`hero`, Cache-Tags `cms:projects`, `cms:projects:<slug>`, `cms:project-showcase`,
`cms:project-tags`, Copy-Keys `blocks.projectShowcase.*`, `routes.project.*`,
`commandItems.projects.*`.

**Alt-Slug ist absichtlich NICHT unterstützt:** kein Redirect (weder Proxy noch Traefik noch
Cloudflare), kein Eintrag in `PAGINATED_ROUTES`/Purge-Manifest/Sitemap/`llms.txt`. `/vibe-coding`
ist nach dem Umbenennen des CMS-Slugs auf `projects` schlicht ein normaler 404 — das Feature war
zum Zeitpunkt des Umbaus erst ~1 h live und die Rollout-Phase noch nicht abgeschlossen.

Rest-Vorkommen von „vibe" sind **nur** Historie und dürfen nicht angefasst werden:

| Stelle                                                                                                                                                                                    | Warum bleibt sie                                                                                                   |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Migrationen `20261109_171931_add_vibe_projects`, `20261109_175000_add_vibe_showcase_block`, `20261109_180000_seed_vibe_showcase_copy`, `20261109_183000_seed_command_palette_vibe_coding` | Prod identifiziert Migrationen am NAMEN (`payload_migrations`); Dateien byte-identisch halten und nicht umbenennen |
| `src/migrations/20261109_190000_rename_vibe_to_project.*`                                                                                                                                 | Die Umbenennungs-Migration selbst (Name beschreibt, was sie tut)                                                   |
| `src/migrations/index.ts`                                                                                                                                                                 | Importiert die obigen Dateien unter ihren historischen Namen                                                       |

### Umbenennungs-Migration `20261109_190000_rename_vibe_to_project`

Reines `ALTER … RENAME`, **kein** `migrate:create`-DROP/CREATE (der würde Daten vernichten).
Wichtig und gemessen (09.11.2026): `ALTER TABLE … RENAME` benennt **nur** die Tabelle und ihre
composite row types um — **nicht** Indexes, Constraints, Sequences oder Enum-Typen. Alles davon
wird einzeln umbenannt (Indexes/Constraints über die Payload-Namensregel `<tabelle><suffix>`,
Sequenzen `<tabelle>_id_seq`, Enums per `ALTER TYPE … RENAME`, nie DROP/CREATE). 216 Objekte
tragen den alten Namen, **jede** Anweisung ist per `to_regclass`/`pg_type`/`information_schema`
auf „alter Name existiert UND neuer nicht" gegated → idempotent und `down()`-fähig.

Medien-Varianten-Indexes: die neuen Namen sind NICHT ableitbar, weil Postgres bei 63 Zeichen
abschneidet; sie stehen deshalb explizit in der Migration und stammen aus Payloads eigener Diff
(`migrate:create` gegen das Live-Schema). Der Snapshot `20261109_190000_…json` ist Payloads
Generat — danach meldet `migrate:create` **„No schema changes detected"** (verifiziert).

Verifikation ohne Prod-Risiko: voller `pg_dump --schema-only -n public` + Fixture-Zeilen in eine
Scratch-DB, Migration dort laufen lassen, Inventar (Tabellen/Indexes/Constraints/Enums/Spalten/
Sequenzen) **vor/nach** vergleichen — 216 → 0, Zeilenzahlen identisch, `down()` stellt exakt 216
wieder her, zweiter `up()` ist ein No-op.

### Datenmodell

| Objekt                               | Rolle                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Collection `projects`                | Ein Projekt = ein Dokument. Drafts/Versionen, Live Preview, `wordingBeforeValidate`, `protectedAuthorshipFields()`, Cover **optional** (`tile`/`tileWide`/`hero`-Varianten, Basisbild des Teasers, siehe „Projekt-Teaser“), `tags` (Relationship), `stack`, `kind`, `githubUrl`, `liveUrl`, `featured`, `order`, Case-Study-Felder (context/approach/learnings/outcome), alles Text-Feld `localized` |
| Collection `projectTags`             | `slug` (unique) + lokalisiertes `label`. Bewusst eine Collection statt `select`-Enum: neue Tags ohne Migration, URL-stabile Slugs, immer gleiche Schreibweise                                                                                                                                                                                                                                        |
| Block `projectShowcase`              | Wird auf der CMS-Seite `projects` platziert, rendert Raster + Tag-Filter + Pagination. **Nur der ERSTE Block rendert** — ein zweiter würde `?page=`, das Pagination-Landmark und das `ItemList` verdoppeln                                                                                                                                                                                           |
| Route `/[locale]/projects/[project]` | Detailseite, `◐` Partial Prerender                                                                                                                                                                                                                                                                                                                                                                   |

### Vierte Navigationsfläche: Command-Palette (09.11.2026)

> **Stand 18.12.2026 (Plankopf Gate 2, Task 8):** `COMMAND_ITEM_DEFINITIONS` in
> `commandItems.ts` steht in Menü-Reihenfolge `home`, `architecture` (`/architecture`),
> `principles` (`/principles`), `career`, `projects`, `contact`, `impressum`, `settings`, danach
> die Startseiten-Abschnitte. `case-studies`, `tech-radar`, `leadership` sind **entfernt** (301 in
> `LEGACY_REDIRECTS`; nie auf Legacy-Pfade verlinken — Soft-Navigation kann das Fragment
> verlieren). **Neu:** `commandItemCopy` fällt auf einen `COPY_KEYS`-Seed zurück, wenn es einen
> gibt (`commandItems.architecture.*`, `commandItems.principles.*`, EN) — die Einträge
> verschwinden also nicht mehr still, solange Gate 3 die DE-Zeilen nicht geschrieben hat (DE
> zeigt bis dahin EN). Alle anderen `commandItems.<id>.*` haben weiterhin keinen Seed. Der
> Absatz unten zur „Seed-Migration“ ist Historie: neue Zeilen nur per Payload-MCP.

Das Listing erscheint in ⌘K als Eintrag **`projects`** (`href: '/projects'`, Gruppe `pages`). Das war die letzte Fläche ohne den Eintrag — Drawer und
Footer lesen das `navigation`-Global, die Palette dagegen `src/components/ui/commandItems.ts`
(Struktur) + `translations.copy` (Label/Keywords).

- Label/Keywords: `commandItems.projects.label` / `.keywords`, Seeds in Migration
  `20261109_183000_seed_command_palette_vibe_coding` (de + en, `WHERE NOT EXISTS`).
- **Keine `COPY_KEYS`-/`COPY_LIST_KEYS`-Einträge** — `commandItems.*` wird per id zur Laufzeit
  adressiert (`commandItemCopy`) und ist dort bewusst nicht enumeriert (siehe Kommentar an
  `COPY_LIST_KEYS`). Neuer Palette-Eintrag = Struktur-Eintrag + Seed-Migration, nichts sonst.
- **Ein leerer Label-Wert löscht den Eintrag still** (`getCommandItems` droppt ihn statt einen
  Blank zu rendern). Ein fehlender Seed sieht also nicht wie ein Fehler aus, sondern wie eine
  fehlende Seite — beim Anlegen neuer Palette-Einträge immer beide Locales seeden.
- **Projekt-Detailseiten sind NICHT in der Palette** (bewusste Entscheidung): die Palette wird im
  Layout server-seitig aus `'use cache'`-Daten gebaut und als Prop in eine Client-Komponente
  gereicht; jedes Projekt einzeln aufzunehmen hieße, die Collection bei jedem Shell-Render zu
  lesen und die Trefferliste unbegrenzt wachsen zu lassen. Das Listing ist die stabile
  Einstiegsfläche; die Suche nach Projekten gehört aufs Listing (Tag-Filter).

### Offener CMS-Schritt: `navigation.headerLinks`/`footerLinks`

Die Palette kennt das Listing über Code, das **Menü kennt es nur, wenn es im `navigation`-Global
steht** — das ist Content, kein Code. Ein späterer MCP-Write muss je Locale zwei Zeilen setzen
(Feldpfad `headerLinks` bzw. `footerLinks`, Array-of-`{ label, link, newTab }` bzw.
`{ label, link }`): DE `{ label: 'Projects', link: '/de/projects' }` und EN
`{ label: 'Projects', link: '/en/projects' }`; `newTab` bleibt `false` (interner Link).
Position: direkt nach dem Case-Studies-Eintrag, damit Menü und Palette dieselbe Reihenfolge haben.

### Listing: Pagination + Tag-Filter (SEO-Vertrag)

- URL-Schema: `?page=N` und `?tag=<slug>`, kombinierbar; Seitenwechsel behält den Tag, Tag-Wechsel springt auf Seite 1.
- **Page 1 emittiert nie `?page=1`** (`buildListingHref`); `?page=N` ist selbstkanonisch und indexierbar (jede Seite einer Serie ist ein eigenes Dokument).
- **`?tag=` ist eine Facette, kein Dokument:** `canonical` auf das nackte Listing + `robots: { index: false, follow: true }`. Auch kaputte/überlaufende `?page=`-Werte (`?page=abc`, `?page=99`) sind `noindex` und kanonisch auf die geklemmte Seite.
- Filter-Chips und Pagination sind **echte `<a href>`** (crawlbar, ohne JS nutzbar), `aria-current` für Zustand (nie nur Farbe), `nav aria-label` aus dem CMS, Ergebnisanzahl in `aria-live="polite"`, 44-px-Targets.
- Sitemap listet Listing + jede Detail-URL, **nie** `?page=`/`?tag=`. Filterte Seiten erzeugen kein `ItemList` (Design § 10.3).

### Edge-Purge paginierter Routen: **Prefix statt URL-Liste**

`?page=N` und `?tag=` sind eigene Cloudflare-Cache-Objekte (Cache-Key enthält den Query). Eine Bare-Path-Purge lässt sie bis zu `s-maxage` veralten. Lösung:

- `PAGINATED_ROUTES`/`isPaginatedRoute` (`src/cms/cache/frontend/routes.ts`) markiert Routen mit Query-Varianten; der Purge-Client schickt sie als **Prefix** (`host+path`, ohne Scheme/Query/Fragment) — **eine Operation** statt N URLs, deckt `?page=` **und** `?tag=` ab.
- 100-Operationen-Cap bleibt, Batching exakt (kein stilles Verwerfen), Teil-Erfolg = `failed` + Circuit Breaker, ein 429-Retry.
- `/_next/static` bleibt strukturell unpurgebar **und** unpräfigierbar (`isPurgeablePath` + `normalizePrefixPath`).
- Deploy-Purge (`scripts/cf-purge.mjs`) zieht die Prefix-Liste aus `/api/purge-manifest` (statisch, `no-store`, kein DB-Read, kein Secret). Die API-Route ist legitim: externer Caller = Deploy-Skript, das keine Server Action aufrufen kann.
- **`totalPages` wird nirgends aufgelöst** — ein Prefix-Purge braucht es nicht, und im Payload-Hook ist es nicht synchron verfügbar.

### Gelernte Fehler (diese Session)

- **[Next-16/Route-Typen] `generateStaticParams` + `instant = false` dürfen bei Umbauten der Catch-All-Page nicht verloren gehen.** Symptom beim Build: `A required root parameter (locale) was not provided in generateStaticParams for /[locale]/[[...slug]]`. Beim Umschreiben der Page (searchParams-Plumbing) prüfen, dass beide Exporte erhalten bleiben.
- **[Typen] `PageProps`/`LayoutProps` existieren erst nach `npx next typegen`** — ohne `.next/types` meldet `tsc --noEmit` `Cannot find name 'PageProps'`, obwohl der Code korrekt ist. Vor jeder Typecheck-Diagnose einmal typegen laufen lassen.
- **[Cache/Barrel] Ein modul-level `const Set` (z. B. `KNOWN_SLUGS`), das durch das `frontendCache`-Barrel sternexportiert wird, kann unter esbuild `Cannot access … before initialization` werfen** (Zirkularität über den Barrel). Registries liegen deshalb in einem `globalThis`-gekeyten Record.
- **[Cloudflare/Purge] „Prefix-Purge geht auf dem Free-Plan nicht" ist falsch** (seit 04/2025 für alle Pläne). Die frühere Notiz „`success: true`, evictet nichts" gilt nur für **fremde Hosts** in einer Zone — ein Prefix derselben Zone evictet sehr wohl, inklusive Query-Varianten. Auf Add-on/Pionier-Doku nicht verlassen, API-Format beachten: `host+path`, **kein** Schema, **kein** Query/Fragment (wird sonst abgelehnt).
- **[Prozess] Verifizierte Zahlen vor dem Schreiben prüfen.** Zwei Copy-Pässe lieferten abweichende Werte (Dashboard-Karten 79 vs. 155 → real 149; „43 PRs über 9 Repos" → real 8 Repos). Jede Zahl in Case-Study-Texten braucht eine Quelle; das Evidence-Log liegt in `/tmp/opencode/project-copy-final.md`.
- **[Marken-/Positionierungs-Wording] „Projects" ist als Selbstbezeichnung unerwünscht.** Die Projekte entstehen MIT KI-Unterstützung, werden aber an professionellen Standards gemessen (Regelwerk im Repo, Gates vor jedem Merge, automatisierter Audit über den erzeugten Code, Incidents werden diagnostiziert und behoben). Copy formuliert entsprechend — nie als „schnell, niemand prüft".
- **[Bilder/next/image] Absolute Media-URLs aus Payload → `400 "url" parameter is not allowed`, ALLE CMS-Bilder leer** (11.11.2026, Prod `/de/projects`). Seit dem `serverURL`-Fix (CSRF-Allowlist, 10.11.2026) liefert Payload `media.url` und jede Variante **absolut** (`https://mostheimer.de/api/media/file/…`). `next/image` klassifiziert das als **remote**; ohne `images.remotePatterns` antwortet der Optimizer `/_next/image` mit 400 und 30 Byte Body — die Dateien selbst sind intakt (`/api/media/file/…` → 200 `image/png`). Fix: `mediaSrc()` (`src/lib/mediaSrc.ts`) reduziert eigene Upload-URLs (`/api/media/file/`, `/media/`) auf den **Pfad**; angewendet in `pickImage.ts` (Showcase + Detail-Hero), `ImageTextBlock`, `HeroBlock`. Bewusst **kein** `remotePatterns`: der Optimizer würde sich selbst per Netz abfragen und auf jeder anderen Origin (dev `localhost:3000`, Preview-Host) brechen. Merke: Bei „Bilder fehlen, Datei ist aber 200" zuerst `/_next/image?url=…` direkt prüfen — der 400 kommt vom Optimizer, nicht vom Upload.

## Projekt-Teaser (18.12.2026)

Listing-Kacheln und Detail-Hero zeigen kein fertiges Cover mehr, sondern ein **im Browser gezeichnetes Planblatt**
(`src/components/projects/ProjectTeaser.tsx`, Logik import-frei in `teaserLayout.ts`): Rahmen, Mittellinien, Maßketten,
Passkreuz, Stückliste (`stack`) und Schriftfeld (Blatt `P-<id> · DE|EN`, Benennung, Art, Maßstab). Das CMS-Cover ist nur
noch das **Basisbild** im Planfeld (`next/image`, `mediaSrc()`, `object-position` aus dem Fokuspunkt `focalX/focalY`).
Ohne Cover zeichnet die Plate eine Schraffur + den Titel typografisch (`data-teaser-variant="type"`). Theme = Palette-Klassen
(`stroke-line`, `fill-sheet`, `text-slate` …) → Tag/Nachtausgabe ohne Extra-Code; Sprache = Copy + Locale-Code im Schriftfeld.

- **Container Queries, nie Viewport-Queries.** Der Teaser ist der benannte Container `@container/project-teaser`
  (`container-type: inline-size`). Drei Formate liegen alle im SSR-Markup, CSS wählt das sichtbare:
  `compact` < 22rem, `tile` 22–56rem, `hero` ≥ 56rem (`TEASER_BREAKPOINTS`). Die Box hat eine feste Aspect-Ratio
  (`aspect-video`, ab 56rem `aspect-[12/5]`), Höhe hängt nie vom Inhalt ab → CLS 0. Derselbe Aufruf passt in Kachel,
  Featured-Kachel und Detail-Hero — **keine** Format-Props. Schrift skaliert über `clamp(…, <n>cqi, …)`.
- Klassen wie `@[22rem]/project-teaser:hidden` müssen **literal** im Quelltext stehen (Tailwind scannt Text); der Test
  vergleicht sie mit `TEASER_BREAKPOINTS`. Schwelle ändern = beide Stellen.
- Linien: SVG mit festem viewBox + `preserveAspectRatio="none"`, deshalb `vectorEffect="non-scaling-stroke"` **an jedem
  Element** (wird von `<g>` nicht vererbt). Texte sind HTML-Overlays in %-Boxen (`toBox`), nicht `<text>` — sonst
  verzerren sie mit dem viewBox.
- Ein **einziges** `<img>` für alle drei Formate (Position per CSS-Variablen `--teaser-<format>-l/t/w/h`) → kein
  doppelter Download. `sizes` aus `TEASER_IMAGE_SIZES` (tile/featuredTile/hero); der Hero ist `priority`.
- Alle Overlays `aria-hidden`; der zugängliche Name bleibt der Link-Titel in der Kachel bzw. die H1 der Detailseite,
  das Bild behält sein Media-`alt`.
- **`coverImage` ist optional** (Admin-Feld ohne `required`). **Keine Migration nötig:** `projects.cover_image_id` und
  `_projects_v.version_cover_image_id` waren wegen Drafts schon nullable (`migrate:create … < /dev/null` → „No schema
  changes detected“). `routes.project.noCover` ist entfernt (der Teaser ersetzt den Platzhalter).
- **Copy-Keys** (`COPY_KEYS`, EN-Seed; DE per Payload-MCP): `blocks.projectTeaser.sheetLabel` Sheet/Blatt,
  `titleLabel` Title/Benennung, `kindLabel` Type/Art, `stackLabel` Parts list/Stückliste, `scaleLabel` Scale/Maßstab,
  `scaleValue` 1:1, `planLabel` Plan view/Draufsicht, `noImageLabel` No illustration/Ohne Abbildung.
  Loader `loadProjectTeaserCopy`, hängt als `copy.teaser` an Showcase- und Detail-Copy.
- Lokal fehlen die Upload-Dateien (`/api/media/file/*` → 500/404) — für Browserchecks Testbilder nach
  `.next/standalone/public/media/` legen (jeder Build löscht sie). Storybook-Asset-Importe sind unter Vitest leere
  Strings → Tests setzen ein echtes Fixture-Bild ein.
- Gemessen (Standalone, Chromium, 18.12.2026, 72 Läufe: Listing DE/EN + 4 Detailseiten × Tag/Nachtausgabe ×
  375/768/1280/1920 + large-font 375/1280): non-caret CLS 0, axe 0 (12 Läufe @1280), kein Overflow der Teaser-Box,
  Format je Breite: 341 px compact, 398 px tile, 806 px tile (Featured), 1214 px hero; mit large-font kippt die
  398-px-Kachel auf compact (Container-`rem` = Root-Größe — gewollt, größere Schrift = weniger Dichte).
  JS/CSS-Delta `/de/projects` und Detail je +3,4 KB (+0,46 %, 14 Chunks wie vorher).

## Storybook (Stand 13.11.2026)

Storybook 11.0.0-beta.3 mit `@storybook/nextjs-vite` (Vite-Builder) dokumentiert **jede**
UI-Komponente und jeden Content-Block. Es läuft **kein eigener Container**: der statische
Build liegt im Next-Projekt und wird unter `/storybook` ausgeliefert.

### Befehle & Auslieferung

| Befehl                    | Wirkung                                                                                                  |
| ------------------------- | -------------------------------------------------------------------------------------------------------- |
| `npm run storybook`       | Dev-Server auf `:6006` (öffnet keinen Browser — v11-Default)                                             |
| `npm run build:storybook` | statischer Build nach `src/public/storybook` + `scripts/storybook-absolute-paths.mjs`                    |
| `npm run build`           | `prebuild` → `generate:css` → `build:storybook` → `next build` (Storybook ist damit **immer** im Deploy) |

- **Kanonische URL: `/storybook` OHNE trailing slash.** `/storybook/` → **308** (Next-
  Trailing-Slash-Normalisierung + expliziter `redirects()`-Eintrag). `next.config.ts` hat
  genau zwei Storybook-Einträge: `rewrites.beforeFiles` `/storybook` → `/storybook/index.html`
  (Next löst für `public/`-Verzeichnisse **keinen** Directory-Index auf) und den 308.
- **`src/proxy.ts` muss `/storybook*` überspringen.** Next prüft `beforeFiles`-Rewrites
  **nach** dem Proxy; ohne Skip wird `/storybook` als unbekannter Slug lokalisiert
  (`307 → /en/storybook`) und der Rewrite kommt nie zum Zug.
- **Asset-Base ist absolut (`/storybook/`)**, gesetzt in `.storybook/main.ts` (`viteFinal.base`)
  plus `<base href="/storybook/" />` via `managerHead`. Grund: der Manager schreibt seine
  Bundles relativ (`./sb-manager/…`); unter `/storybook` (ohne Slash) würde das gegen
  `/sb-manager/…` aufgelöst. Die `<link rel="modulepreload">`/Inline-`@font-face`-`url()`
  stehen im Template **vor** dem `<base>` → `scripts/storybook-absolute-paths.mjs` hebt sie
  statisch auf `/storybook/`.
- **Eigene CSP nur für `/storybook*`** (`STORYBOOK_CSP` in `next.config.ts`): erlaubt
  `fonts.googleapis.com`/`fonts.gstatic.com` für die Docs-Typografie. Die App-Policy bleibt
  unverändert streng (`font-src 'self'`).
- Der Output ist gitignored (`/src/public/storybook/`) und wandert über den Dockerfile-Copy
  von `src/public` nach `/app/public` (≈ 7,6 MB im Image). **Nie** `staticDirs` auf
  `src/public` setzen — der Output läge sonst in sich selbst.

### Konventionen für Stories

1. Datei **neben** der Komponente: `src/components/…/X.stories.tsx`, Titel `'<Gruppe>/<Name>'`
   mit fester Sortierung `Foundations`, `UI`, `Blocks`, `Compositions`, `Chrome`, `Features`,
   `Brand`, `Projects`, `Layout` (`storySorts` in `.storybook/main.ts`, Test `storybook-foundations.int.spec.ts`).
2. `tags: ['autodocs']` ist global gesetzt — jede Story-Datei bekommt eine Docs-Seite.
3. **Kein eigener Provider-/Theme-Wrapper in Stories.** Global laufen `withTheme`
   (SettingsProvider + `.dark`/`.light` auf `<html>`), `withTranslations` (Fixture) und
   `withAppShell` (Padding/Breite). Breite pro Story: `parameters: { appShell: { maxWidth: '4xl' } }`
   — nur Schlüssel aus `MAX_WIDTH`, weil Tailwind Klassennamen als Text scannt.
4. **States sind eigene Exports** (`Default`, `Compact`, `Empty`, `LongContent`, `De`, `En`,
   `AllVariants` …), kein Sammel-Canvas — nur so prüft der a11y-Addon sie einzeln.
5. Copy kommt aus `src/stories/mockTranslations.ts` (`mockTranslations` für den Context,
   `mockCopy.<de|en>.<bundle>` für Block-Props) — **nie** hartkodierte Labels.
6. Block-Fixtures liegen in `src/stories/fixtures/*.ts`, typisiert über
   `Extract<NonNullable<Page['layout']>[number], { blockType: '…' }>` (kein `any`).
7. **Async Server Components** (z. B. `Footer`) nicht direkt rendern: `Suspense` +
   `use(promise)` (`src/stories/fixtures/async.tsx`), oder Story weglassen und begründen.
   `BlockRenderer` (`src/components/blocks.tsx`) ist **nicht** storybar — er ruft
   `'use cache'`-Queries außerhalb eines Next-Request-Kontexts.
   `ReleaseGuard` wird gestoryt, aber **nur** mit gemocktem `/api/health` (gleiche
   Release-ID, `beforeEach`/`afterEach`); eine Story mit abweichender ID würde
   `window.location.reload()` auslösen → Reload-Schleife im ausgelieferten Storybook.
8. Storybook 11 nutzt **serverseitiges Docgen** (TypeScript-Compiler-API) — es braucht das
   Projekt-`typescript` (6.x), **nicht** `@typescript/native` (TS 7 hat keine Compiler-API).
   `typescript.reactDocgen` ist deshalb bewusst nicht konfiguriert.

### Werkbank: Foundations + Compositions (Gate 1, 17.12.2026)

**Toolbar-Globals** (`.storybook/preview.tsx`, `initialGlobals`: `light`/`de`/`normal`/`on`): `theme` (Tag · Nachtausgabe · System;
setzt `html.light|dark`, `system` folgt dem OS live), `locale` (`de`/`en`; Translations-Fixture + `<html lang>`), `fontSize`
(normal / `html.large-font`), `motion` (an = `html.motion-assets`, aus = `no-animations` auf `<html>` und `<body>`).
Backgrounds-Addon ist abgeschaltet (`backgrounds: { disable: true }`) — der Grund kommt aus dem Theme.

- **`Foundations/*`** (`src/stories/foundations/`): `Colors` (Werte **nur zur Laufzeit** per `getComputedStyle` der `bg-<token>`-Swatches,
  keine Hex-Liste; Kontrast-Badges mit Icon + Text, nie nur Farbe), `Typography` (nur Klassen, die Blöcke heute nutzen, Pixel gemessen),
  `Layout` (12-Spalten-Overlay, max 1280 px, gap 24 px, Radius 0), `Focus` (spiegelt die echte `:focus-visible`-Regel aus den geladenen
  Stylesheets), `Motion` (zeigt `motionEnabled()` und `--motion-draw` live).
- **`Compositions/*`** (`src/stories/compositions/`, Gate 2 Task 10): ganze Seiten aus `PreviewBlockRenderer` je Block über `PageComposition.tsx`
  (kein `SiteChrome` — Server-Reads). Stories `Compositions/Plankopf Start` (`Ohne Porträt`, `Mit Porträt`; `variant` `home`), `Architecture`,
  `Principles`, `Career` (genau ein `#references`), `Contact` (`variant` `compact`). **Sprache nur über das Toolbar-Global `locale`**
  (`compositionLocale(globals)` wählt die DE/EN-Fixture) — keine `De`/`En`-Duplikate. Unterseiten bekommen den CMS-Seitentitel als `title`;
  `PageComposition` rendert ihn wie die öffentliche Seite über `PageTitleHeader` (`src/components/layout/PageTitleHeader.tsx`) nur, wenn kein
  Block selbst eine H1 trägt (`needsPageTitleHeading`: `hero`, `planHero`). Alle Seiten aus **einer** Fixture-Quelle
  `src/stories/fixtures/plankopf.ts` (`plankopfStartPage`, `plankopfStartPageWithPortrait`, `architecturePage`, `principlesPage`, `careerPage`,
  `contactPage`, je `{ de, en }`; Titel `plankopfPageTitles`; Block-Fixtures `planHeroNoPortrait` … `careerTimelineBlock`,
  `contactChannelsBlock` (`techSection` mit Attrappen `mail@example.com`/`+49 000 0000000`/Musteradresse — nie echte Kontaktdaten);
  Porträt = neutrale `sea-wash`-Fläche als Data-URI, kein Foto). (Die Vergleichs-Story „Bestandsseite Start (Alt)“ ist mit Gate 4 entfernt.) Test: `tests/int/page-compositions.int.spec.ts`. `PreviewBlockRenderer`/`PreviewLive`/`PageComposition` haben seit Gate 2 Task 1 **getrennte**
  Props `locale` (`de`/`en`, Sprachvarianten wie Bento-Anker) und `variant` (`home`/`compact`, Hero-Look); `variant` wird nie mehr als `locale` durchgereicht.
  `tests/int/preview-dispatch.int.spec.ts` hält das fest.
- **`mockCopy` ist je Locale gegliedert** (`mockCopy.de.<bundle>` / `mockCopy.en.<bundle>`, Typ `MockBlockCopy` = `PreviewCopy` ohne `status`/`imageText`);
  `previewCopyByLocale` (`fixtures/features.ts`) ergänzt diese zwei Gruppen aus der Registry, `previewCopy` ist der DE-Default. `PreviewCopy` führt die
  Plankopf-Bundles (`planHero`, `systemMap`, `tradeOffs`, `beyondWork`, `topicMatrix`; Typen `PlanHeroCopy` … aus `translationBundles.server.ts`, Komponenten
  re-exportieren sie, deklarieren keine zweite Form); die Timeline-Copy trägt `referencesLabel`/`layerMarkerLabel`. Server-Dispatcher laden ein Bundle
  erst, wenn die Komponente existiert (kein verworfener Cache-Read).
- Farbmathe: `src/stories/foundations/colorMath.ts` (`parseColorWith` — siehe „Gelernte Fehler"). Alle Foundations-Stories sind axe-sauber (0 Verstöße, Tag + Nachtausgabe).

### Projekte: `storybookUrl`

`projects` hat ein optionales Feld `storybookUrl` (Migration
`20261113_192301_add_project_storybook_url`, nur `ADD COLUMN`, die Enum-Churn des
Generators wurde entfernt). Der Detail-Renderer zeigt es als dritten externen Chip
(`ProjectExternalLink`), Copy-Key `routes.project.storybookCta` (Seed via Payload-MCP).
`projectView.storybookUrl` ist URL-validiert (`https?://`), leere Werte rendern nichts.

- **[Storybook/Env] `envConfig` im Storybook-Build braucht Build-Time-Defines, kein Runtime-Shim** (13.11.2026, Prod-Bug). `Layout/SiteChrome` und `Features/StructuredData` importieren `@/envConfig`, das `process.env` beim Modul-Import validiert und im Production-Runtime ohne `PAYLOAD_SECRET` (min. 32 Zeichen) wirft. Vite **ersetzt `process.env.*` statisch** — ein `src/stories/fixtures/envShim.ts`, das `process.env` zur Laufzeit setzt, ist im ausgelieferten Build wirkungslos (Symptom: roter Storybook-Fehlerrahmen „Invalid or missing PAYLOAD_SECRET", obwohl die Story lokal lief). Fix: `viteFinal.define` in `.storybook/main.ts` setzt Attrappen für `PAYLOAD_SECRET`, `DATABASE_URL`, `NEXT_PUBLIC_SERVER_URL`, `NEXT_PUBLIC_GTM_ID` und die Cloudflare-Variablen — keine echten Secrets, keine DB-Verbindung. Merke: **jede** Env-Abhängigkeit einer gestoryten Komponente gehört in dieses `define`, nicht in einen Import-Shim.
- **[Storybook/CSP] `connect-src` muss die Font-Origins mit erlauben** (13.11.2026). `style-src`/`font-src` allein reichen nicht: der Font-CSS-Request läuft (je nach Lader) als `connect-src`-Fetch und wird sonst blockiert (`violates ... connect-src 'self'`). `STORYBOOK_CSP` führt deshalb `https://fonts.googleapis.com` + `https://fonts.gstatic.com` auch in `connect-src`; die App-Policy bleibt unberührt.

## Consent-Banner: genau EINE Mount-Stelle (13.11.2026)

`SiteChrome` rendert `CookieConsent` selbst (`showConsent` default `true`). Das
`[locale]`-Layout darf **keine** zweite Instanz daneben setzen — Commit `7066151`
hatte beides eingebaut, seit 05.11. lagen dadurch **zwei identische Banner**
exakt übereinander (gemessen auf `mostheimer.de/de`: 2× „Alle akzeptieren",
gleiche Box `54,4,672×473`), inklusive doppeltem GTM-Init und zwei Focus-Traps.
Der 404-Fallback schaltet den Banner über `showConsent={false}` ab (kein
Translations-Provider dort).

- **Regel:** Consent-Mount nur in `SiteChrome`. Wer den Banner auf einer neuen
  Dokument-Chrome braucht, reicht `showConsent` durch statt eine Kopie zu setzen.
- Der gelöschte `src/app/global-not-found.tsx` bleibt gelöscht: der 404-Status
  entsteht im Proxy (`3d02102`), `experimental.globalNotFound` ist `false`.
- Die ungenutzten Utilities `card-industrial`, `glow-*`, `text-glow-*`,
  `ring-gauge`, `rule-accent*` wurden mit derselben Aufräumrunde aus
  `globals.css` entfernt (0 Verwendungen in `src/**`).

## Agent Readiness (19.11.2026)

Die maschinenlesbare Oberfläche liegt bewusst neben der Website, nicht in ihr:

| URL                                    | Inhalt                                                                |
| -------------------------------------- | --------------------------------------------------------------------- |
| `/openapi.json`                        | OpenAPI 3.1 (`src/cms/aeo/openapi.ts`), unique operationIds, Schemas  |
| `/api`                                 | JSON-Index mit Endpunkten + Discovery-Links (kein HTML-Fallback mehr) |
| `/docs`, `/mcp`                        | Menschliche Doku je Locale; im Footer als „Developers"/„MCP" verlinkt |
| `/llms.txt`                            | When-to-use, API-Links, Seitenindex                                   |
| `/.well-known/mcp/manifest.json`       | Streamable-HTTP-Endpoint `/api/mcp`, Auth, Tool-Liste                 |
| `/.well-known/agent-skills/index.json` | Skill-Discovery + `…/mostheimer-site/SKILL.md`                        |
| `Accept: text/markdown`                | Markdown-Repräsentation jeder Content-URL                             |

**Markdown-Negotiation:** `src/proxy.ts` prüft `wantsMarkdown()` und rewritet auf
`/api/agent/markdown/<pfad>`; der Route Handler liest dieselben `'use cache'`-
Queries und serialisiert über `src/cms/aeo/markdown.ts`. `Vary: Accept` setzt die
Markdown-Route selbst; für HTML kommt es über die Cloudflare Response-Header-
Transform-Rule (`http_response_headers_transform`, `Vary: add Accept`). Cloudflare
kann den Cache-Key nicht nach `Accept` variieren (Free-Plan, `custom cache key`
nicht freigeschaltet), deshalb rewritet eine Cloudflare **URL-Rewrite-Rule**
(`http_request_transform`) Markdown-Requests am Edge auf
`/api/agent/markdown/<pfad>` — die Client-URL bleibt die Seiten-URL, aber der
Cache-Key ist ein eigenes Objekt. Eine Cache-Rule gibt diesen Objekten 300 s
Edge-TTL (2xx) und `no-store` für 4xx; HTML bleibt bei 1 d. Der Origin-Proxy
macht denselben Rewrite für lokale/Standalone-Requests.

**404 für Agents:** Der Proxy antwortet bei unbekannten Slugs mit
`NextResponse.next({ status: 404 })`; die Markdown-Route liefert für denselben
Pfad `404` + `text/markdown` mit Links auf `/llms.txt`, `/sitemap.xml`, `/docs`
und `/openapi.json`. Der Status bleibt 404, der Body erklärt den Fehler.

**About:** `/about` ist ein `beforeFiles`-Rewrite auf `/:locale/career` (200,
gleicher Inhalt, Career bleibt canonical). Kein Redirect, damit Trust-Anchor-
Prüfungen eine echte Seite sehen.

**Alt-Slugs** (`case-studies`, `leadership`, `tech-radar`): 301 im Proxy **und** in der
Markdown-Route (Edge-Rewrite umgeht den Proxy) — siehe „Routenmodell Plankopf“.

**Wichtig:** Die Payload-REST-Endpunkte (`/api/pages`, `/api/projects`,
`/api/projectTags`, `/api/media`, `/api/globals/*`) sind anonym lesbar; Writes und
MCP brauchen `Authorization: users API-Key <key>`. Das OpenAPI-Spec dokumentiert
nur die öffentlichen Reads, keine Admin-/Write-Pfade.

## Review 17.12.2026: Fixes und neue Regeln

Vier parallele Reviews (Security, UI/UX, Prod-Content, Code) — hier nur, was Code und Regeln ändert.

- **`BlockRenderer` muss jeden Blocktyp kennen.** `case 'techSection'` fehlte seit #86: Datenschutz,
  Kontakt, Leadership und Impressum renderten öffentlich **ohne Fließtext** (Preview hat einen
  eigenen Dispatcher und zeigte es korrekt — deshalb im Admin unsichtbar). Jetzt: Case ergänzt,
  `default` ruft `assertNever(block)` (Compile-Fehler bei neuem Blocktyp) und
  `tests/int/block-dispatcher-parity.int.spec.ts` vergleicht beide Dispatcher mit der
  `Page.layout`-Union. **Neuer Blocktyp = beide Dispatcher + Test grün.**
- **Pfade mit Punkt unter `/de|/en` → 404.** Der Matcher schloss jeden Pfad mit `.` aus, `/de/foo.bar`
  lieferte die 404-UI mit **200** und wurde 30 Tage am Edge gecacht. Jetzt zweiter Matcher
  `'/(de|en)/(.*\\..*)'`, Proxy antwortet 404 (`handleLocalizedRequest`). Root-Dateien
  (`/favicon.ico`) bleiben ausgenommen. Nach dem Deploy einmal `/de/foo.bar` messen (404, `BYPASS`).
- **API-Key ≠ Admin.** `users` hat keine Rollen; ein API-Key (MCP) durfte per REST Users anlegen/
  löschen, fremde Keys per `reveal` offenlegen und Media löschen (MCP-Scope gilt nur für MCP-Tools).
  `src/cms/security/apiKeyGuard.ts`: `users.create/update/delete` und `media.delete` sind
  `sessionOnly` (`user._strategy !== 'api-key'`), `users.read` liefert API-Keys nur den eigenen
  Datensatz. **Folge:** MCP kann keine User mehr ändern/anlegen und `users.find` zeigt nur den
  Key-Owner. Schema unverändert (keine Migration).
- **`safeHref`:** Backslash ist verboten (`/\evil.example` wird vom Browser zu `//evil.example`).
  Lexical-Links laufen über `src/lib/richTextConverters.tsx` (`safeLinkConverters`): unsicheres Ziel →
  nur Text, kein `<a>`. Alle drei `LexicalRichText`-Stellen nutzen es; **neue Stelle = Converter mitgeben.**
- **Media:** `upload.pasteURL: false` (kein serverseitiger Fetch einer Fremd-URL).
- **`scripts/tmp/` entfernt** (Seed-/Probe-Skripte, widersprachen „Content nur per MCP", landeten im Image).
- **Rollen (Migration `20261217_194656_users_roles`):** `users.roles` (`admin`/`editor`, `saveToJWT`,
  Default `editor`; die Migration backfillt alle Bestands-User auf `admin`). `adminOnly` (create/delete
  users, `media.delete`), `usersRead` (Admin alle, alle anderen nur den eigenen Datensatz), `usersUpdate`.
  API-Keys sind nie Admin. **Neuer User = Editor**, Admin-Rechte nur über das Roles-Feld (nur Admins änderbar).
- **`locale=all` nur mit Login:** `rejectAnonymousAllLocales` (`beforeOperation` in `pages`/`projects`) → anonym 400.
- **Proxy-Slug-Cache ist pro Locale** (`pages:de`, `pages:en`, …): `_status` gilt pro Locale, `/en/x` kann 404
  sein, obwohl `/de/x` published ist.
- **Imprint:** CMS-Slug `imprint`, öffentliche URL `/impressum`. `slugToPath('imprint')` → `/impressum`
  (Sitemap + Purge); `/de|en/imprint` → 308 → `/impressum`.
- **Admin-ImportMap:** nur `(payload)/admin/importMap.js` (generiert, per `payload generate:importmap`).
  Die frühere leere `(payload)/importMap.js` war die tatsächlich importierte → entfernt, Imports zeigen auf die generierte.
- **Projekte:** `liveUrl`/`githubUrl`/`storybookUrl` mit `validateExternalUrl` (nur `http(s)`). Die Projekt-Live-Preview
  zeigte damals auf eine nicht existierende Route und wurde kurz entfernt; inzwischen gibt es die echte Route
  `/[locale]/preview/project` — siehe „Projekt-Live-Preview + Compose-Härtung“.
- **A11y-Fixes:** Consent-Fokus triggert auf `visible` (nicht `open`) + `max-h`/`overflow-y-auto`; Burger-Drawer setzt
  Hintergrund `inert` und fokussiert per `requestAnimationFrame`; Light-Theme-Tokens abgedunkelt
  (primary `#047857`, secondary `#0e7490`, ≥ 4.5:1 auf `#f8fafc` — **historisch**, abgelöst durch die Plankopf-Palette); Footer-Links `min-h-11`; Logo im Header
  skaliert (`max-w-[46vw]`, seit 18.12.2026 `min-w-0` + `max-w-full`, siehe Header-Abschnitt) → kein Burger-Abschnitt bei `large-font`; `/docs` + `/mcp` tragen `lang="en"` + hreflang.
- **DE-Palette war leer:** die `commandItems.*`-Zeilen lagen in `values` statt `text` (Reader liest `text`). Nur
  die Listen-Keys `blocks.hero.stackItems`/`metrics` nutzen `values`.
- **CI:** `.github/workflows/ci.yml` (lint, tsc, migrate auf Wegwerf-Postgres, vitest).
- **Weiterhin offen:** `/og`-Rate-Limit (Cloudflare-Regel), Purge-Queue wird erst beim nächsten Layout-Render geleert
  (Design-Frage), Case-Study-/Page-Block-Texte (Rollenformel, Zeugnis-Zitat, Cloudflare im Datenschutz) per MCP.

## Content-Backups (`backup/`)

- Ablage: `backup/<YYYY-MM-DD>/<type>/<id>.json` — `type` = Collection-Slug (`pages`, `projects`, `projectTags`, `media`) bzw. `globals` (Dateiname = Global-Slug). Inhalt: `locale: 'all'`, Drafts inkl., `depth: 0`, direkt aus dem Prod-MCP (`payload-prod`).
- **`users` fehlt bewusst** (MCP-Zugriff dort deaktiviert, Credentials/API-Keys gehören nicht ins Repo). Media-Dateien (Binärdaten) sind nicht enthalten, nur die Dokumente.
- Backups enthalten die öffentlichen Kontaktdaten aus dem Content (Mail/Telefon/Adresse), aber keine Secrets. Nie `apiKey`/`hash`/`salt` ablegen.
- Erstellung per Skript gegen `https://mostheimer.de/api/mcp` (JSON-RPC `tools/call`, Header `Authorization: users API-Key <Key aus ~/.secrets>`; Key nie ausgeben). `findGlobal` kennt kein `draft`.

## Projekt-Live-Preview + Compose-Härtung (17.12.2026)

- **Projekt-Live-Preview:** Route `/[locale]/preview/project?slug=…` (Server: Auth-Gate + Draft-Fetch, Client-Insel `PreviewProjectLive` mit `useLivePreview`, rendert `ProjectDetail` aus gemergten Daten). `Projects.admin.livePreview` zeigt dorthin. Proxy lässt `preview/project` durch (`forward`), `next.config.ts` hält sie aus dem Public-Cache (`(?!preview…)`-Lookahead). Kein `router.refresh()`.
- **Compose-Härtung:** `app` läuft mit `cap_drop: ALL`, `no-new-privileges`, `pids_limit: 256`, `read_only: true`, tmpfs `/tmp` + `/app/.next/cache`. Schreibbar bleiben nur Volumes `media-data` und `cf-state`. Vor Merge im Sidecar bewiesen (gleiches Image/User `nextjs`): Start, Restart, `/api/health`, `/de`, `/admin` = 200, Schreibtest media/cf-state ok, `/app` read-only. Rückweg: Keys entfernen, Volumes unberührt. Neue Schreibpfade im Image (z. B. weitere Caches) → tmpfs/Volume ergänzen, sonst `EROFS`.
- **Sidecar-Test-Falle:** Container mit `--network host` kollidiert mit lokal laufenden Ports (EADDRINUSE → der Test misst dann den ALTEN Prozess). Freien Port wählen, `docker logs` auf `EADDRINUSE` prüfen.
