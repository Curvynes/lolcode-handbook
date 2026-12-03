---
title: Quickstart
kind: guide
module: lolcode::guides
slug: guides/quickstart
summary: Write and run your first LOLCODE 1.2 programs covering Hello World, variables, I/O, conditionals, and loops.
keywords: [QUICKSTART, HAI, VISIBLE, GIMMEH, I HAS A, O RLY?, IM IN YR]
order: 1
---

# Quickstart

This guide walks through the essentials of **LOLCODE 1.2**: program delimiters, comments, variables, console I/O, prefix arithmetic, conditionals, loops, and running files with `lci`.

## 1. Hello World (`HAI 1.2` / `KTHXBYE`)

Every LOLCODE 1.2 program begins with `HAI 1.2` and ends with `KTHXBYE`. Save the following as `hello.lol`:

```lolcode
HAI 1.2
    VISIBLE "HAI WORLD!"
KTHXBYE
```

Run it with `lci`:

```bash
lci hello.lol
```

```output
HAI WORLD!
```

> **lci Behavior:** Many legacy examples include `CAN HAS STDIO?` right after `HAI 1.2`. In `lci` 1.2 mode, `VISIBLE` and `GIMMEH` are always built in and `CAN HAS STDIO?` is accepted as a no-op for backward compatibility.

## 2. Comments (`BTW`, `OBTW` / `TLDR`)

Single-line comments start with `BTW`. Multi-line block comments start with `OBTW` and end with `TLDR` on their own lines:

```lolcode
HAI 1.2
    BTW This is a single-line comment
    VISIBLE "CODE RUNS HERE"  BTW Inline comment after a statement

    OBTW
        This entire block is ignored by the interpreter.
        Put OBTW and TLDR on their own lines.
    TLDR

    VISIBLE "STILL RUNNING"
KTHXBYE
```

```output
CODE RUNS HERE
STILL RUNNING
```

> **Pitfall:** Do not place executable statements on the same line after `OBTW` or before `TLDR`. Keep both delimiters on dedicated lines for portable 1.2 parsing.

## 3. Variables (`I HAS A`, `ITZ`, `R`)

Declare variables with `I HAS A <name>`, initialize them with `ITZ <expr>` (or `ITZ A <type>` for a type's zero value), and reassign existing variables with `<name> R <expr>`:

```lolcode
HAI 1.2
    I HAS A count ITZ 10        BTW NUMBR (integer)
    I HAS A ratio ITZ 2.5       BTW NUMBAR (float)
    I HAS A flag ITZ WIN        BTW TROOF (boolean: WIN or FAIL)
    I HAS A label ITZ "ITEMS"   BTW YARN (string)
    I HAS A empty               BTW NOOB (uninitialized)

    count R 42
    VISIBLE label ": " count
KTHXBYE
```

```output
ITEMS: 42
```

Identifiers are case-sensitive (`count` and `COUNT` are distinct), must begin with a letter, and may contain letters, digits, and underscores. Keywords must always be `UPPERCASE`.

See [Variables & Scope](../reference/variables-and-scope.html) and [Types & Type Casting](../reference/types-and-casting.html) for complete rules.

## 4. Console I/O (`VISIBLE` and `GIMMEH`)

- `VISIBLE` converts all arguments to `YARN`, concatenates them **without** inserting automatic spaces, and prints a trailing newline unless ended with `!`.
- `GIMMEH <var>` reads one line from standard input (without the trailing newline) into `<var>` as a `YARN`.

```lolcode
HAI 1.2
    I HAS A user ITZ A YARN
    VISIBLE "ENTER NAME: " !
    GIMMEH user
    VISIBLE "GREETINGS, " user "!"
KTHXBYE
```

```output
ENTER NAME: Ada
GREETINGS, Ada!
```

> **Note:** Because `VISIBLE` does not add spaces between arguments, include spaces explicitly inside string literals (like `"GREETINGS, "`). See [I/O, Strings & Escapes](../reference/io-and-strings.html).

## 5. Prefix Math & Operators

LOLCODE uses **prefix (Polish) notation** with `AN` separating operands:

```lolcode
HAI 1.2
    I HAS A a ITZ 14
    I HAS A b ITZ 4

    VISIBLE "SUM: " SUM OF a AN b
    VISIBLE "DIFF: " DIFF OF a AN b
    VISIBLE "PROD: " PRODUKT OF a AN b
    VISIBLE "INT DIV: " QUOSHUNT OF a AN b
    VISIBLE "FLT DIV: " QUOSHUNT OF MAEK a A NUMBAR AN b
    VISIBLE "MOD: " MOD OF a AN b
KTHXBYE
```

```output
SUM: 18
DIFF: 10
PROD: 56
INT DIV: 3
FLT DIV: 3.50
MOD: 2
```

Notice that `QUOSHUNT OF 14 AN 4` performs integer division (`3`) because both operands are `NUMBR`. Casting either operand with `MAEK a A NUMBAR` promotes the result to `NUMBAR` (formatted to 2 decimal places as `3.50` when cast to `YARN` by `VISIBLE`).

See [Operators & Expressions](../reference/operators.html) for the full operator table.

## 6. Conditionals (`O RLY?`)

Evaluating a standalone expression stores its result in the implicit variable `IT`. On the next line (or after a `,` soft newline), `O RLY?` branches on `IT`:

```lolcode
HAI 1.2
    I HAS A score ITZ 85

    BOTH SAEM score AN BIGGR OF score AN 90
    O RLY?
        YA RLY
            VISIBLE "GRADE: A"
        MEBBE BOTH SAEM score AN BIGGR OF score AN 80
            VISIBLE "GRADE: B"
        NO WAI
            VISIBLE "GRADE: C OR LOWER"
    OIC
KTHXBYE
```

```output
GRADE: B
```

> **Pitfall:** `O RLY?` cannot appear directly at the end of a comparison expression without a newline or `,`. Always separate them with a newline or `,` (e.g., `BOTH SAEM x AN 1, O RLY?`).

## 7. Loops (`IM IN YR` / `IM OUTTA YR`)

Counted loops use `UPPIN` (increment by 1) or `NERFIN` (decrement by 1) paired with a `TIL` (stop when `WIN`) or `WILE` (continue while `WIN`) condition:

```lolcode
HAI 1.2
    I HAS A i ITZ 0
    IM IN YR counter UPPIN YR i TIL BOTH SAEM i AN 5
        VISIBLE "STEP " i
    IM OUTTA YR counter
KTHXBYE
```

```output
STEP 0
STEP 1
STEP 2
STEP 3
STEP 4
```

See [Loops & Iteration](../reference/loops.html) for loop variable scoping rules and `GTFO` early exits.

## Next Steps

- **Building a program or debugging syntax?** Browse the [LOLCODE Cookbook](../examples/cookbook.html) or [Conditionals & Switch Flow](../reference/control-flow.html).
- **Installing or running `lci` locally?** Read [Using lci (Interpreter Guide)](./lci-guide.html).
- **Generating LOLCODE with an LLM?** Read the [Guide for AI Agents](./for-agents.html).
