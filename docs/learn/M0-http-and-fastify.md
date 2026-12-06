# M0 lesson: HTTP and your first Fastify route

This lesson assumes you've never built a web server. Every new word is explained the first time it appears.

The examples are the toy pizza shop, not Relay. All output below is real, from Fastify 5.12 on Node 24.

## Part 1: HTTP in plain English

**HTTP** is the language programs use to talk over the web. It always works in pairs:

1. A **client** (a browser, a phone app, another server) sends a **request**.
2. A **server** (a program that waits for requests) sends back one **response**.

### What's in a request

| Part | What it is | Example |
| --- | --- | --- |
| **Method** | The kind of action wanted | `GET` (give me something), `POST` (here's something new) |
| **Path** | Which thing on the server | `/menu` |
| **Headers** | Extra labels, as name/value pairs | `content-type: application/json` |
| **Body** | Data sent along. `GET` requests usually have none | `{"pizza": "margherita"}` |

### What's in a response

| Part | What it is | Example |
| --- | --- | --- |
| **Status code** | A 3-digit number saying how it went | `200` |
| **Headers** | Labels about the response | `content-type: application/json; charset=utf-8` |
| **Body** | The actual data | `{"pizzas":["margherita","pepperoni"]}` |

### Status codes you'll meet first

The first digit tells you the family:

| Code | Name | Meaning |
| --- | --- | --- |
| `200` | OK | It worked |
| `201` | Created | It worked, and something new was saved |
| `400` | Bad Request | The client sent something wrong |
| `404` | Not Found | Nothing exists at that path |
| `500` | Internal Server Error | The server broke |

**2xx** means success, **4xx** means the client made a mistake, and **5xx** means the server made one. Relay will care a lot about this: when it delivers a webhook and gets a 5xx back, it should try again later. A 4xx usually means trying again won't help.

### JSON

**JSON** (JavaScript Object Notation) is the text format almost every web API uses for bodies. It looks like a JavaScript object, but keys must be in double quotes: `{"status":"ok"}`.

### Ports and localhost

- **localhost** means "this computer". `http://localhost:3000` is a server running on your own PC.
- A **port** is a numbered door on a computer. One program listens on each door. `3000` is a common choice while developing.

## Part 2: what Fastify does for you

A **web framework** handles the repetitive parts of HTTP for you: reading the raw request, turning your return value into JSON, setting the status code and headers, and sending `404` for paths you didn't define.

Your job is to write **routes**. A route is a method plus a path, paired with a **handler**: the function that runs when a matching request arrives.

## Part 3: the pizza shop server

Two files. First, `app.ts` **builds** the app but doesn't start it:

```ts
import Fastify from 'fastify';

export function buildApp() {
  const app = Fastify({ logger: true });

  app.get('/menu', () => {
    return { pizzas: ['margherita', 'pepperoni'] };
  });

  return app;
}
```

Line by line:

- `import Fastify from 'fastify'` loads the library. This is a **default import**: no `{ }`, because Fastify's main thing is exported as the file's default.
- `Fastify({ logger: true })` creates an app. `logger: true` makes it print a line for every request, which helps you see what's going on.
- `app.get('/menu', handler)` registers a route: "when a `GET` request for `/menu` arrives, run this function".
- The handler **returns an object**. Fastify turns it into JSON, sets status `200`, and sets the `content-type` header. You don't do any of that by hand.

Second, `server.ts` **starts** it:

```ts
import { buildApp } from './app.ts';

const app = buildApp();
await app.listen({ port: 3000 });
```

- `app.listen({ port: 3000 })` opens port 3000 and starts waiting for requests.
- Opening a port takes a moment, so `listen` returns a **promise**: an object that says "I'll finish later". `await` means "wait here until it finishes". You'll learn promises properly in a later lesson. For now, read `await` as "wait for this".
- `await` at the top of a file, outside any function, is allowed because your project is ESM (`"type": "module"`).

### Why two files?

`server.ts` opens a real port. Tests shouldn't do that: two test runs could fight over port 3000, and tests would be slower. So tests import `buildApp()` from `app.ts` and send requests to the app *without* a port. You'll do exactly that in the testing lesson that comes next.

This split is the first small piece of **architecture**: keeping "what the app does" apart from "how it's started".

## Part 4: what happens when it runs

Start it with `node src/server.ts`. The logger prints a line when the server is ready:

```
{"level":30,"time":1796573393571,"pid":10908,"hostname":"fital","msg":"Server listening at http://127.0.0.1:3000"}
```

These lines are JSON too. `level: 30` means "info", and `msg` is the human-readable part.

The server keeps running until you stop it, because it's waiting for requests. **Stop it with `Ctrl + C`** in that terminal.

Three requests and what came back:

| Request | Status | Body |
| --- | --- | --- |
| `GET /menu` | `200` | `{"pizzas":["margherita","pepperoni"]}` |
| `GET /drinks` | `404` | `{"message":"Route GET:/drinks not found","error":"Not Found","statusCode":404}` |
| `POST /menu` | `404` | `{"message":"Route POST:/menu not found","error":"Not Found","statusCode":404}` |

Notice the last one. The path `/menu` exists, but only for `GET`. **A route is the method and the path together.**

### How to send a request yourself

- **Browser:** open `http://localhost:3000/menu`. Browsers send `GET` when you visit a URL.
- **Terminal:** open a *second* terminal (the first is busy running the server) and type `curl.exe -i http://localhost:3000/menu`. The `-i` shows the status and headers as well as the body. In PowerShell, type `curl.exe`, not `curl`: plain `curl` in Windows PowerShell 5 is a different command with different output.

## Part 5: why not `async` here?

Many Fastify examples write `app.get('/menu', async () => { ... })`. Your ESLint config rejects that when the function never uses `await`:

```
6:29  error  Async arrow function has no 'await' expression  @typescript-eslint/require-await
```

A handler that only returns a value doesn't need `async`. Later, when a handler reads from the database, it *will* need `await`, and then `async` is correct.

## Your task: `GET /health` in Relay

A **health endpoint** is a route that answers "are you alive?". Hosting platforms and monitoring tools call it every few seconds, and if it stops answering, they restart the app or alert someone. Every backend service has one.

Build it:

1. Install Fastify as a **normal dependency**, not a dev dependency, because it runs in production: `npm install fastify`
2. Create `src/app.ts` with a `buildApp()` function that registers `GET /health`, returning `{ status: 'ok' }`.
3. Create `src/server.ts` that builds the app and listens on port `3000`.
4. Add a script `"start": "node src/server.ts"` to `package.json`.
5. Run `npm start`, then check `http://localhost:3000/health` in your browser and with `curl.exe -i`.
6. Run `npm run typecheck`, `npm run lint` and `npm run format:check` before you commit.

## Check the official docs yourself

- MDN, "An overview of HTTP": https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview
- MDN, "HTTP response status codes": https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status
- Fastify, "Getting Started": https://fastify.dev/docs/latest/Guides/Getting-Started/
- Fastify, "Routes": https://fastify.dev/docs/latest/Reference/Routes/
