# EarthFate

A free browser RPG by Carlos Barreiro. Create a character, train its stats, and fight other players' characters all over the world. Cleanse the planet of evil, one battle at a time.

**Frontend:** Angular 11. **Backend:** [EarthFateApi](https://github.com/BarreiroReSird/EarthFateApi) (separate repository).

## What this is & how the two repos connect

This repository is the **game client**: everything you see and click in the browser. It stores nothing itself. Every login, character and battle result lives in the companion repository **EarthFateApi**, a small REST API.

They are two repos instead of one monorepo because the game is a static Angular app while the API is a Node.js server with its own database credentials, tests and deployment lifecycle. This separation lets the frontend be hosted anywhere (even as static files) while the backend evolves on its own.

## Why it exists & the comeback story

EarthFate started as a project built during my programming studies, backed by a small PHP API. That original API eventually disappeared, and the game was left unplayable.

Rather than let it die, the project gets a full rebuild from scratch. This time it has a proper REST API, real authentication, tests and a cleaner structure. It is also a second chance to practice professional habits (validation, security headers, rate limits, documentation) on a codebase small enough to explain in an interview.

## Try it (non-technical / beginners)

> **Honest heads-up:** this is a developer project, not a downloadable game. To play it locally you must install a few free tools first. There is no way around that. If that sounds like too much, the short version is: the game only runs on your own computer, and someone has to set up the backend once.

**What you need before anything else:**

1. **Node.js** (the tool that runs the code). Install the LTS version from https://nodejs.org
2. **The API repository** cloned next to this one, with its database configured. The [EarthFateApi README](https://github.com/BarreiroReSird/EarthFateApi) explains the one-time Google Sheets setup.

**Then, once per repo:**

```bash
npm install --legacy-peer-deps
```

**To play:**

```bash
npm run start:all
```

That single command starts **both** the game and the API at the same time. Open http://localhost:4200 in your browser, create an account, create your character, and start to battle.

> Note: `start:all` expects `EarthFateApi` to be cloned as a sibling folder (`../EarthFateApi`). If it is elsewhere, start each project separately: `npm start` in the API folder and `ng serve` here.

## Technical overview (for developers & recruiters)

### Stack

- **Angular 11.2** (NgModule architecture, RxJS, Karma/Jasmine). Chosen for the era the project was written. `.npmrc` sets `node-options=--openssl-legacy-provider` so builds work on modern Node.
- TypeScript ~4.1, TSLint, Protractor (the e2e scaffold is still present).

### Architecture

```
src/app/
├── components/    # login, home, navbar, createchar, evolution, battle
├── guards/        # AuthGuard checks the JWT exp claim before routing
└── services/      # LoginsService (HTTP), PlayersService (session/state),
                   # AdversarysService (current opponent)
```

- **API client:** `LoginsService` wraps every call to `/api/v1` (auth, characters CRUD, random opponent) with a `Bearer` JWT header.
- **Session:** the JWT lives in `localStorage` (`ef_*` keys). `AuthGuard` decodes the `exp` claim on the client, and `PlayersService.isTokenExpired()` adds a local 24-hour check.
- **Environments:** dev hits `http://localhost:3000/api/v1`; prod uses the relative `/api/v1` (same origin behind a reverse proxy).

### Game flow

Login or register, pick or create a character (30 stat points), train stats once a day, then battle a random character. Battles resolve on the client in `battle.component.ts`.

### Build & tests

```bash
ng build                  # dev build -> dist/
npm run build -- --prod   # production build
npm test                  # Karma unit tests (currently only boilerplate specs)
npm run lint              # TSLint
```

### Known limitations

- Angular 11, TSLint and Protractor are end of life. An upgrade is planned work, not a hidden problem.
- The client currently supports a single active character per session.
- See `TASKS.md` for the migration checklist. The personal backlog lives in `local/` (untracked).
