# M0 lesson: TypeScript basics

This lesson assumes you've never written TypeScript. Every new word is explained the first time it appears.

The examples are a toy pizza shop, not Relay. Every error message below is real output from TypeScript 7 on this project's settings. The file name and position are left off each one, to keep them short.

## 1. Giving a variable a type

```ts
let size: string = 'large';
let slices = 8;

slices = 'eight';
```

- `: string` after a variable's name is a **type annotation**: you telling TypeScript what the variable may hold.
- `slices` has no annotation, but TypeScript sees you gave it `8`, so it decides `slices` is a `number`. This is called **type inference**: TypeScript works the type out for you.

The last line fails:

```
error TS2322: Type 'string' is not assignable to type 'number'.
```

**"Not assignable to"** is the phrase you'll see most. It means "you tried to put this kind of value where that kind is required".

**When to annotate:** let inference handle simple variables. Always write types on function inputs and outputs (section 5).

### The basic types

| Type | Values | Example |
| --- | --- | --- |
| `string` | Text | `'large'` |
| `number` | Any number, whole or decimal | `8`, `9.5` |
| `boolean` | `true` or `false` | `true` |
| `string[]` | An **array** (list) of strings | `['cheese', 'basil']` |

## 2. Describing an object: `type`

```ts
type Pizza = {
  name: string;
  price: number;
  vegetarian: boolean;
  notes?: string;
};
```

This doesn't create a pizza. It creates a **type**: a description of what every pizza object must look like. By convention, type names start with a capital letter.

- The `?` in `notes?` makes that property **optional**: a pizza may have notes or not.
- The other three are **required**.

```ts
const margherita: Pizza = { name: 'Margherita', price: 9, vegetarian: true };
const broken: Pizza = { name: 'Pepperoni', price: '11', vegetarian: false };
const missing: Pizza = { name: 'Hawaiian', price: 12 };
```

`margherita` is fine. The other two fail:

```
error TS2322: Type 'string' is not assignable to type 'number'.
error TS2741: Property 'vegetarian' is missing in type '{ name: string; price: number; }' but required in type 'Pizza'.
```

- **`broken`:** `'11'` in quotes is a string, but `price` must be a number.
- **`missing`:** read the second message slowly. "The object you wrote has only `name` and `price`, but `Pizza` requires `vegetarian` as well."

### `type` or `interface`?

You'll also see this, which does the same job:

```ts
interface Pizza {
  name: string;
  price: number;
}
```

For describing objects, the two are nearly identical. The difference that matters: only `type` can describe a **union** (next section). **In Relay we use `type` everywhere,** so you only have one rule to remember. You still need to recognise `interface`, because you'll see it at work.

## 3. Union types: "one of these"

```ts
type OrderStatus = 'received' | 'baking' | 'delivered' | 'cancelled';

let status: OrderStatus = 'baking';
status = 'bakeing';
```

- `|` means "or". An `OrderStatus` is exactly one of those four strings, and nothing else.
- A type made from several options joined by `|` is a **union type**.

The misspelling fails, and TypeScript even suggests the fix:

```
error TS2820: Type '"bakeing"' is not assignable to type 'OrderStatus'. Did you mean '"baking"'?
```

With a plain `string`, that typo would have been accepted, and you'd find it in production. **This is one of the most useful things TypeScript does.**

## 4. Lists of objects

```ts
const menu: Pizza[] = [margherita];
```

`Pizza[]` means "an array of `Pizza` objects". Every item must match the `Pizza` type.

## 5. Typing functions

```ts
function totalPrice(pizza: Pizza, quantity: number): number {
  return pizza.price * quantity;
}
```

- Each **parameter** (input) gets a type: `pizza: Pizza`, `quantity: number`.
- The type after the closing `)` is the **return type**: what the function gives back.

If a function gives nothing back, its return type is `void`:

```ts
function shout(message: string): void {
  console.log(message.toUpperCase());
}
```

## 6. `null` and `undefined`: "maybe nothing"

JavaScript has two ways to say "no value":
- **`undefined`** usually means "never set" or "not found".
- **`null`** usually means "deliberately empty".

Our `tsconfig.json` has `"strict": true`, so TypeScript won't let "nothing" sneak into a normal type:

```ts
let note: string = null;
```

```
error TS2322: Type 'null' is not assignable to type 'string'.
```

If a value really might be missing, say so with a union: `string | null`.

### The most common real bug

```ts
function findPizza(name: string): Pizza | undefined {
  return menu.find((p) => p.name === name);
}

const found = findPizza('Margherita');
console.log(found.price);
```

`find` returns `undefined` when nothing matches, so the return type is `Pizza | undefined`.

```
error TS18048: 'found' is possibly 'undefined'.
```

In plain JavaScript, a typo in the pizza name would crash the program with `Cannot read properties of undefined`. TypeScript makes you handle that case first:

```ts
if (found !== undefined) {
  console.log(found.price);
}
```

This works. Inside the `if`, TypeScript knows `found` can't be `undefined`. Making a type more specific with a check like this is called **narrowing**.

### Reading from an array

```ts
const first = toppings[0];
console.log(first.toUpperCase());
```

```
error TS18048: 'first' is possibly 'undefined'.
```

The array might be empty. This check comes from `noUncheckedIndexedAccess` in our `tsconfig.json`. It's stricter than TypeScript's default, and it catches a real class of crashes.

## 7. `switch` on a union

```ts
function label(status: OrderStatus): string {
  switch (status) {
    case 'received':
      return 'We got your order';
    case 'baking':
      return 'In the oven';
  }
}
```

```
error TS2366: Function lacks ending return statement and return type does not include 'undefined'.
```

**In plain English:** "You promised to return a string, but for `'delivered'` and `'cancelled'` this function returns nothing." Add a `case` for every option in the union, and the error disappears.

This is very useful: if someone adds a fifth status later, TypeScript points to every `switch` that forgot to handle it.

## 8. Sharing code between files: `export` and `import`

Each `.ts` file is a **module**: its contents are private unless you **export** them.

```ts
// src/menu.ts
export type Pizza = { name: string; price: number };

export function totalPrice(pizza: Pizza, quantity: number): number {
  return pizza.price * quantity;
}
```

```ts
// src/order.ts
import type { Pizza } from './menu.ts';
import { totalPrice } from './menu.ts';
```

- **`./`** means "in the same folder as this file".
- **The import ends in `.ts`,** because Node 24 runs `.ts` files directly.
- **`import type`** is for imports that are only types. Types vanish when the program runs, so this tells Node it can drop that line. Our `verbatimModuleSyntax` setting makes it required.

## Why this matters in Relay

- Deliveries have a fixed set of statuses, so a union type stops a misspelt status from ever reaching the database.
- Database lookups can find nothing, just like `findPizza`. TypeScript will make you handle "not found" every time.
- A `switch` over every status means adding a new status later can't silently break old code.

## Check the official docs yourself

- Everyday types: https://www.typescriptlang.org/docs/handbook/2/everyday-types.html
- Narrowing: https://www.typescriptlang.org/docs/handbook/2/narrowing.html
- Object types: https://www.typescriptlang.org/docs/handbook/2/objects.html
