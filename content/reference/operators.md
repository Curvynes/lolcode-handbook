---
title: Operators & Expressions
kind: operator
module: lolcode::reference
slug: reference/operators
summary: Prefix (Polish) notation for arithmetic, boolean, comparison, and variadic MKAY operators using AN separators.
keywords: [AN, MKAY, SUM OF, DIFF OF, PRODUKT OF, QUOSHUNT OF, MOD OF, BIGGR OF, SMALLR OF, BOTH OF, EITHER OF, WON OF, NOT, ALL OF, ANY OF, BOTH SAEM, DIFFRINT, SMOOSH]
order: 4
---

All operators in LOLCODE 1.2 use **prefix (Polish) notation**—the operator keyword precedes its operands, eliminating operator precedence ambiguity and parentheses.

```lolcode-syntax
<unary_op>    ::= NOT <x>
<binary_op>   ::= <op> <x> AN <y>
<variadic_op> ::= (ALL OF | ANY OF | SMOOSH) <x> [[AN] <y> ...] [MKAY]
```

## Prefix Notation and AN

Binary operators always follow the pattern `<OP> <left> AN <right>`. Because every operator's arity is fixed (or explicitly closed with `MKAY`), expressions nest cleanly without parentheses:

```lolcode
HAI 1.2
    BTW Equivalent to (2 + 3) * (10 - 4) = 30
    VISIBLE PRODUKT OF SUM OF 2 AN 3 AN DIFF OF 10 AN 4
KTHXBYE
```

```output
30
```

`AN` is **required** between the two operands of every binary operator (`SUM OF`, `BOTH SAEM`, `BOTH OF`, etc.). For variadic operators (`ALL OF`, `ANY OF`, `SMOOSH`), `AN` is optional between operands in 1.2, though writing `AN` explicitly makes nested expressions unambiguous.

## Variadic Operators and MKAY

`ALL OF`, `ANY OF`, and `SMOOSH` accept one or more operands and are terminated by `MKAY`:

- **At the end of a line**: `MKAY` may be omitted—the newline (or `,`) implicitly closes the variadic operator.
- **Before further tokens on the same line** (or when nested inside another expression): `MKAY` is **required** so the parser knows where the argument list ends.

```lolcode
HAI 1.2
    I HAS A RESULT ITZ ALL OF WIN AN WIN AN NOT FAIL MKAY
    VISIBLE RESULT
    BTW MKAY omitted at end of line:
    VISIBLE SMOOSH "A" AN "B" AN "C"
KTHXBYE
```

```output
WIN
ABC
```

## Arithmetic Operators

Arithmetic operators coerce operands to numeric values (`NUMBR` or `NUMBAR`). Strings containing valid numeric text are parsed automatically; `TROOF` converts to `1` (`WIN`) or `0` (`FAIL`); `NOOB` causes a runtime error.

**Type promotion rule:**
- If **both** operands are `NUMBR`, the result is `NUMBR` (and `QUOSHUNT OF` performs truncating integer division).
- If **either** operand is `NUMBAR`, the other is promoted and the result is `NUMBAR`.

| Operator | Syntax | Operation | Return Type |
| :--- | :--- | :--- | :--- |
| `SUM OF` | `SUM OF <x> AN <y>` | Addition (`x + y`) | `NUMBR` or `NUMBAR` |
| `DIFF OF` | `DIFF OF <x> AN <y>` | Subtraction (`x - y`) | `NUMBR` or `NUMBAR` |
| `PRODUKT OF` | `PRODUKT OF <x> AN <y>` | Multiplication (`x * y`) | `NUMBR` or `NUMBAR` |
| `QUOSHUNT OF` | `QUOSHUNT OF <x> AN <y>` | Division (`x / y`) | `NUMBR` (int div) or `NUMBAR` |
| `MOD OF` | `MOD OF <x> AN <y>` | Remainder (`x % y`) | `NUMBR` or `NUMBAR` |
| `BIGGR OF` | `BIGGR OF <x> AN <y>` | Maximum (`max(x, y)`) | `NUMBR` or `NUMBAR` |
| `SMALLR OF` | `SMALLR OF <x> AN <y>` | Minimum (`min(x, y)`) | `NUMBR` or `NUMBAR` |

