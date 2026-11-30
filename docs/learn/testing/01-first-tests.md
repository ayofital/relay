# Testing lesson 1: your first tests with Mocha and Chai

This lesson assumes you've never written a test. Every new word is explained the first time it appears.

The examples test a toy pizza oven, not Relay. All the output below is real, from Mocha 12 and Chai 6 on Node 24, using this project's settings.

## What a test is

**A test is code that runs your code and checks the result.**

You already test by hand: you run the program, read the output and decide whether it looks right. An automated test does the same, except the computer does the checking, it takes milliseconds, and it never gets bored. So you can rerun every test after every change.

That's the real value. In a month, when you change something in Relay, the tests tell you within seconds whether you broke something you'd forgotten about.

## The code we'll test

```ts
// src/oven.ts
export function isBurnt(minutes: number): boolean {
  return minutes > 15;
}
```

## A test file

```ts
// test/oven.test.ts
import { expect } from 'chai';
import { isBurnt } from '../src/oven.ts';

describe('isBurnt', () => {
  it('is not burnt at 10 minutes', () => {
    expect(isBurnt(10)).to.equal(false);
  });

  it('is burnt at 20 minutes', () => {
    expect(isBurnt(20)).to.equal(true);
  });
});
```

Line by line:

| Code | What it is |
| --- | --- |
| `test/oven.test.ts` | Tests live in a `test` folder, with names ending in `.test.ts`. That naming is how Mocha finds them. |
| `import { expect } from 'chai'` | **Chai** is the checking library. `expect` is the function you check things with. |
| `'../src/oven.ts'` | `..` means "go up one folder", out of `test` and into `src`. |
| `describe('isBurnt', ...)` | Groups related tests under a heading. Usually one `describe` per function. |
| `it('is burnt at 20 minutes', ...)` | **One test.** Read it as a sentence: "it is burnt at 20 minutes". |
| `expect(isBurnt(20)).to.equal(true)` | The check, called an **assertion**: "I expect `isBurnt(20)` to equal `true`". If it doesn't, the test fails. |

`describe` and `it` come from **Mocha**, the test runner. A **test runner** finds your test files, runs every `it`, and reports which passed and which failed.

**Mocha runs the tests; Chai checks the results.** They're two separate packages that are usually used together.

### `() => { ... }`

This is an **arrow function**: a short way to write a function with no name. `describe` and `it` take a function as their second argument, and Mocha calls it when it's time to run that test.

## Running the tests

```
npx mocha
```

Mocha reads a settings file called `.mocharc.json` to learn where the tests are:

```json
{
  "spec": ["test/**/*.test.ts"]
}
```

`spec` is Mocha's word for test files. `**` means "any folders, any depth", and `*` means "any name". Together, they mean "every file ending in `.test.ts`, anywhere inside `test`".

When everything passes:

```
  isBurnt
    ✔ is not burnt at 10 minutes
    ✔ is burnt at 20 minutes


  2 passing (5ms)
```

## Reading a failure

Suppose the second test had a mistake: `expect(isBurnt(20)).to.equal(false)`. This is the real output:

```
  isBurnt
    ✔ is not burnt at 10 minutes
    1) is burnt at 20 minutes


  1 passing (12ms)
  1 failing

  1) isBurnt
       is burnt at 20 minutes:

      AssertionError: expected true to equal false
      + expected - actual

      -true
      +false

      at Context.<anonymous> (file:///.../test/oven.test.ts:10:28)
      at callFn (file:///.../node_modules/mocha/lib/runnable.js:360:23)
      ...
```

**How to read it, top to bottom:**

| Part | Meaning |
| --- | --- |
| `1) is burnt at 20 minutes` | This test failed. The `1)` links it to the details below. |
| `AssertionError` | An assertion was false: a check failed. Your code didn't crash. |
| `expected true to equal false` | The function gave back `true`; the test wanted `false`. |
| `-true` / `+false` | The same thing as a diff: `-` is what you got (**actual**), `+` is what you wanted (**expected**). |
| `at Context.<anonymous> (...oven.test.ts:10:28)` | **The first line of the stack trace that points at your file.** Line 10, character 28. Look there first. |
| The lines mentioning `node_modules/mocha` | Mocha's own internals. Skip these. |

A **stack trace** is the list of function calls that led to the error, newest first. Look for the first line that points at **your** files, not at `node_modules`.

**When a test fails, the bug can be in the code or in the test.** Here, `isBurnt(20)` really should be `true`, so the test is wrong. Always ask which one is wrong before changing anything.

## `equal` vs `deep.equal`

```ts
expect({ size: 'large' }).to.equal({ size: 'large' });
```

```
AssertionError: expected { size: 'large' } to equal { size: 'large' }
```

That looks absurd: they're identical! But `equal` uses `===`, and for objects `===` asks "**is this the very same object** in memory?", not "do they contain the same things?". These are two separate objects that happen to look alike.

```ts
expect({ size: 'large' }).to.deep.equal({ size: 'large' });
```

This passes. `deep.equal` compares what's **inside**.

**The rule:** use `equal` for strings, numbers and booleans. Use `deep.equal` for objects and arrays.

## Arrange, Act, Assert

Most tests have three steps:

```ts
it('is burnt after a long time', () => {
  const minutes = 45;                 // Arrange: set up the inputs
  const result = isBurnt(minutes);    // Act: run the code under test
  expect(result).to.equal(true);      // Assert: check the result
});
```

For a one-line test, all three fit on one line. For bigger tests, keeping them in that order makes a test easy to read.

## Red, green, refactor

A test you've never seen fail might not be testing anything. For example, if you forgot to write the `expect`, the test would pass whatever the code does.

So, every time you write a new test:
1. **Red:** see it fail. Break the code or the expectation on purpose, like you did with `'failled'`.
2. **Green:** make it pass.
3. **Refactor:** tidy the code, and rerun the tests to check that it still passes.

## What makes a good test name

The `it` text should say what the behaviour is, so the output reads like a list of facts about your code:

- Weak: `it('works')`, `it('test 1')`
- Good: `it('is not burnt at 10 minutes')`

**Test the edges, not just the middle.** `isBurnt` changes its answer at 15. What should `isBurnt(15)` return? An **edge case** like that is where bugs hide.

## Why this matters in Relay

- Every function you write gets tests, and `main` must always pass `npm test`.
- In M6, tests will kill workers mid-delivery and prove that Relay loses nothing. They're built from the same `describe`, `it` and `expect`.
- These are the same tools you see at work, so you'll be able to read your team's tests.

## Check the official docs yourself

- Mocha: https://mochajs.org/
- Chai's `expect` style: https://www.chaijs.com/api/bdd/
