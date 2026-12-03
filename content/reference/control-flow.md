---
title: Conditionals & Switch Flow
kind: keyword
module: lolcode::reference
slug: reference/control-flow
summary: IT-driven branching with O RLY?, YA RLY, MEBBE, NO WAI, OIC, and switch matching via WTF?, OMG, OMGWTF, and GTFO.
keywords: [O RLY?, YA RLY, MEBBE, NO WAI, OIC, WTF?, OMG, OMGWTF, GTFO]
order: 6
---

LOLCODE 1.2 branches on the implicit variable `IT` using `O RLY?` (if / else-if / else) and `WTF?` (switch / case). Both constructs are closed by `OIC`.

```lolcode-syntax
<expr> (, | <newline>) O RLY?
    YA RLY
        <statements>
    [MEBBE <expr>
        <statements> ...]
    [NO WAI
        <statements>]
OIC

<expr> (, | <newline>) WTF?
    OMG <literal>
        <statements>
    [OMG <literal>
        <statements> ...]
    [OMGWTF
        <statements>]
OIC
```

## Conditionals (O RLY?)

`O RLY?` inspects the current truthiness (`TROOF`) of `IT`, which is typically set by the standalone expression immediately preceding `O RLY?`.

> **Pitfall:** `O RLY?` **cannot** share the same statement with the condition expression without a statement separator. You **must** put a newline or a comma `,` between the condition and `O RLY?`:
> - Valid: `BOTH SAEM X AN 5, O RLY?` or `BOTH SAEM X AN 5` followed by `O RLY?` on the next line.
> - Invalid: `BOTH SAEM X AN 5 O RLY?` (syntax error).

### O RLY?

```lolcode-syntax
O RLY?
```

Starts the conditional block and branches based on `MAEK IT A TROOF`.

### YA RLY

```lolcode-syntax
YA RLY
    <statements>
```

The mandatory "if true" branch. Executed when `IT` is truthy (`WIN`).

### MEBBE

```lolcode-syntax
MEBBE <expr>
    <statements>
```

Optional "else-if" branch (zero or more allowed). If `YA RLY` and all prior `MEBBE` branches evaluated to `FAIL`, `<expr>` is evaluated and cast to `TROOF`; if `WIN`, this branch executes and remaining branches are skipped.

### NO WAI

```lolcode-syntax
NO WAI
    <statements>
```

Optional "else" branch executed when `YA RLY` and every `MEBBE` condition evaluated to `FAIL`.

### OIC

```lolcode-syntax
OIC
```

Terminates the `O RLY?` conditional (or `WTF?` switch) block.

```lolcode
HAI 1.2
    I HAS A SCORE ITZ 85

    DIFFRINT SCORE AN SMALLR OF SCORE AN 90, O RLY?
        YA RLY
            VISIBLE "GRADE: A"
        MEBBE BOTH SAEM SCORE AN BIGGR OF SCORE AN 80
            VISIBLE "GRADE: B"
        NO WAI
            VISIBLE "GRADE: C OR LOWER"
    OIC
KTHXBYE
```

```output
GRADE: B
```

> **Note:** `YA RLY`, `MEBBE`, and `NO WAI` do **not** create a separate variable scope from their enclosing block. Variables declared with `I HAS A` inside a taken branch remain visible after `OIC`.

## Switch Cases (WTF?)

`WTF?` compares `IT` for exact equality (`BOTH SAEM`) against a sequence of `OMG` case labels.

### WTF?

```lolcode-syntax
WTF?
```

Opens a switch block matching the current value of `IT`. Just like `O RLY?`, `WTF?` must be preceded by a newline or `,` after the expression that sets `IT`.

### OMG

```lolcode-syntax
OMG <literal>
    <statements>
```

Defines a case label.

- **Literals only**: `<literal>` **must** be a literal `NUMBR`, `NUMBAR`, `YARN`, or `TROOF` (e.g., `OMG 1`, `OMG "RED"`, `OMG WIN`). Variables and operator expressions are **not** allowed as `OMG` case values.
- **Fall-through semantics**: Like C's `switch`, once an `OMG` case matches, execution **falls through** into every subsequent `OMG` (and `OMGWTF`) block until it hits `GTFO` or `OIC`. Always end non-fall-through cases with `GTFO`.

### OMGWTF

```lolcode-syntax
OMGWTF
    <statements>
```

Optional default case executed if no `OMG` literal matches `IT` (or reached via fall-through from an earlier `OMG` case lacking `GTFO`).

```lolcode
HAI 1.2
    I HAS A CODE ITZ 2
    CODE
    WTF?
        OMG 1
            VISIBLE "ONE"
            GTFO
        OMG 2
            VISIBLE "TWO (FALLTHROUGH) " !
        OMG 3
            VISIBLE "OR THREE"
            GTFO
        OMGWTF
            VISIBLE "OTHER"
    OIC
KTHXBYE
```

```output
TWO (FALLTHROUGH) OR THREE
```

## GTFO

```lolcode-syntax
GTFO
```

`GTFO` exits the innermost enclosing construct immediately:

| Enclosing Construct | Effect of `GTFO` |
| :--- | :--- |
| `WTF?` switch | Breaks out of the `WTF? ... OIC` block (prevents fall-through) |
| `IM IN YR` loop | Breaks out of the loop immediately (see [Loops & Iteration](./loops.html)) |
| `HOW IZ I` function (outside loop/switch) | Returns `NOOB` immediately from the function (see [Functions](./functions.html)) |

> **Pitfall:** Do not put `GTFO` inside an `O RLY?` block expecting it to break out of the `O RLY?` itself—`O RLY?` does not consume `GTFO`. Instead, `GTFO` inside `O RLY?` breaks out of the surrounding `WTF?` switch, `IM IN YR` loop, or `HOW IZ I` function.

## Related Reference Pages

- [Variables & Scope](./variables-and-scope.html) — how `IT` is updated before `O RLY?` / `WTF?`
- [Operators & Expressions](./operators.html) — relational comparisons for `O RLY?` and `MEBBE`
- [Loops & Iteration](./loops.html) — `GTFO` inside `IM IN YR` loops
- [Functions & Returning Values](./functions.html) — `GTFO` inside `HOW IZ I`
