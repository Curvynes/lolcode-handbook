---
title: I/O, Strings & Escapes
kind: statement
module: lolcode::reference
slug: reference/io-and-strings
summary: VISIBLE output, ! newline suppression, GIMMEH input, SMOOSH concatenation, and colon escape/interpolation sequences.
keywords: [VISIBLE, GIMMEH, SMOOSH, YARN]
order: 5
---

LOLCODE 1.2 provides built-in standard output (`VISIBLE`), standard input (`GIMMEH`), string concatenation (`SMOOSH`), and double-quoted `YARN` strings with colon (`:`) escape and interpolation sequences.

```lolcode-syntax
VISIBLE <expr> [[AN] <expr> ...] [!]
GIMMEH <var>
SMOOSH <expr> [[AN] <expr> ...] [MKAY]
```

## VISIBLE Output

```lolcode-syntax
VISIBLE <expr> [[AN] <expr> ...] [!]
```

`VISIBLE` evaluates one or more expressions, casts each to `YARN`, concatenates them, and writes the result to `stdout`.

- **No implicit spaces**: Unlike `print` in some languages, LOLCODE 1.2 and `lci` concatenate `VISIBLE` arguments **directly with no automatic spaces inserted between them**. Include explicit `" "` strings when spacing is desired.
- **Optional `AN` separator**: Multiple arguments can be separated by whitespace alone or with `AN` (`VISIBLE A B` and `VISIBLE A AN B` are equivalent).
- **Trailing `!` suppresses newline**: By default, `VISIBLE` appends a newline (`\n`). Ending the statement with `!` suppresses that trailing newline.

```lolcode
HAI 1.2
    I HAS A NAME ITZ "LOLCAT"
    VISIBLE "HAI, " NAME "!"
    VISIBLE "LOADING" !
    VISIBLE "..."
KTHXBYE
```

```output
HAI, LOLCAT!
LOADING...
```

> **Pitfall:** Passing a `NOOB` (uninitialized) variable to `VISIBLE` triggers a runtime error because `VISIBLE` implicitly casts every argument to `YARN`, and `NOOB` forbids implicit casting to `YARN`. Initialize variables before printing them.

> **Spec 1.2 vs 1.3:** Historical 1.0 examples sometimes mention `INVISIBLE` for writing to `stderr`. In LOLCODE 1.2 and `lci`, `VISIBLE` is the canonical output statement (`INVISIBLE` is not a core 1.2 keyword).

## GIMMEH Input

```lolcode-syntax
GIMMEH <identifier>
```

`GIMMEH` reads one line of text from `stdin` (up to, but excluding, the trailing newline `\n`) and stores it as a `YARN` in `<identifier>`.

- `<identifier>` **must already be declared** with `I HAS A`.
- Input is always stored as a `YARN`. To perform math on numeric user input, cast it explicitly with `MAEK <var> A NUMBR` or `<var> IS NOW A NUMBR`.

```lolcode
HAI 1.2
    I HAS A AGE_STR ITZ A YARN
    VISIBLE "AGE? " !
    GIMMEH AGE_STR
    I HAS A NEXT_AGE ITZ SUM OF MAEK AGE_STR A NUMBR AN 1
    VISIBLE "NEXT YEAR: " NEXT_AGE
KTHXBYE
```

```output
AGE? 20
NEXT YEAR: 21
```

## SMOOSH Concatenation

```lolcode-syntax
SMOOSH <expr> [[AN] <expr> ...] [MKAY]
```

`SMOOSH` takes any number of expressions, implicitly casts each to `YARN`, and returns a single concatenated `YARN`. Terminate `SMOOSH` with `MKAY` whenever additional tokens follow on the same line or when nested; `MKAY` may be omitted at the end of a line.

```lolcode
HAI 1.2
    I HAS A COUNT ITZ 3
    I HAS A MSG ITZ SMOOSH "FOUND " AN COUNT AN " CATS" MKAY
    VISIBLE MSG
KTHXBYE
```

```output
FOUND 3 CATS
```

> **lci Behavior:** Repeatedly growing a string with `S R SMOOSH S AN ... MKAY` inside a tight loop allocates and copies the string buffer on every iteration in `lci`. For output-only loops, prefer `VISIBLE ... !` to stream chunks directly to `stdout`.

## YARN String Escapes and Interpolation

`YARN` literals are enclosed in double quotes `"..."`. Inside a `YARN`, the colon `:` (not backslash `\`) is the escape character. LOLCODE 1.2 defines **eight** colon escape sequences:

| Sequence | Meaning | Notes |
| :--- | :--- | :--- |
| `:)` | Newline (`\n`) | Line feed character |
| `:>` | Tab (`\t`) | Horizontal tab character |
| `:o` | Bell / alert (`\a`) | ASCII bell (`0x07`) |
| `:"` | Literal double quote (`"`) | Prevents closing the `YARN` literal |
| `::` | Literal colon (`:`) | Escapes the `:` prefix itself |
| `:(hex)` | Unicode code point by hex | Resolves hexadecimal code point, e.g., `:(263A)` → `☺` |
| `:[name]` | Unicode character by normative name | Uppercase Unicode character name, e.g., `:[THAI DIGIT FIVE]` |
| `:{var}` | Variable interpolation | Evaluates `<var>` in the current scope and casts it to `YARN` |

```lolcode
HAI 1.2
    I HAS A USER ITZ "CEILING CAT"
    I HAS A SCORE ITZ 99
    VISIBLE "USER:: :{USER}:)SCORE:: :{SCORE}:>STATUS:: :"OK:":)SMILE:: :(263A)"
    VISIBLE "DIGIT:: :[THAI DIGIT FIVE]"
KTHXBYE
```

```output
USER: CEILING CAT
SCORE: 99	STATUS: "OK"
SMILE: ☺
DIGIT: ๕
```

> **Pitfall:** Because `:` always introduces an escape inside `"..."`, writing a literal colon such as `"12:30"` without `::` (`"12::30"`) is invalid or misparsed if the character after `:` is an escape trigger—and using a backslash `\"` will **not** escape a quote (`"`). Always double colons (`::`) when you want a literal colon in a `YARN`.

> **Note:** In `:{var}`, `<var>` must be a declared, non-`NOOB` variable in the current scope. Arbitrary expressions like `:{SUM OF 1 AN 2}` are not allowed inside `:{...}`; compute the expression into a variable first or use `SMOOSH`.

## Related Reference Pages

- [Types & Type Casting](./types-and-casting.html) — `YARN` truthiness and numeric conversions
- [Operators & Expressions](./operators.html) — `MKAY` termination rules
- [lci Quirks & 1.3/Future Extensions](./lci-extensions.html) — `unicode.c` name lookup and `1.3` `STDIO`/`STRING` libraries
