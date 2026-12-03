---
title: Loops & Iteration
kind: keyword
module: lolcode::reference
slug: reference/loops
summary: IM IN YR / IM OUTTA YR loop blocks, UPPIN and NERFIN updaters, TIL and WILE guards, and GTFO loop exits.
keywords: [IM IN YR, IM OUTTA YR, UPPIN, NERFIN, TIL, WILE, GTFO]
order: 7
---

LOLCODE 1.2 provides a single unified loop construct—`IM IN YR <label>` ... `IM OUTTA YR <label>`—supporting infinite loops, built-in increment/decrement counters (`UPPIN`/`NERFIN`), custom unary updater functions, and `TIL`/`WILE` termination guards.

```lolcode-syntax
IM IN YR <label> [<op> YR <var> [(TIL | WILE) <expr>]]
    <statements>
IM OUTTA YR <label>
```

## IM IN YR and IM OUTTA YR

```lolcode-syntax
IM IN YR <label>
    ...
IM OUTTA YR <label>
```

`IM IN YR <label>` opens a loop block, and `IM OUTTA YR <label>` closes it. The `<label>` on `IM OUTTA YR` **must match** the `<label>` on the opening `IM IN YR`.

In its simplest form (without an updater or condition), `IM IN YR` creates an infinite loop that exits only when `GTFO` is executed (or `FOUND YR` if inside a function):

```lolcode
HAI 1.2
    I HAS A COUNT ITZ 1
    IM IN YR FOREVER
        VISIBLE COUNT
        BOTH SAEM COUNT AN 3, O RLY?
            YA RLY, GTFO
        OIC
        COUNT R SUM OF COUNT AN 1
    IM OUTTA YR FOREVER
KTHXBYE
```

```output
1
2
3
```

## UPPIN and NERFIN

```lolcode-syntax
IM IN YR <label> UPPIN YR <var> [(TIL | WILE) <expr>]
IM IN YR <label> NERFIN YR <var> [(TIL | WILE) <expr>]
IM IN YR <label> <unary_fn> YR <var> [(TIL | WILE) <expr>]
```

An updater clause specifies an operation applied to `<var>` at the **end of each iteration** (after the loop body runs, before the next guard check):

- **`UPPIN YR <var>`**: Increments `<var>` by `1` after each iteration (`<var> + 1`).
- **`NERFIN YR <var>`**: Decrements `<var>` by `1` after each iteration (`<var> - 1`).
- **Custom unary function `<unary_fn> YR <var>`**: Calls a 1-parameter `HOW IZ I` function named `<unary_fn>` with `<var>` after each iteration and stores its return value back into `<var>`.

```lolcode
HAI 1.2
    HOW IZ I ADD_TWO YR N
        FOUND YR SUM OF N AN 2
    IF U SAY SO

    IM IN YR COUNT_UP UPPIN YR I TIL BOTH SAEM I AN 4
        VISIBLE I " " !
    IM OUTTA YR COUNT_UP
    VISIBLE ""

    IM IN YR COUNT_DOWN NERFIN YR J TIL BOTH SAEM J AN -3
        VISIBLE J " " !
    IM OUTTA YR COUNT_DOWN
    VISIBLE ""

    IM IN YR STEP_TWO ADD_TWO YR K TIL BOTH SAEM K AN 6
        VISIBLE K " " !
    IM OUTTA YR STEP_TWO
    VISIBLE ""
KTHXBYE
```

```output
0 1 2 3 
0 -1 -2 
0 2 4 
```

> **Note:** When using a custom updater `<fn> YR <var>`, remember that `<var>` begins at `0` in 1.2—so an updater like `DOUBLE` (`N * 2`) would keep `0` at `0` (`0 * 2 = 0`), whereas an updater like `SUM OF N AN 2` advances `0, 2, 4, ...`.

### Loop Variable Scoping in 1.2

> **lci Behavior:** In LOLCODE 1.2 and `lci`, `<var>` in the `IM IN YR <label> <op> YR <var>` header is created as a **temporary variable local to the loop**, initialized to `0` (`NUMBR`). Even if an outer variable has the same name, the loop counter shadows it and is discarded when `IM OUTTA YR` finishes.

> **Pitfall:** Because `NERFIN YR <var>` also initializes `<var>` to `0` in 1.2, `NERFIN` counts downward into negative numbers (`0, -1, -2, ...`). To count down from a positive number like `5` to `1`, either initialize an outer variable (`I HAS A N ITZ 5`) and decrement it manually inside an unguarded `IM IN YR` loop with `GTFO`, or subtract `I` from `5` (`DIFF OF 5 AN I`) with `UPPIN YR I`.

## TIL and WILE Guards

```lolcode-syntax
TIL <expr>
WILE <expr>
```

Guards are optional clauses attached after the updater (`UPPIN`/`NERFIN`/`<op> YR <var>`). The guard is evaluated **before each iteration** (including the first):

- **`TIL <expr>`**: Continues **until** `<expr>` becomes `WIN` (stops as soon as `MAEK <expr> A TROOF` is `WIN`).
- **`WILE <expr>`**: Continues **while** `<expr>` is `WIN` (stops as soon as `MAEK <expr> A TROOF` is `FAIL`).

```lolcode
HAI 1.2
    IM IN YR WILE_LOOP UPPIN YR K WILE DIFFRINT K AN 3
        VISIBLE "K=" K
    IM OUTTA YR WILE_LOOP
KTHXBYE
```

```output
K=0
K=1
K=2
```

> **Pitfall:** In LOLCODE 1.2 syntax, `TIL` and `WILE` clauses appear **only** together with an `<op> YR <var>` updater in the `IM IN YR` header. Writing `IM IN YR LOOP WILE <expr>` without `<op> YR <var>` is invalid in standard 1.2 grammar—use an unguarded `IM IN YR LOOP` with an `O RLY?` + `GTFO` check inside the body instead.

## Early Exit with GTFO

`GTFO` inside a loop body immediately exits the innermost enclosing `IM IN YR ... IM OUTTA YR` block (unless inside a nested `WTF?` switch, in which case `GTFO` exits the `WTF?` switch first).

```lolcode
HAI 1.2
    IM IN YR SEARCH UPPIN YR I TIL BOTH SAEM I AN 10
        BOTH SAEM I AN 4, O RLY?
            YA RLY
                VISIBLE "FOUND 4!"
                GTFO
        OIC
    IM OUTTA YR SEARCH
KTHXBYE
```

```output
FOUND 4!
```

## Related Reference Pages

- [Variables & Scope](./variables-and-scope.html) — variable lifecycle and loop-header scoping
- [Conditionals & Switch Flow](./control-flow.html) — `O RLY?` and `GTFO` interaction
- [Functions & Returning Values](./functions.html) — defining custom unary updater functions
