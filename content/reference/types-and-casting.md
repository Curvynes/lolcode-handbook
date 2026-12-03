---
title: Types & Type Casting
kind: type
module: lolcode::reference
slug: reference/types-and-casting
summary: NOOB, TROOF, NUMBR, NUMBAR, and YARN primitives, truthiness rules, MAEK, IS NOW A, and the full casting matrix.
keywords: [NOOB, TROOF, WIN, FAIL, NUMBR, NUMBAR, YARN, MAEK, IS NOW A]
order: 2
---

LOLCODE 1.2 is dynamically typed with five core primitive types: `NOOB`, `TROOF`, `NUMBR`, `NUMBAR`, and `YARN`. Variables have no fixed static type and can change type at runtime via reassignment (`R`) or in-place casting (`IS NOW A`).

```lolcode-syntax
<type> ::= NOOB | TROOF | NUMBR | NUMBAR | YARN
MAEK <expr> [A] <type>
<var> IS NOW A <type>
```

## NOOB

`NOOB` is the untyped / uninitialized type. Any variable declared with `I HAS A <var>` without an `ITZ` initializer starts as `NOOB`. There is no literal syntax to write a `NOOB` value directly in an expression, though a function returning via `GTFO` also yields `NOOB`.

- **Default value**: untyped (`NOOB`)
- **Truthiness (`TROOF`)**: `FAIL`
- **Implicit casting rule**: `NOOB` can **only** be implicitly cast to `TROOF` (yielding `FAIL`). Any attempt to implicitly cast `NOOB` to `NUMBR`, `NUMBAR`, or `YARN`—such as passing an uninitialized variable to `SUM OF` or `VISIBLE`—is a **runtime error**.
- **Explicit casting**: `MAEK <var> A NUMBR` yields `0`, `MAEK <var> A NUMBAR` yields `0.0`, and `MAEK <var> A YARN` yields `""`.

> **Pitfall:** Writing `VISIBLE X` when `X` was declared with `I HAS A X` (and never initialized) fails at runtime because `VISIBLE` implicitly casts arguments to `YARN`, and `NOOB` forbids implicit casting to `YARN`. Initialize with `ITZ` or `ITZ A <type>` first, or explicitly cast `MAEK X A YARN`.

## TROOF

`TROOF` represents boolean truth values.

- **Literals**: `WIN` (true) and `FAIL` (false)
- **Default (`ITZ A TROOF`)**: `FAIL`
- **Truthiness**: `WIN` is `WIN`; `FAIL` is `FAIL`

## NUMBR

`NUMBR` represents a signed integer.

- **Literal syntax**: Contiguous decimal digits with an optional leading hyphen `-` (e.g., `0`, `42`, `-7`). No underscores, hex prefixes (`0x`), or suffixes are allowed in 1.2 literals.
- **Default (`ITZ A NUMBR`)**: `0`
- **Truthiness**: `0` casts to `FAIL`; any non-zero integer casts to `WIN`.

## NUMBAR

`NUMBAR` represents a floating-point number.

- **Literal syntax**: Digits containing a single decimal point `.` and an optional leading hyphen `-` (e.g., `0.0`, `3.14`, `-0.5`). Both sides of `.` should contain digits; scientific notation (`1e5`) is not part of standard 1.2 literals.
- **Default (`ITZ A NUMBAR`)**: `0.0`
- **Truthiness**: `0.0` casts to `FAIL`; any non-zero float casts to `WIN`.

## YARN

`YARN` represents a double-quoted character string.

- **Literal syntax**: Characters enclosed in double quotes `"..."`. Colon `:` serves as the escape prefix (e.g., `:)` for newline, `:"` for literal quote, `:{var}` for variable interpolation). See [I/O, Strings & Escapes](./io-and-strings.html) for all 8 escape forms.
- **Default (`ITZ A YARN`)**: `""` (empty string)
- **Truthiness**: `""` casts to `FAIL`; any non-empty string (including `"0"` or `"FAIL"`) casts to `WIN`.

> **Spec 1.2 vs 1.3:** LOLCODE 1.2 reserves the type keyword `BUKKIT` for associative arrays/objects, but does not define `BUKKIT` operations in the core 1.2 spec. `BUKKIT` objects are introduced in LOLCODE 1.3 and the `lci` `future` branch; see [lci Quirks & 1.3/Future Extensions](./lci-extensions.html).

## Explicit Casting with MAEK

```lolcode-syntax
MAEK <expr> [A] <type>
```

`MAEK` evaluates `<expr>` and returns a new value converted to `<type>` **without mutating** the original variable. The particle `A` before `<type>` is optional in the 1.2 spec (`MAEK X A NUMBR` and `MAEK X NUMBR` are both valid).

```lolcode
HAI 1.2
    I HAS A RAW ITZ "42"
    I HAS A NUM ITZ MAEK RAW A NUMBR
    VISIBLE SUM OF NUM AN 8
    VISIBLE RAW  BTW RAW is still the YARN "42"
KTHXBYE
```

```output
50
42
```

