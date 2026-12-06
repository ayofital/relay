# Relay

A reliable webhook delivery service. Relay receives events and delivers them to subscribers' URLs over HTTP, retrying with backoff when a delivery fails.

**Status:** early work in progress, built as a learning project.

## Requirements

- Node.js 24 (the exact version is in `.nvmrc`)
- npm 11

## Getting started

```
npm install
```

## Commands

| Command | What it does |
| --- | --- |
| `npm test` | Runs the tests with Mocha |
| `npm run typecheck` | Checks types with the TypeScript compiler |
| `npm run lint` | Checks for likely bugs with ESLint |
| `npm run format` | Formats every file with Prettier |
| `npm run format:check` | Lists files that aren't formatted, without changing them |

CI runs `format:check`, `lint`, `typecheck` and `test` on every push and pull request.

## License

MIT