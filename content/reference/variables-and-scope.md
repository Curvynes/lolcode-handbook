---
title: Variables & Scope
kind: statement
module: lolcode::reference
slug: reference/variables-and-scope
summary: I HAS A declarations, ITZ initialization, R assignment, the implicit IT variable, and function-local scoping.
keywords: [I HAS A, ITZ, ITZ A, R, IT]
order: 3
---

Variables in LOLCODE 1.2 must be declared explicitly before assignment. Every scope also maintains an implicit variable named `IT` that stores the result of standalone expressions.

```lolcode-syntax
I HAS A <var> [ITZ <expr> | ITZ A <type>]
<var> R <expr>
IT
```

## I HAS A and ITZ

```lolcode-syntax
I HAS A <identifier>
I HAS A <identifier> ITZ <expr>
I HAS A <identifier> ITZ A <type>
```

`I HAS A` declares a variable in the current scope:

- **Untyped (`I HAS A <var>`)**: Initializes `<var>` to `NOOB`. Remember that `NOOB` cannot be implicitly cast to `NUMBR`, `NUMBAR`, or `YARN` before receiving a value.
- **Value-initialized (`I HAS A <var> ITZ <expr>`)**: Evaluates `<expr>` and assigns its value and type to `<var>`.
- **Type-initialized (`I HAS A <var> ITZ A <type>`)**: Initializes `<var>` to the default zero/empty value of `<type>` (`FAIL` for `TROOF`, `0` for `NUMBR`, `0.0` for `NUMBAR`, `""` for `YARN`).

```lolcode
HAI 1.2
    I HAS A UNSET                     BTW NOOB
    I HAS A GREETING ITZ "OH HAI"     BTW YARN
    I HAS A COUNTER ITZ A NUMBR       BTW 0
    VISIBLE GREETING " #" COUNTER
KTHXBYE
```

```output
OH HAI #0
```

### ITZ A

`ITZ A <type>` is shorthand for declaring a variable with a concrete primitive type's default value (`I HAS A BUF ITZ A YARN` creates `""`, equivalent to `I HAS A BUF ITZ ""`). It is idiomatic before reading input with `GIMMEH` or accumulating values in a loop.

## R Assignment

```lolcode-syntax
<identifier> R <expr>
```

`R` (pronounced "are") reassigns an **already-declared** variable to the result of `<expr>`. Because variables are dynamically typed, `R` can change a variable's type freely.

```lolcode
HAI 1.2
    I HAS A ITEM ITZ 42
    VISIBLE ITEM
    ITEM R "FORTY-TWO"
    VISIBLE ITEM
KTHXBYE
```

```output
42
FORTY-TWO
```

> **Pitfall:** Using `<var> R <expr>` without a prior `I HAS A <var>` in the active scope is a runtime error (`Variable not declared`).

## The Implicit IT Variable

```lolcode-syntax
IT
```

Every scope (the main program block and each function invocation) has a built-in local variable named `IT`, initially `NOOB`. Whenever a **standalone expression** is evaluated as a statement on its own line (or separated by `,`), its result is stored in `IT`. Conditional statements (`O RLY?`) and switch statements (`WTF?`) then inspect `IT`.

```lolcode
HAI 1.2
    I HAS A A ITZ 7
    I HAS A B ITZ 5
    SUM OF A AN B          BTW standalone expression -> IT becomes 12
    VISIBLE IT
    BOTH SAEM IT AN 12     BTW standalone expression -> IT becomes WIN
    O RLY?
        YA RLY, VISIBLE "IT IS 12"
    OIC
KTHXBYE
```

```output
12
IT IS 12
```

### What Mutates `IT` vs What Does Not

