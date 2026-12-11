# M0 lesson: reading config from the environment, checked with Zod

This lesson assumes you've never done this before. Every new word is explained the first time it appears.

The examples are the toy pizza shop, not Relay. All output below is real, from Zod 4.6 on Node 24.

## The problem

Your server listens on port `3000`, written straight into `server.ts`. Soon it will need the database URL too, which contains a password. Writing that into the code would be a disaster: the password would end up on GitHub, and it'd be the same on every machine.

**Config** (short for configuration) means the settings that change between machines or environments but aren't part of the program's logic: ports, URLs, passwords, feature switches.

## Environment variables

An **environment variable** is a named text value that the operating system hands to a program when it starts. In Node.js you read them through `process.env`:

```ts
console.log(process.env.HOME); // whatever HOME is set to, or undefined
```

Two things to know about `process.env`:

1. **Every value is a string**, or `undefined` if it isn't set. Even `PORT=3000` arrives as the text `'3000'`, not the number `3000`.
2. **Nothing checks it.** A typo in the name, a missing value or `PORT=abc` all go through silently, until something breaks much later in a confusing way.

## Getting `.env` into `process.env`

Your `.env` file is just a text file. Something has to read it and put its values into `process.env`. Node 24 can do that itself, with no extra package:

```
node --env-file=.env src/server.ts
```

`--env-file=.env` means: "before running the program, read `.env` and add each `NAME=value` line to `process.env`". If the file is missing, Node stops with an error, which is what you want for `npm start`.

(Older projects install a package called `dotenv` for this. Node now has it built in.)

## Zod: checking data at the edges

**Zod** is a library for describing what data *should* look like, then checking real data against that description.

- The description is called a **schema**.
- Checking data against it is called **parsing** (or **validating**).

You'll use Zod far beyond config: later it checks every request body that arrives at Relay. The rule is the same both times. **Data from outside your program (environment, HTTP requests, files) is untrusted until it's been checked.** The places where outside data enters are called the **edges** of your program.

### Why not just TypeScript?

TypeScript checks your code *before* it runs. It can't know what's in `.env` on a machine it's never seen. Zod checks *while* the program runs, at the moment the data arrives. They work together: Zod checks the data, then tells TypeScript the type of the result.

## The pizza shop config

`src/config.ts`:

```ts
import { z } from 'zod';

const configSchema = z.object({
  SHOP_NAME: z.string().min(1),
  PORT: z.coerce.number().int().positive(),
  SUPPLIER_URL: z.url(),
});

export type Config = z.infer<typeof configSchema>;

export function loadConfig(env: NodeJS.ProcessEnv): Config {
  return configSchema.parse(env);
}
```

Line by line:

- `import { z } from 'zod'`: everything in Zod is reached through `z`.
- `z.object({ ... })`: "an object with these keys". Keys not listed (and `process.env` has dozens) are **dropped** from the result.
- `z.string().min(1)`: "a string at least 1 character long", so an empty `SHOP_NAME=` is rejected.
- `z.coerce.number()`: **coerce** means "convert first". It turns the text `'3000'` into the number `3000`, then checks it's a number. Then `.int()` means a whole number, and `.positive()` means above zero.
- `z.url()`: "a string that's a valid URL". It accepts `https://...` and `postgres://...` alike.
- `z.infer<typeof configSchema>`: asks Zod "what TypeScript type does this schema produce?" The answer is `{ SHOP_NAME: string; PORT: number; SUPPLIER_URL: string }`. You describe the shape once, and get both the runtime check and the type.
- `NodeJS.ProcessEnv`: the TypeScript type of `process.env`, from `@types/node`.
- `.parse(env)`: checks `env`. If it fits, it returns the cleaned-up object. If it doesn't, it **throws** an error.

### Why `loadConfig(env)` takes `env` as a parameter

It could read `process.env` directly. But then tests would have to change the real environment to try different values. Taking `env` as a parameter means a test can just pass a plain object:

