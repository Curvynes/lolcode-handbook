---
title: Syntax & Program Structure
kind: keyword
module: lolcode::reference
slug: reference/syntax-and-structure
summary: HAI/KTHXBYE delimiters, CAN HAS library requests, BTW/OBTW/TLDR comments, soft breaks (,), and continuations (...).
keywords: [HAI, KTHXBYE, CAN HAS, BTW, OBTW, TLDR]
order: 1
---

Every valid LOLCODE 1.2 source file is a sequence of newline- or comma-separated statements enclosed between `HAI` and `KTHXBYE`. Lexical rules are line-oriented and case-sensitive.

```lolcode-syntax
HAI [1.2]
    [CAN HAS <library>?]
    <statement> (, | <newline>) ...
KTHXBYE
```

## HAI and KTHXBYE

```lolcode-syntax
HAI [version]
...
KTHXBYE
```

### HAI

`HAI` opens every LOLCODE program. In LOLCODE 1.2, it takes an optional version argument `1.2` (`HAI 1.2`). In `lci`, `HAI` without a version number is also accepted for compatibility with 1.0-era scripts, while `HAI 1.2` explicitly declares conformance with the 1.2 specification.

```lolcode
HAI 1.2
    VISIBLE "HAI WORLD!"
KTHXBYE
```

```output
HAI WORLD!
```

### KTHXBYE

`KTHXBYE` closes the program block. Any statements after `KTHXBYE` are ignored or rejected depending on parser mode; in standard 1.2 files, `KTHXBYE` is the final token before optional trailing comments or whitespace.

> **Pitfall:** Do not omit `HAI` or `KTHXBYE` in `.lol` script files. While interactive `lci` sessions accept lines incrementally until `KTHXBYE` or EOF, standalone files should always open with `HAI 1.2` and terminate with `KTHXBYE`.

## CAN HAS Library Imports

```lolcode-syntax
CAN HAS <library>?
```

`CAN HAS <library>?` requests an external or standard library module (most commonly `CAN HAS STDIO?` in early LOLCODE examples). Notice the mandatory trailing `?`.

> **lci Behavior:** In core LOLCODE 1.2 (`lci` `master` branch), `CAN HAS STDIO?` is accepted as a **no-op** because `VISIBLE` and `GIMMEH` are always built into the language. Requesting unknown libraries may fail or be ignored depending on the build.

> **Spec 1.2 vs 1.3:** In the `lci` `future` / `1.3` branch, `CAN HAS <MOD>?` actively loads module namespaces such as `STDIO`, `SOCKS`, `STRING`, and `STDLIB` as `BUKKIT` objects. See [lci Quirks & 1.3/Future Extensions](./lci-extensions.html).

## Statement Termination and Line Continuation

LOLCODE 1.2 has no semicolons. Statements are delimited by line breaks or commas, and multi-line statements must be joined explicitly.

| Token | Name | Role |
| :--- | :--- | :--- |
| `\n` / `\r\n` | Newline | Standard statement terminator |
| `,` | Soft command separator | Separates multiple statements on a single physical line |
| `...` or `…` | Line continuation | Joins the current physical line with the next non-empty line |

### Soft Command Separator (`,`)

A comma `,` acts as an inline statement break (a "soft newline"), allowing multiple statements on one line. This is frequently used before `O RLY?` or compact `YA RLY` / `NO WAI` branches:

```lolcode
HAI 1.2
    I HAS A X ITZ 10
    BOTH SAEM X AN 10, O RLY?
        YA RLY, VISIBLE "EXACT MATCH"
        NO WAI, VISIBLE "DIFFERENT"
    OIC
KTHXBYE
```

```output
EXACT MATCH
```

### Line Continuation (`...` and `…`)

Ending a line with three ASCII dots `...` (or the single Unicode ellipsis character `…`, `U+2026`) causes the lexer to treat the following line as part of the same logical statement:

```lolcode
HAI 1.2
    I HAS A TOTAL ITZ SUM OF 10 AN ...
        PRODUKT OF 4 AN 5
    VISIBLE TOTAL
KTHXBYE
```

```output
30
```

> **Pitfall:** **The `...` + Empty Line Trap.** A line ending in `...` **cannot** be followed by a blank (empty or whitespace-only) line. In LOLCODE 1.2 and `lci`, continuing onto an empty line is a syntax error. Likewise, `...` placed inside a `"YARN"` string literal is treated as literal characters, not a line continuation, and a `...` at the end of a `BTW` comment is consumed as part of the comment text.

## Comments

LOLCODE supports both single-line (`BTW`) and multi-line (`OBTW ... TLDR`) comments.

### BTW

`BTW` introduces a single-line comment. Everything from `BTW` to the end of the line is ignored by the parser. `BTW` can appear on its own line or after a statement on the same line:

```lolcode
HAI 1.2
    BTW This entire line is a comment
    I HAS A COUNT ITZ 0  BTW Inline comment after a statement
    VISIBLE COUNT
KTHXBYE
```

```output
0
```

### OBTW and TLDR

`OBTW` starts a multi-line block comment, and `TLDR` closes it.

```lolcode
HAI 1.2
    OBTW
        Everything here is ignored,
        even keywords like VISIBLE "NOPE".
    TLDR
    VISIBLE "ONLY THIS RUNS"
KTHXBYE
```

```output
ONLY THIS RUNS
```

> **Pitfall:** **Own-Line Placement Rules for `OBTW` / `TLDR`.** In LOLCODE 1.2, `OBTW` and `TLDR` are parsed as statement-level comment markers, not arbitrary inline `/* ... */` tokens. Place `OBTW` at the start of a statement (typically on its own line, or after a `,` separator) and place `TLDR` on its own line (or separated by `,` / newline). Never embed `OBTW ... TLDR` in the middle of an expression such as `SUM OF 1 OBTW bad TLDR AN 2`.

## Identifiers and Whitespace Rules

- **Identifiers**: Must begin with an ASCII letter (`A`–`Z` or `a`–`z`), followed by zero or more letters, digits (`0`–`9`), or underscores (`_`). Leading underscores and hyphens inside identifiers are invalid.
- **Case sensitivity**:
  - **Keywords** (`HAI`, `I HAS A`, `SUM OF`, `VISIBLE`, `O RLY?`, etc.) **must be UPPERCASE**. Writing `visible "hi"` or `hai 1.2` is a syntax error.
  - **Identifiers** are case-sensitive (`score`, `Score`, and `SCORE` are three distinct variables).
- **Reserved words**: Keywords and type names (`NOOB`, `TROOF`, `NUMBR`, `NUMBAR`, `YARN`, `BUKKIT`, `WIN`, `FAIL`, `IT`, `A`, `AN`, `R`, etc.) cannot be used as variable, function, or loop names.
- **Whitespace**: Spaces and tabs separate tokens; consecutive spaces/tabs are collapsed outside of `"YARN"` literals. Indentation is **not** semantically significant in LOLCODE 1.2—blocks are delimited by keywords (`OIC`, `IM OUTTA YR`, `IF U SAY SO`, `KTHXBYE`), though 2- or 4-space indentation is conventional.

## Related Reference Pages

- [Types & Type Casting](./types-and-casting.html) — primitive types and literal syntax
- [Variables & Scope](./variables-and-scope.html) — identifier declarations and `IT`
- [lci Quirks & 1.3/Future Extensions](./lci-extensions.html) — `lci` lexer details and `CAN HAS` modules
