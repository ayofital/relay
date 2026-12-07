# Testing lesson 2: testing HTTP routes with Supertest

Lesson 1 tested a plain function: call it, check what it returned. This lesson tests a **route**: send a request to the app, then check the response.

The examples are the toy pizza shop, not Relay. All output below is real, from Mocha 12, Chai 6, Supertest 7 and Fastify 5 on Node 24.

## Unit tests and integration tests

- A **unit test** checks one small piece on its own. Your `isFinal` tests are unit tests.
- An **integration test** checks that several pieces work *together*. Here: Fastify, your route, your handler and the JSON conversion, all at once.

HTTP tests are integration tests. They're slower than unit tests (milliseconds instead of microseconds), but they test what a real client actually sees.

## What Supertest does

**Supertest** sends HTTP requests to your app from inside a test, and gives you the response to check. You don't start the server yourself or pick a port. Supertest opens a temporary port, sends the request and closes it again.

That's why `app.ts` and `server.ts` are separate files: the test imports `buildApp()` and never touches `server.ts`.

## The pizza shop test

The app from the HTTP lesson has one route, `GET /menu`. Here's a test file for it, `test/menu.test.ts`:

```ts
import { expect } from 'chai';
import request from 'supertest';
import { buildApp } from '../src/app.ts';

describe('GET /menu', () => {
  let app: ReturnType<typeof buildApp>;

  beforeEach(async () => {
    app = buildApp();
    await app.ready();
  });

  afterEach(async () => {
    await app.close();
  });

  it('returns the pizzas', async () => {
    const response = await request(app.server).get('/menu');

    expect(response.status).to.equal(200);
    expect(response.body).to.deep.equal({
      pizzas: ['margherita', 'pepperoni'],
    });
  });
});
```

Each new piece, one at a time:

### `import request from 'supertest'`

Supertest's main export is a function. People name it `request` because that's what it makes.

### `async` test functions

`it('...', async () => { ... })`: sending a request takes time, so the test uses `await`. When a test function is `async`, Mocha **waits** for it to finish before deciding pass or fail. Without `async`/`await`, Mocha would check the results before the response arrived.

### `beforeEach` and `afterEach`: hooks

A **hook** is a function Mocha runs around your tests:

| Hook | When it runs |
| --- | --- |
| `beforeEach` | Before *every* `it` in this `describe` |
| `afterEach` | After *every* `it`, **even if the test failed** |
| `before` / `after` | Once, before the first / after the last test |

Here, every test gets a **brand-new app**, so one test can never affect another. That's called **test isolation**.

`afterEach` closes the app. If the `close` were at the bottom of the `it` instead, a failing `expect` would stop the test before reaching it, and the app would stay open. A test run with leftover open apps can hang instead of finishing.

### `let app: ReturnType<typeof buildApp>`

The variable is declared outside the hooks so both hooks and every `it` can use it. TypeScript needs to know its type, and writing out Fastify's full app type by hand would be long and messy. So:

- `typeof buildApp` means "the type of the function `buildApp`".
- `ReturnType<...>` is a built-in TypeScript helper meaning "whatever that function returns".

Together they say: "`app` has the type of whatever `buildApp()` returns." If `buildApp` changes, this type follows automatically.

### `await app.ready()`

Fastify sets up routes and plugins *before* it can answer requests. `ready()` waits for that setup to finish. Always call it before sending requests in tests.

### `request(app.server).get('/menu')`

- `app.server` is the plain Node.js HTTP server inside the Fastify app. Supertest needs that, not the Fastify app itself.
- `.get('/menu')` sends a `GET` request to `/menu`. There's also `.post(...)`, `.put(...)`, `.delete(...)`.
- `await` waits for the response.

### `response.status` and `response.body`

- `response.status` is the status code, a number like `200`.
- `response.body` is the JSON body, already turned back into a JavaScript object. That's why the check uses `deep.equal` (compare contents), not `equal` (compare identity). You learnt the difference in lesson 1.

## Reading a failure

Here's a deliberately wrong test: asking for `/drinks`, which doesn't exist, and expecting `200`:

```ts
it('returns 404 for a drink', async () => {
  const response = await request(app.server).get('/drinks');

  expect(response.status).to.equal(200);
});
```

Mocha says:

```
  GET /menu
    ✔ returns the pizzas (38ms)
    1) returns 404 for a drink


  1 passing (314ms)
  1 failing

  1) GET /menu
       returns 404 for a drink:

      AssertionError: expected 404 to equal 200
      + expected - actual

      -404
      +200
```

In plain English: "the server answered `404`, but you said it should be `200`." The test's name already said 404, so the *test* is wrong, not the app. Changing `200` to `404` makes it pass.

**Testing the unhappy path matters.** "What happens when someone asks for something that doesn't exist?" is a question real clients will ask your server.

## Two things you'll notice when you run it

**1. Log lines in the test output.** The app was built with `logger: true`, so every request prints a JSON line in the middle of your test results. It's noisy but harmless. You'll make logging configurable in a later lesson.

**2. The very first run might time out.** On Windows, the first run after installing new packages can be slow while Node loads them (and antivirus scans them). Mocha's default limit is 2 seconds per test, and you might see:

```
Error: Timeout of 2000ms exceeded.
```

Run it again. If it passes on the second run, it was that one-off cold start. If it keeps timing out, something is really stuck, and that's worth investigating.

## Your task: test `GET /health` in Relay

1. Install Supertest and its types as dev dependencies:
   ```
   npm install --save-dev supertest @types/supertest
   ```
2. Create `test/health.test.ts`, with a `describe('GET /health')` and the two hooks.
3. Write a test that checks `GET /health` returns status `200` and the body `{ status: 'ok' }`.
4. Write a second test for the unhappy path: a path that doesn't exist returns `404`.
5. Run `npm test`. Both tests should pass, plus your 5 `isFinal` tests.
6. Break one on purpose (change an expected value), read the failure, then put it back. Red, then green.
7. Run `npm run typecheck`, `npm run lint` and `npm run format:check` before you commit.

## Check the official docs yourself

- Supertest README: https://github.com/forwardemail/supertest
- Mocha, "Hooks": https://mochajs.org/#hooks
- Fastify, "Testing": https://fastify.dev/docs/latest/Guides/Testing/
- TypeScript, `ReturnType`: https://www.typescriptlang.org/docs/handbook/utility-types.html#returntypetype