```ts
loadConfig({ SHOP_NAME: 'Mario', PORT: '3000', SUPPLIER_URL: 'https://flour.example.com' });
```

And `server.ts` passes the real thing: `loadConfig(process.env)`. Same trick as `buildApp()`: keep the logic apart from the outside world so it's easy to test.

## What it returns

Given good values (notice `PORT` goes in as text and comes out as a number, and the extra `HOME` key is gone):

```ts
loadConfig({ SHOP_NAME: 'Mario', PORT: '3000', SUPPLIER_URL: 'postgres://u:p@localhost:5432/db', HOME: '/x' });
```

```
{
  SHOP_NAME: 'Mario',
  PORT: 3000,
  SUPPLIER_URL: 'postgres://u:p@localhost:5432/db'
}
```

## What it throws

Given bad values, `loadConfig({ SHOP_NAME: '', PORT: 'three thousand' })` throws a `ZodError` listing **every** problem at once, not just the first:

```
ZodError: [
  {
    "origin": "string",
    "code": "too_small",
    "minimum": 1,
    "inclusive": true,
    "path": [
      "SHOP_NAME"
    ],
    "message": "Too small: expected string to have >=1 characters"
  },
  {
    "expected": "number",
    "code": "invalid_type",
    "received": "NaN",
    "path": [
      "PORT"
    ],
    "message": "Invalid input: expected number, received NaN"
  },
  {
    "expected": "string",
    "code": "invalid_type",
    "path": [
      "SUPPLIER_URL"
    ],
    "message": "Invalid input: expected string, received undefined"
  }
]
```

How to read each block: `path` says **which setting**, `message` says **what's wrong** with it.

- `SHOP_NAME`: it's empty.
- `PORT`: `'three thousand'` couldn't become a number. **NaN** means "Not a Number", JavaScript's result when a conversion to a number fails.
- `SUPPLIER_URL`: missing completely (`received undefined`).

## Fail fast

If the config is wrong, the server should refuse to start, **immediately, with a clear message**. That's called **failing fast**. The alternative is starting anyway and crashing an hour later on the first database query, with an error that says nothing about `.env`. `loadConfig` runs as the very first thing in `server.ts`, so a bad `.env` stops everything before anything else happens.

## Your task: config for Relay

1. Install Zod as a **normal dependency** (it runs in production): `npm install zod`
2. Create `src/config.ts` with a schema for `PORT` (a positive whole number) and `DATABASE_URL` (a URL), a `Config` type, and a `loadConfig(env)` function.
3. In `src/server.ts`, load the config first, then listen on `config.PORT` instead of `3000`.
4. Change the `start` script to `node --env-file=.env src/server.ts`.
5. Run `npm start`, and check that `/health` still works.
6. Break it on purpose: in `.env`, change `PORT=3000` to `PORT=abc`, then run `npm start`. Read the error, then fix `.env` again.
7. Write `test/config.test.ts`:
   - one test that passes good values and checks the result (including that `PORT` came back as a **number**),
   - one test that leaves out `DATABASE_URL` and checks that `loadConfig` **throws**,
   - one test that passes a `PORT` that isn't a number and checks that it throws.

   To check that something throws, wrap the call in a function and use `.to.throw()`:
   ```ts
   expect(() => loadConfig({ PORT: '3000' })).to.throw();
   ```
   The `() =>` matters. Without it, the error would be thrown *before* `expect` could catch it, and the test would crash instead of passing.
8. Run `npm test`, `npm run typecheck`, `npm run lint` and `npm run format:check`.

`TEST_DATABASE_URL` isn't part of this config. The app itself never uses it; only the database tests will, in the next lesson.

## Check the official docs yourself

- Node.js, `--env-file`: https://nodejs.org/api/cli.html#--env-filefile
- Zod, "Basic usage": https://zod.dev/basics
- Zod, coercion: https://zod.dev/api#coercion
- The Twelve-Factor App, "Config" (why config lives in the environment): https://12factor.net/config
