# M0 lesson: formatting with Prettier, linting with ESLint

This lesson assumes you've never used either tool. Every new word is explained the first time it appears.

The examples are the toy pizza shop, not Relay. All the output below is real, from Prettier 3, ESLint 10 and typescript-eslint 8 on this project's settings.

## Three tools, three jobs

| Tool | Question it answers | Example of what it catches |
| --- | --- | --- |
| **TypeScript** (`tsc`) | Do the types fit? | Passing `'ten'` where a number is needed |
| **ESLint** | Does this look like a bug or a bad habit? | A variable you never use; a promise you forgot to wait for |
| **Prettier** | Is it laid out the standard way? | Spaces, indentation, quotes, semicolons |

They overlap a little, but each catches things the others don't. Teams run all three.

## Prettier: formatting

**Formatting** is how code is laid out: spacing, line breaks, quotes, indentation. It doesn't change what the code does.

Here's some messy code:

```ts
export function slices( size:string ):number{
    if(size==='large'){return 8}
  return 6
}
```

After running Prettier:

```ts
export function slices(size: string): number {
  if (size === 'large') {
    return 8;
  }
  return 6;
}
```

Same behaviour, but now it looks like every other file. Prettier made every choice: 2-space indents, spaces around `===`, semicolons, one statement per line.

**Why let a tool decide?** Because then nobody argues about it in code reviews, every file looks the same, and you never fix spacing by hand again. Prettier deliberately has very few settings. Ours has one: `"singleQuote": true`, in `.prettierrc.json`, so strings use `'single'` quotes.

The two commands you'll use:

| Command | What it does |
| --- | --- |
| `prettier --check .` | Lists files that aren't formatted. Changes nothing. Fails if any are found, so CI can use it. |
| `prettier --write .` | Reformats every file in place. |

`.` means "this folder and everything inside it". Prettier skips files listed in `.gitignore` and `.prettierignore`.

## ESLint: linting

A **linter** reads your code without running it and warns about patterns that are often bugs. The name comes from the fluff ("lint") a clothes dryer catches.

Each warning comes from a **rule**: one specific check with a name. A **config** chooses which rules are on. Ours is in `eslint.config.js`.

Here's code that passes `tsc` with no errors at all:

```ts
async function heatOven(degrees: number): Promise<void> {
  console.log('Heating to ' + degrees);
}

export function startOrder(): void {
  const unusedTopping = 'basil';
  heatOven(220);
}
```

ESLint finds four problems:

```
src\oven.ts
  1:1   error  Async function 'heatOven' has no 'await' expression                                  @typescript-eslint/require-await
  2:15  error  Operands of '+' operations must be a number or string. Got `string` + `number`       @typescript-eslint/restrict-plus-operands
  6:9   error  'unusedTopping' is assigned a value but never used                                   @typescript-eslint/no-unused-vars
  7:3   error  Promises must be awaited, end with a call to .catch, end with a call to .then with a rejection handler or be explicitly marked as ignored with the `void` operator  @typescript-eslint/no-floating-promises

✖ 4 problems (4 errors, 0 warnings)
```

**How to read each line:** `line:column`, then `error`, then the message, then the **rule name** at the end. Search for the rule name to find its docs page, which explains why the rule exists and how to fix the problem.

What each one means:

| Rule | In plain English | Why it matters |
| --- | --- | --- |
| `require-await` | This function is marked `async` but never waits for anything | `async` with no `await` usually means you forgot something |
| `restrict-plus-operands` | You're adding text and a number with `+` | Mixing types with `+` is a classic source of bugs like `'1' + 1 = '11'`. Use a template string: `` `Heating to ${degrees}` `` |
| `no-unused-vars` | You made a variable and never used it | Dead code, or a sign you used the wrong variable somewhere |
| `no-floating-promises` | You started an `async` function but didn't wait for it to finish | **The most important one for Relay.** If `heatOven` fails, nobody finds out, and the program carries on as if it worked. |

You'll meet `async`, `await` and promises properly in a later lesson. For now, just notice that ESLint can catch mistakes that `tsc` can't.

### Fixing vs silencing

When ESLint flags something, **fix the code**. You'll sometimes see comments like `// eslint-disable-next-line`, which switch a rule off for one line. Use that only when you can explain in the comment why the rule is wrong in that one place. If you can't explain it, the rule is probably right.

## Why this matters in Relay

- Relay is full of `async` code: database calls and HTTP requests. A forgotten `await` there means a delivery recorded as done before it was really saved. `no-floating-promises` catches exactly that.
- CI will run `tsc`, ESLint, Prettier and the tests on every push. Code that fails any of them can't be merged into `main`.
- Your formatting is fixed for good, so code reviews can focus on what the code does.

## Check the official docs yourself

- Prettier, "Why Prettier?": https://prettier.io/docs/why-prettier
- ESLint, "Getting started": https://eslint.org/docs/latest/use/getting-started
- typescript-eslint rules: https://typescript-eslint.io/rules/