### SUM OF

```lolcode-syntax
SUM OF <x> AN <y>
```

Adds `<x>` and `<y>`.

### DIFF OF

```lolcode-syntax
DIFF OF <x> AN <y>
```

Subtracts `<y>` from `<x>`.

### PRODUKT OF

```lolcode-syntax
PRODUKT OF <x> AN <y>
```

Multiplies `<x>` and `<y>`.

### QUOSHUNT OF

```lolcode-syntax
QUOSHUNT OF <x> AN <y>
```

Divides `<x>` by `<y>`. When both operands are `NUMBR`, `QUOSHUNT OF` performs integer division (`QUOSHUNT OF 7 AN 2` yields `3`). Make at least one operand a `NUMBAR` (`QUOSHUNT OF 7 AN 2.0`) for floating-point division (`3.5`).

### MOD OF

```lolcode-syntax
MOD OF <x> AN <y>
```

Computes the remainder of `<x>` divided by `<y>`.

### BIGGR OF

```lolcode-syntax
BIGGR OF <x> AN <y>
```

Returns the larger of `<x>` and `<y>`. Also used to compose relational `>` and `>=` checks.

### SMALLR OF

```lolcode-syntax
SMALLR OF <x> AN <y>
```

Returns the smaller of `<x>` and `<y>`. Also used to compose relational `<` and `<=` checks.

```lolcode
HAI 1.2
    VISIBLE SUM OF 7 AN 2        BTW 9 (NUMBR)
    VISIBLE QUOSHUNT OF 7 AN 2   BTW 3 (integer division)
    VISIBLE QUOSHUNT OF 7 AN 2.0 BTW 3.5 (NUMBAR promotion)
    VISIBLE MOD OF 7 AN 2        BTW 1
    VISIBLE BIGGR OF 4 AN 9      BTW 9
    VISIBLE SMALLR OF 4 AN 9     BTW 4
KTHXBYE
```

```output
9
3
3.50
1
9
4
```

> **Note:** When `VISIBLE` prints a `NUMBAR`, LOLCODE 1.2 formats floating-point values to two decimal places by default (for example, `3.50`).

## Boolean Operators

Boolean operators implicitly cast all operands to `TROOF` (`WIN` or `FAIL`) and return a `TROOF`.

| Operator | Syntax | Arity | Meaning |
| :--- | :--- | :--- | :--- |
| `BOTH OF` | `BOTH OF <x> AN <y>` | 2 | Logical AND |
| `EITHER OF` | `EITHER OF <x> AN <y>` | 2 | Logical OR |
| `WON OF` | `WON OF <x> AN <y>` | 2 | Logical XOR |
| `NOT` | `NOT <x>` | 1 | Logical NOT |
| `ALL OF` | `ALL OF <x> [AN <y> ...] [MKAY]` | 1..N | Variadic logical AND |
| `ANY OF` | `ANY OF <x> [AN <y> ...] [MKAY]` | 1..N | Variadic logical OR |

### BOTH OF

```lolcode-syntax
BOTH OF <x> AN <y>
```

Returns `WIN` if both `<x>` and `<y>` are truthy.

### EITHER OF

```lolcode-syntax
EITHER OF <x> AN <y>
```

Returns `WIN` if at least one of `<x>` or `<y>` is truthy.

### WON OF

```lolcode-syntax
WON OF <x> AN <y>
```

Returns `WIN` if exactly one of `<x>` or `<y>` is truthy (exclusive OR).

### NOT

```lolcode-syntax
NOT <x>
```

