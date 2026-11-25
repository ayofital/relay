# M0 lesson: TypeScript first steps, and installing a package

This lesson assumes you've never used TypeScript or installed an npm package. Every new word is explained the first time it appears.

The examples use the toy `pizza-timer` project again, not Relay.

## The problem TypeScript solves

Here's some JavaScript:

```js
function bakeFor(minutes) {
  return 'Pizza ready in ' + minutes * 60 + ' seconds';
}

bakeFor('ten');
```

This runs without complaining. `'ten' * 60` gives `NaN` ("not a number"), so it prints `Pizza ready in NaN seconds`. You only find the mistake when you run the program and happen to read the output. In a server, that might be days later, when a customer hits it.

## What TypeScript is

**TypeScript is JavaScript with types added.** A **type** says what kind of value something is allowed to be: a number, a string (text), true/false, and so on.

```ts
function bakeFor(minutes: number): string {
  return 'Pizza ready in ' + minutes * 60 + ' seconds';
}

bakeFor('ten');
```

The only new parts are `: number` and `: string`:
- `minutes: number` means "`minutes` must be a number".
- `): string` after the brackets means "this function gives back a string".

Now TypeScript reports the mistake **before the program ever runs**. This is real output from TypeScript 7:

```
src/main.ts(5,9): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.
```

In your terminal, it may look slightly different and more colourful, like `src/main.ts:5:9 - error TS2345: ...`. It's the same information either way.

**How to read it:**

| Part | Meaning |
| --- | --- |
| `src/main.ts(5,9)` | File, line 5, character 9: exactly where to look |
| `error TS2345` | The error's ID number. You can search for it online. |
| `Argument of type 'string'` | You passed in a string (`'ten'`) |
| `is not assignable to parameter of type 'number'` | ...but the function said it needs a number |

**Everything you know in JavaScript still works.** TypeScript only adds checks on top.

## How TypeScript runs

There are two separate jobs, done by two separate programs:

1. **Checking:** a program called `tsc` (the TypeScript compiler) reads your `.ts` files and reports type errors.
2. **Running:** Node 24 can run a `.ts` file directly: `node src/main.ts`. It deletes the types and runs what's left as plain JavaScript.

**Node does not check your types.** We tested this: with the `bakeFor('ten')` mistake in the file, `tsc` reported the error and failed, but `node` ran the program anyway, with no complaint at all. So you must run `tsc` yourself, and later CI will run it on every push.

Remember this split: **types are checked before the program runs, then thrown away.** They don't exist while the program is running. This will matter later, when data arrives from the internet and nothing has checked it.

## Installing a package

A **package** is code someone else wrote and published on the npm website, so others can use it. TypeScript itself is a package.

```
npm install --save-dev typescript
```

| Part | Meaning |
| --- | --- |
| `npm install` | Download a package into this project |
| `--save-dev` | Record it as a **dev dependency**: needed while developing, not to run the finished app |
| `typescript` | The package's name |

You'll often see `-D` used as a short form of `--save-dev`.

**What changes after you run it:**

| Change | What it is | Commit it? |
| --- | --- | --- |
| `package.json` gets a `devDependencies` section | The list of packages and which versions are allowed, e.g. `"typescript": "^5.9.3"` (your number may be newer) | Yes |
| A new `package-lock.json` file | The exact version of every package that was installed, including packages *those* packages need | Yes |
| A new `node_modules/` folder | The downloaded code itself | No. It's in `.gitignore`. |

**What `^` means:** `^5.9.3` allows any newer `5.x.x` version, but not `6.0.0`. Version 6 could contain breaking changes (remember `MAJOR.MINOR.PATCH`).

**Why commit `package-lock.json`?** `package.json` says "any 5.x". The lock file says "exactly 5.9.3". With it, everyone who clones Relay, and the CI server, installs exactly the same versions as you, so "it works on my machine" means something.

**Why not commit `node_modules/`?** It can be hundreds of megabytes, and anyone can rebuild it from the lock file by running `npm install`.

## `dependencies` vs `devDependencies`

| Kind | Example in Relay | Why |
| --- | --- | --- |
| `dependencies` | The web framework, the database driver | The running server needs them |
| `devDependencies` | TypeScript, the test tools, the linter | Only needed while you write and check code |

## Why this matters in Relay

- Relay is written entirely in TypeScript. Every function you write will have typed inputs and outputs.
- Many bugs show up as red underlines in VS Code while you type, before you even run anything.
- Your PC has limited disk space, so we add packages one at a time and only when needed.

## Check the official docs yourself

- TypeScript for JavaScript programmers: https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html
- `npm install`: https://docs.npmjs.com/cli/commands/npm-install
- `package-lock.json`: https://docs.npmjs.com/cli/configuring-npm/package-lock-json