## In-Place Casting with IS NOW A

```lolcode-syntax
<var> IS NOW A <type>
```

`IS NOW A` mutates `<var>` in place by casting its current value to `<type>`. It is semantically equivalent to `<var> R MAEK <var> A <type>`.

```lolcode
HAI 1.2
    I HAS A VAL ITZ 3.9
    VAL IS NOW A NUMBR
    VISIBLE VAL
KTHXBYE
```

```output
3
```

> **Pitfall:** Never combine `MAEK` and `IS NOW A` (e.g., `MAEK X IS NOW A NUMBR` is invalid syntax). Use `MAEK <expr> [A] <type>` inside expressions, or `<var> IS NOW A <type>` as a standalone statement.

## Implicit Casting

Operators and statements automatically coerce operands when a target type is expected:

| Context | Expected Type | Behavior |
| :--- | :--- | :--- |
| `O RLY?`, `MEBBE`, `NOT`, `BOTH OF`, `EITHER OF`, `WON OF`, `ALL OF`, `ANY OF`, `TIL`, `WILE` | `TROOF` | Any value (including `NOOB`) implicitly casts to `WIN` or `FAIL` |
| Arithmetic (`SUM OF`, `DIFF OF`, `PRODUKT OF`, `QUOSHUNT OF`, `MOD OF`, `BIGGR OF`, `SMALLR OF`) | `NUMBR` / `NUMBAR` | `YARN` strings containing valid numbers are parsed; `TROOF` casts to `1`/`0`; `NOOB` errors; if either operand is `NUMBAR`, the result is `NUMBAR` |
| `VISIBLE`, `SMOOSH`, `:{var}` interpolation | `YARN` | Numbers and `TROOF` cast to `YARN`; `NOOB` errors |
| `BOTH SAEM`, `DIFFRINT` | None (typed comparison) | `NUMBR` and `NUMBAR` compare numerically (`BOTH SAEM 3 AN 3.0` is `WIN`), but `YARN` is **not** auto-cast to a number (`BOTH SAEM "3" AN 3` is `FAIL`) |

## Truthiness Table

| Value | Type | Evaluates as `TROOF` |
| :--- | :--- | :--- |
| *(uninitialized)* | `NOOB` | `FAIL` |
| `FAIL` | `TROOF` | `FAIL` |
| `WIN` | `TROOF` | `WIN` |
| `0` | `NUMBR` | `FAIL` |
| `42`, `-1`, any non-zero integer | `NUMBR` | `WIN` |
| `0.0` | `NUMBAR` | `FAIL` |
| `3.14`, `-0.1`, any non-zero float | `NUMBAR` | `WIN` |
| `""` (empty string) | `YARN` | `FAIL` |
| `"0"`, `"FAIL"`, `" "` (any non-empty string) | `YARN` | `WIN` |

> **Pitfall:** Because `"0"` and `"FAIL"` are non-empty `YARN` strings, casting them to `TROOF` yields `WIN`, **not** `FAIL`. Only the empty string `""` is falsy.

## Full Type Conversion Matrix

| From \ To | `NOOB` | `TROOF` | `NUMBR` | `NUMBAR` | `YARN` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`NOOB`** | `NOOB` | `FAIL` (implicit & explicit) | `0` (explicit only; **implicit errors**) | `0.0` (explicit only; **implicit errors**) | `""` (explicit only; **implicit errors**) |
| **`TROOF`** | — | Identity (`WIN`/`FAIL`) | `WIN` → `1`, `FAIL` → `0` | `WIN` → `1.0`, `FAIL` → `0.0` | `WIN` → `"WIN"`, `FAIL` → `""` (`lci`) / `"FAIL"` (spec-dependent) |
| **`NUMBR`** | — | `0` → `FAIL`, else `WIN` | Identity | Promoted to float (e.g., `42` → `42.0`) | Decimal string (e.g., `42` → `"42"`, `-7` → `"-7"`) |
| **`NUMBAR`** | — | `0.0` → `FAIL`, else `WIN` | Truncated toward zero (e.g., `3.9` → `3`, `-3.9` → `-3`) | Identity | Truncated/formatted to 2 decimal places by default in 1.2 |
| **`YARN`** | — | `""` → `FAIL`, else `WIN` | Parses integer digits (+ optional leading `-`); non-numeric chars error | Parses float digits (+ optional `-` and single `.`); invalid syntax errors | Identity |

> **lci Behavior:** When casting `TROOF` `FAIL` to `YARN`, `lci` produces `""` (empty string) while `WIN` produces `"WIN"`. When casting `NUMBAR` to `YARN`, the 1.2 spec formats floats to two decimal places by default (for example, `3.14159` → `"3.14"`).

## Related Reference Pages

- [Variables & Scope](./variables-and-scope.html) — `I HAS A`, `ITZ A <type>`, and `R`
- [Operators & Expressions](./operators.html) — arithmetic promotion and equality comparison
- [I/O, Strings & Escapes](./io-and-strings.html) — `YARN` escapes and `VISIBLE` casting
