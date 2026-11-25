# M0 lesson: `npm init` and `package.json`

The example here is a toy called `pizza-timer`, not Relay. You'll apply the ideas to Relay yourself.

## The idea in plain English

A folder of `.js` files is just a folder. Nothing says what the project is called, how to run it or what it depends on.

`package.json` is the project's ID card and instruction sheet. Node, npm, CI and other developers all read it. A reviewer who clones your repo looks there first.

`npm init` does one small thing: it asks you some questions and writes `package.json`. It doesn't install anything or create any code. You could write the file by hand and get the same result.

- `npm init` asks the questions one at a time.
- `npm init -y` accepts every default without asking.

## What it produces

This is the real output of `npm init -y` on npm 11.19.1:

```json
{
  "name": "pizza-timer",
  "version": "1.0.0",
  "description": "",
  "main": "index.js",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "type": "commonjs"
}
```

| Field | What it means |
| --- | --- |
| `name` | The package name. Lowercase, no spaces. It only has to be unique if you publish to npm. |
| `version` | Three numbers: `MAJOR.MINOR.PATCH`. Roughly: breaking change, new feature, bug fix. |
| `description` | One line saying what this is. |
| `main` | The file others get when they import this as a package. It doesn't decide what `node` runs. |
| `scripts` | Named commands you run through npm. |
| `keywords` | Search terms for the npm website. |
| `author` | You. |
| `license` | What others may legally do with the code. |
| `type` | How Node reads your `.js` files. See below. |

Three fields `npm init` doesn't add, but which you'll meet soon:

| Field | What it means |
| --- | --- |
| `private` | `true` makes npm refuse to publish the package, so it can't go out by accident. |
| `engines` | Which Node versions the project supports, e.g. `{ "node": ">=24" }`. |
| `dependencies` / `devDependencies` | Packages needed to run the app, and packages needed only while developing it (tests, linters). |

## `type`: the field that will bite you

JavaScript has two module systems:

```js
// CommonJS (older)
const fs = require('node:fs');

// ES modules, or ESM (the modern standard, and what Relay uses)
import fs from 'node:fs';
```

`type` tells Node which one your `.js` files use. Try this `index.js`:

```js
import { setTimeout as wait } from 'node:timers/promises';

console.log('Pizza in the oven...');
await wait(2000);
console.log('Pizza is ready!');
```

With `"type": "commonjs"`, I ran it and got:

```
SyntaxError: Cannot use import statement outside a module
```

**How to read that error:** Node is saying "you wrote `import`, but I was told this file is not a module". The code isn't wrong. The setting is. The default that `npm init` writes is the opposite of what you want, so you have to change it.

With `"type": "module"` it runs and prints both lines, two seconds apart.

## `scripts`: named commands

```json
"scripts": {
  "start": "node index.js"
}
```

```
npm run start
```

npm looks up `start` in `scripts` and runs the command beside it. Why not just type `node index.js`?

- Every project gets the same vocabulary. `npm test` works whether the real command is short or very long.
- Nobody has to memorise your exact flags, and CI runs the same command you do.

`start` and `test` have shortcuts (`npm start`, `npm test`). Any other name needs `run`:

```
> npm run bake
npm error Missing script: "bake"
```

That error means there's no `bake` key in `scripts`. Running `npm run` alone lists what's available.

Look again at the default `test` script. It prints an error and exits on purpose, because you have no tests yet. `exit 1` means "failed": an exit code of 0 is success, anything else is failure. This is how CI will know your tests failed.

## Why this matters in Relay

- `type` decides whether every `import` you write works.
- `scripts` becomes the project's control panel: `npm test`, `npm run lint`, and later the migrations and the worker. CI runs these same names, so what passes for you is what gets checked.
- `engines` tells a reviewer which Node version to use, which matters because their machine may run a different one from yours.

## Check the official docs yourself

- `npm init`: https://docs.npmjs.com/cli/commands/npm-init
- Every `package.json` field: https://docs.npmjs.com/cli/configuring-npm/package-json
- How Node picks a module system: https://nodejs.org/api/packages.html#determining-module-system
