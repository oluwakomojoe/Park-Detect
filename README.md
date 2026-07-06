# ParkDetect Source Code

This is a Vite + React + TypeScript web application.

## Requirements

- Node.js 18+ (recommended)
- npm 9+ or a compatible npm client

## Install dependencies

From the project root:

```bash
npm install
```

If you want a plain dependency reference, see `requirements.txt` in the repo.

## Run the development server

Start the app locally:

```bash
npm run dev
```

Then open the URL shown in the terminal, for example:

```text
http://localhost:8080/
```

## Build for production

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Project scripts

- `npm run dev` — start the development server
- `npm run build` — build the app for production
- `npm run lint` — run ESLint checks
- `npm run preview` — preview the production build
- `npm test` — run Vitest tests
- `npm run test:watch` — run Vitest in watch mode

## Notes

- This repo uses `vite`, `react`, `tailwindcss`, and shadcn-ui components.
- If you run into missing package errors, re-run `npm install`.
- The `requirements.txt` file contains the full list of dependencies from `package.json`.