| Construct | Mutates `IT`? | Details |
| :--- | :--- | :--- |
| Bare expression (`SUM OF 1 AN 2`, `X`, `"hi"`, `I IZ fn MKAY`) | **Yes** | Result is assigned to `IT` in the current scope |
| `I HAS A <var> [ITZ <expr>]` | **No** | Declaration/initialization writes to `<var>`, leaving `IT` unchanged |
| `<var> R <expr>` | **No** | Reassignment writes to `<var>`, leaving `IT` unchanged |
| `<var> IS NOW A <type>` | **No** | In-place cast updates `<var>` only |
| `VISIBLE ...` / `GIMMEH <var>` | **No** | I/O statements do not overwrite `IT` |
| `O RLY?` / `WTF?` | **No** (reads `IT`) | Branch headers consume `IT`; note `MEBBE <expr>` evaluates `<expr>` for its branch test without intending to persist `IT` |

> **Pitfall:** Because `I HAS A X ITZ 10` and `X R 10` do **not** update `IT`, writing `X R 10` immediately followed by `O RLY?` tests whatever stale value `IT` held earlier—not `10`. Evaluate `X` or a comparison like `BOTH SAEM X AN 10` as a standalone statement right before `O RLY?` or `WTF?`.

## Variable Naming Rules

- Must begin with an ASCII letter: `[A-Za-z]`.
- Subsequent characters may be letters, digits, or underscores: `[A-Za-z0-9_]*`.
- Names are **case-sensitive** (`count`, `Count`, and `COUNT` are distinct).
- Reserved keywords (`HAI`, `IT`, `R`, `A`, `AN`, `WIN`, `FAIL`, `NOOB`, `UPPIN`, etc.) cannot be used as variable names.

## Scope Rules in LOLCODE 1.2

LOLCODE 1.2 uses **strictly separated block/function scopes**, which differs sharply from C, Python, or JavaScript:

1. **Main program scope**: Variables declared in the top-level `HAI ... KTHXBYE` block live in the main scope.
2. **Conditional blocks (`O RLY?`, `WTF?`)**: Conditionals execute in the **same scope** as their enclosing main block or function. A variable declared with `I HAS A` inside a `YA RLY` branch remains visible after `OIC` (assuming that branch ran).
3. **Function scope (`HOW IZ I`)**: Functions have **strictly local scope** and **cannot access global/main-block variables or enclosing outer variables**. A function can read and mutate only its `YR` parameters, variables declared inside its own body with `I HAS A`, and its own isolated `IT`.
4. **Loop counter scope (`IM IN YR`)**: In LOLCODE 1.2 and `lci`, the loop variable named after `UPPIN YR <var>` or `NERFIN YR <var>` is created as a temporary variable local to the loop header. Even if an outer variable shares the same name, the outer variable is shadowed for the duration of the loop and remains unchanged afterward.

```lolcode
HAI 1.2
    I HAS A X ITZ 100

    HOW IZ I TRY_LOCAL
        I HAS A X ITZ 5    BTW shadows nothing from main; strictly local
        FOUND YR X
    IF U SAY SO

    VISIBLE I IZ TRY_LOCAL MKAY
    VISIBLE X

    IM IN YR LOOP UPPIN YR X TIL BOTH SAEM X AN 2
        VISIBLE "LOOP X=" X
    IM OUTTA YR LOOP
    VISIBLE "AFTER LOOP X=" X
KTHXBYE
```

```output
5
100
LOOP X=0
LOOP X=1
AFTER LOOP X=100
```

> **lci Behavior:** If a `HOW IZ I` function tries to reference a variable declared in the main block without passing it via `YR <arg>`, `lci` raises an undefined-variable error. Always pass needed state explicitly as function arguments.

## Related Reference Pages

- [Types & Type Casting](./types-and-casting.html) — `NOOB` defaults and `MAEK` / `IS NOW A`
- [Conditionals & Switch Flow](./control-flow.html) — how `O RLY?` and `WTF?` consume `IT`
- [Loops & Iteration](./loops.html) — loop-header variable scoping
- [Functions & Returning Values](./functions.html) — strict local scope and `IT` isolation