Unary negation: returns `WIN` if `<x>` is falsy, and `FAIL` if `<x>` is truthy.

### ALL OF

```lolcode-syntax
ALL OF <x> [AN <y> ...] [MKAY]
```

Evaluates to `WIN` only if every operand is truthy.

### ANY OF

```lolcode-syntax
ANY OF <x> [AN <y> ...] [MKAY]
```

Evaluates to `WIN` if any operand is truthy.

> **Pitfall:** In LOLCODE 1.2 and `lci`, `ALL OF` and `ANY OF` cannot be nested directly inside another `ALL OF` or `ANY OF` in some contexts without closing with `MKAY` or storing intermediate results in variables. Use binary `BOTH OF` / `EITHER OF` for nested boolean trees.

## Comparison and Relational Composition

LOLCODE 1.2 provides equality and inequality operators, but has **no dedicated `<`, `>`, `<=`, or `>=` keywords**.

### BOTH SAEM

```lolcode-syntax
BOTH SAEM <x> AN <y>
```

Returns `WIN` if `<x>` equals `<y>`, otherwise `FAIL`.

### DIFFRINT

```lolcode-syntax
DIFFRINT <x> AN <y>
```

Returns `WIN` if `<x>` does not equal `<y>`, otherwise `FAIL`.

> **lci Behavior:** `BOTH SAEM` and `DIFFRINT` do **not** perform string-to-number coercion. `NUMBR` and `NUMBAR` compare numerically (`BOTH SAEM 3 AN 3.0` is `WIN`), whereas comparing a `YARN` to a `NUMBR` (`BOTH SAEM "3" AN 3`) returns `FAIL`. Cast explicitly with `MAEK` if needed.

### Composing `<`, `>`, `<=`, and `>=`

Combine `BIGGR OF` / `SMALLR OF` with `BOTH SAEM` / `DIFFRINT`:

| Relational Test | LOLCODE 1.2 Expression |
| :--- | :--- |
| `x >= y` | `BOTH SAEM x AN BIGGR OF x AN y` |
| `x <= y` | `BOTH SAEM x AN SMALLR OF x AN y` |
| `x > y` | `DIFFRINT x AN SMALLR OF x AN y` (or `BOTH OF DIFFRINT x AN y AN BOTH SAEM x AN BIGGR OF x AN y`) |
| `x < y` | `DIFFRINT x AN BIGGR OF x AN y` (or `BOTH OF DIFFRINT x AN y AN BOTH SAEM x AN SMALLR OF x AN y`) |

```lolcode
HAI 1.2
    I HAS A A ITZ 10
    I HAS A B ITZ 4
    VISIBLE BOTH SAEM A AN BIGGR OF A AN B   BTW A >= B -> WIN
    VISIBLE DIFFRINT A AN SMALLR OF A AN B   BTW A > B  -> WIN
    VISIBLE BOTH SAEM A AN SMALLR OF A AN B  BTW A <= B -> FAIL
    VISIBLE DIFFRINT A AN BIGGR OF A AN B    BTW A < B  -> FAIL
KTHXBYE
```

```output
WIN
WIN
FAIL
FAIL
```

## SMOOSH

```lolcode-syntax
SMOOSH <expr> [[AN] <expr> ...] [MKAY]
```

`SMOOSH` is a variadic string-concatenation operator that casts each operand to `YARN` and returns the joined `YARN`. Like `ALL OF` and `ANY OF`, terminate it with `MKAY` unless it ends the line. See [I/O, Strings & Escapes](./io-and-strings.html#smoosh-concatenation) for details and loop performance notes.

## Related Reference Pages

- [Types & Type Casting](./types-and-casting.html) — implicit casting and `NUMBR`/`NUMBAR` rules
- [I/O, Strings & Escapes](./io-and-strings.html) — `SMOOSH` and `VISIBLE`
- [Conditionals & Switch Flow](./control-flow.html) — using comparisons with `O RLY?`
