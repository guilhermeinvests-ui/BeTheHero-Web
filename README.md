# Be The Hero — Web

Web frontend for Be The Hero, where NGOs (ONGs) register, log in with their
access ID, and manage the incidents (cases) they publish for people to help
with. Built with React 16, react-router-dom 5 and axios, scaffolded with
Create React App (`react-scripts` 3.4.1). The UI is in Portuguese.

This repository is the frontend only. The API lives in the sibling
`BeTheHero` repository, and the mobile app in `BeTheHero-Mobile`.

## Expected layout

```
BeTheHero/          API (port 3333) — owns docker-compose.yml
BeTheHero-Web/      this repository (port 3000 via compose)
BeTheHero-Mobile/   mobile app
```

## Run everything with Docker Compose

From the API repository, one command builds and starts the API, its
database and this frontend:

```bash
cd ../BeTheHero
docker compose up --build
```

- Web: http://localhost:3000
- API: http://localhost:3333

The compose `frontend` service builds this repository
(`context: ../BeTheHero-Web`) using the `Dockerfile` here: a
`node:22-alpine` build stage produces the static bundle, and an
`nginx:alpine` runtime stage serves it with SPA fallback
(`nginx.conf`), so deep links such as `/profile` load the app.

## Local development (without Docker)

Requires Node >= 18 (developed/tested on Node 22/24) and the API running
on port 3333 (see the `BeTheHero` repository).

```bash
npm install
npm start          # http://localhost:3000
```

### API URL configuration

The API base URL comes from `REACT_APP_API_URL` and defaults to
`http://localhost:3333` (see `.env.example`):

```bash
cp .env.example .env   # then edit if the API is elsewhere
```

Create React App inlines `REACT_APP_*` variables at build time, so after
changing the value you must restart `npm start` or rebuild. The same
applies to Docker: pass it as a build argument
(`docker build --build-arg REACT_APP_API_URL=http://host:3333 .`), which
the compose setup can wire through its `frontend` build args. The default
is correct for compose because the browser runs on the host and reaches
the API through its published port 3333.

## Tests and production build

```bash
CI=true npm test   # Jest + React Testing Library, non-interactive
npm run build      # production bundle in build/
```

`CI=true` makes `react-scripts test` run once and exit instead of staying
in watch mode; CI sets it automatically, and it is set explicitly in the
GitHub Actions workflow.

## Pages and routes

| Route            | Page        | Purpose                                            |
| ---------------- | ----------- | -------------------------------------------------- |
| `/`              | Logon       | Log in with the ONG access ID (`POST sessions`)    |
| `/register`      | Register    | Register a new ONG (`POST ongs`)                   |
| `/profile`       | Profile     | List/delete the ONG's incidents (`GET profile`)    |
| `/incidents/new` | NewIncident | Create an incident (`POST incidents`)              |

After login, `ongId` and `ongName` are kept in `localStorage`; the ID is
sent as the `Authorization` header on profile/incident requests.

## Note on `NODE_OPTIONS=--openssl-legacy-provider`

`react-scripts` 3.4.1 uses webpack 4, whose hashing relies on an OpenSSL
algorithm removed from the default provider in Node 17+. The `start`,
`build` and `test` scripts therefore run through `cross-env` with
`NODE_OPTIONS=--openssl-legacy-provider` so they work on modern Node
(18/20/22/24) and on Windows. This only affects the build/dev toolchain;
the production runtime is nginx serving static files.
