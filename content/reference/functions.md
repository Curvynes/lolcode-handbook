---
title: Functions & Returning Values
kind: keyword
module: lolcode::reference
slug: reference/functions
summary: HOW IZ I definitions, YR parameter passing, I IZ calls with MKAY, FOUND YR, GTFO, and implicit IT return values.
keywords: [HOW IZ I, IF U SAY SO, FOUND YR, I IZ, GTFO, MKAY]
order: 8
---

Functions in LOLCODE 1.2 are defined with `HOW IZ I ... IF U SAY SO` and invoked with `I IZ ... MKAY`. Every function executes in its own strictly isolated local scope.

```lolcode-syntax
HOW IZ I <name> [YR <arg1> [AN YR <arg2> ...]]
    <statements>
IF U SAY SO

I IZ <name> [YR <arg1> [AN YR <arg2> ...]] [MKAY]
```

## Defining Functions (HOW IZ I)

```lolcode-syntax
HOW IZ I <name> [YR <param1> [AN YR <param2> ...]]
    <statements>
IF U SAY SO
```

- **Zero parameters**: `HOW IZ I <name>`
- **One parameter**: `HOW IZ I <name> YR <param1>`
- **Multiple parameters**: `HOW IZ I <name> YR <param1> AN YR <param2> AN YR <param3>`

### IF U SAY SO

`IF U SAY SO` closes the function definition block. Functions must be defined before they are called in `lci`.

```lolcode
HAI 1.2
    HOW IZ I ADD_NUMS YR A AN YR B
        FOUND YR SUM OF A AN B
    IF U SAY SO

    VISIBLE I IZ ADD_NUMS YR 5 AN YR 10 MKAY
KTHXBYE
```

```output
15
```

## Returning Values (FOUND YR and GTFO)

There are **three** ways a function can return to its caller:

| Return Mechanism | Returned Value | Notes |
| :--- | :--- | :--- |
| `FOUND YR <expr>` | Value of `<expr>` | Immediately exits the function with `<expr>` |
| `GTFO` (outside loop/`WTF?`) | `NOOB` | Immediately exits the function returning `NOOB` |
| Reaching `IF U SAY SO` | Function's local `IT` | Returns whatever `IT` currently holds (`NOOB` if never set) |

```lolcode
HAI 1.2
    HOW IZ I SAFE_DIV YR NUM AN YR DEN
        BOTH SAEM DEN AN 0, O RLY?
            YA RLY, GTFO   BTW returns NOOB
        OIC
        FOUND YR QUOSHUNT OF NUM AN DEN
    IF U SAY SO

    HOW IZ I IMPLICIT_IT YR X
        PRODUKT OF X AN X  BTW sets local IT
    IF U SAY SO

    VISIBLE I IZ SAFE_DIV YR 20 AN YR 4 MKAY
    VISIBLE I IZ IMPLICIT_IT YR 6 MKAY
KTHXBYE
```

```output
5
36
```

> **Pitfall:** If a function exits via `GTFO`, it returns `NOOB`. Passing that result directly to `VISIBLE` or `SUM OF` without checking `O RLY?` first will trigger a runtime error (`NOOB` cannot implicitly cast to `YARN` or `NUMBR`). Test the result with `O RLY?` (since `NOOB` implicitly casts to `TROOF` `FAIL`) or check `DIFFRINT` / `MAEK` before using it.

## Calling Functions (I IZ)

```lolcode-syntax
I IZ <name> [YR <arg1> [AN YR <arg2> ...]] [MKAY]
```

`I IZ` evaluates the argument expressions in order, binds them to the function's `YR` parameters, runs the function body, and evaluates to the returned value.

- **Arguments**: Each argument is prefixed by `YR`, separated by `AN`.
- **`MKAY` termination**: Just like variadic operators (`ALL OF`, `ANY OF`, `SMOOSH`), `MKAY` closes the argument list. You may omit `MKAY` if the function call ends the line, but `MKAY` is **required** when nested inside another expression or followed by more tokens on the same line. Always writing `MKAY` is the safest habit.

### Recursion

Functions may call themselves recursively using `I IZ`:

```lolcode
HAI 1.2
    HOW IZ I FACTORIAL YR N
        BOTH SAEM N AN SMALLR OF N AN 1, O RLY?
            YA RLY, FOUND YR 1
        OIC
        FOUND YR PRODUKT OF N AN I IZ FACTORIAL YR DIFF OF N AN 1 MKAY
    IF U SAY SO

    VISIBLE I IZ FACTORIAL YR 5 MKAY
KTHXBYE
```

```output
120
```

## Strict Local Scope and IT Isolation

> **lci Behavior:** `HOW IZ I` functions in LOLCODE 1.2 have **strictly local scope**—there are no closures and no access to main-block / global variables.

1. **No outer variable access**: Inside `HOW IZ I`, attempting to read or assign a variable declared in the main `HAI ... KTHXBYE` block causes an undefined-variable runtime error. Pass all inputs explicitly via `YR` parameters.
2. **Independent `IT` register**: Each function invocation gets its own fresh `IT` initialized to `NOOB`. Standalone expressions evaluated inside the function update only the function's local `IT`, leaving the caller's `IT` intact—unless the caller invokes `I IZ ... MKAY` as a standalone statement, in which case the function's return value becomes the caller's `IT`.

```lolcode
HAI 1.2
    HOW IZ I HELPER
        "INNER_IT"     BTW modifies only HELPER's local IT
        FOUND YR 42
    IF U SAY SO

    "OUTER_IT"         BTW main IT = "OUTER_IT"
    I HAS A VAL ITZ I IZ HELPER MKAY   BTW I HAS A does not overwrite main IT
    VISIBLE "VAL=" VAL ", OUTER_IT=" IT
KTHXBYE
```

```output
VAL=42, OUTER_IT=OUTER_IT
```

## Related Reference Pages

- [Variables & Scope](./variables-and-scope.html) — `IT` mutation rules and scope boundaries
- [Operators & Expressions](./operators.html) — `MKAY` termination rules
- [Loops & Iteration](./loops.html) — using unary `HOW IZ I` functions as loop updaters
- [lci Quirks & 1.3/Future Extensions](./lci-extensions.html) — `1.3` `BUKKIT` methods (`HOW DUZ I` and `ME`)
