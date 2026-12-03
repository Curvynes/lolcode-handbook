---
title: lci Quirks & 1.3/Future Extensions
kind: reference
module: lolcode::reference
slug: reference/lci-extensions
summary: lci 1.2 compliance nuances, lulz/bytecode VM architecture, 1.3 BUKKIT slots, and future branch STDIO/SOCKS/STRING modules.
keywords: [BUKKIT, CAN HAS, STDIO, SOCKS, STRING, STDLIB, lci]
order: 9
---

> **Spec 1.2 vs 1.3:** Everything in the second half of this page (`BUKKIT` objects, `HOW DUZ I` methods, `ME`, and active `CAN HAS` standard library modules) documents **non-1.2 extensions** from the LOLCODE 1.3 draft specification and the `lci` `future` branch. Standard LOLCODE 1.2 programs and the `lci` `master` branch reject 1.3 `BUKKIT` syntax.

This page covers implementation specifics of Justin J. Meza's [`lci`](https://github.com/justinmeza/lci) interpreter alongside the major features added beyond LOLCODE 1.2 in `1.3` and `lci`'s `future` development branch.

## lci Architecture and 1.2 Compliance

`lci` is written in ANSI C, built with CMake, and tested with Python 3 (`ctest` / `./install.py`). Internally it separates execution into distinct subsystems:

| Component | Responsibility |
| :--- | :--- |
| `main.c` | POSIX `getopt` CLI flag handling (`-h`, `-v`, `-f <file>`, `<file>`, or interactive stdin) |
| `lexer.c` / `tokenizer.c` | Tokenization, newline/comma statement splitting, and `...` / `…` line continuation |
| `parser.c` | Parse tree construction for the LOLCODE grammar |
| `interpreter.c` | Baseline tree-walking interpreter defining reference execution semantics |
| `vm.c` / `lulz` | Register-machine bytecode VM and JIT/native compilation paths for statically-known types |
| `unicode.c` | Hexadecimal (`:(hex)`) and normative uppercase name (`:[name]`) Unicode resolution |

> **lci Behavior:**
> - **Interactive stdin trap**: Running `lci` with no file argument reads LOLCODE lines from `stdin` until `KTHXBYE` or EOF, which appears to hang if invoked without a script path or piped input.
> - **No implicit spaces in `VISIBLE`**: `VISIBLE "A" "B"` outputs `AB`, not `A B`.
> - **`TROOF` `FAIL` as `YARN`**: `MAEK FAIL A YARN` produces `""` in `lci`.
> - **`CAN HAS STDIO?` in 1.2**: Accepted as a no-op for compatibility with 1.0-era tutorials (`VISIBLE` and `GIMMEH` are always built in).

## Non-1.2 Extension: BUKKIT Objects and Slots (1.3 / future)

In LOLCODE 1.2, `BUKKIT` is a reserved keyword with no defined operations. LOLCODE 1.3 and `lci`'s `v1.3` / `future` tracks implement `BUKKIT` as a prototype-based associative array / object container holding named or indexed slots.

```lolcode-syntax
BTW Non-1.2 (LOLCODE 1.3 / lci future branch only)
I HAS A <obj> ITZ A BUKKIT
<obj> HAS A <slot> [ITZ <expr>]
<obj>'Z <slot>
<obj>'Z SRS <expr>
```

### Slot Access (`HAS A`, `'Z`, `SRS`)

- **`<obj> HAS A <slot> [ITZ <expr>]`**: Adds a slot named `<slot>` to `<obj>`.
- **`<obj>'Z <slot>`**: Reads or assigns (`<obj>'Z <slot> R <expr>`) a named slot.
- **`SRS <expr>`**: Indirect/dynamic slot lookup using the value of `<expr>` (for example, array-style numeric indexing `ARR'Z SRS I`).
- **`O HAI IM <obj> ... KTHX`**: Inline object block literal syntax in 1.3.
- **`LIEK A <parent>`**: Prototype inheritance from an existing `BUKKIT`.

### Methods (`HOW DUZ I` and `ME`)

In 1.3, methods attached to a `BUKKIT` are declared with `HOW DUZ I` (or `HOW DUZ <obj> <method>`) and reference the receiver object via `ME` and `ME'Z <slot>`:

```lolcode
HAI 1.3
    I HAS A CAT ITZ A BUKKIT
    CAT HAS A NAME ITZ "CEILING CAT"

    HOW DUZ CAT SPEAK
        VISIBLE ME'Z NAME " SAYS HAI"
    IF U SAY SO

    CAT IZ SPEAK MKAY
KTHXBYE
```

```output
CEILING CAT SAYS HAI
```

> **Pitfall:** Do not emit `BUKKIT`, `'Z`, `HAS A` on variables, `HOW DUZ I` / `HOW DUZ`, `ME`, `O HAI IM`, or `SRS` when targeting standard LOLCODE 1.2 (`HAI 1.2`). They will fail to parse in 1.2 mode.

## Non-1.2 Extension: CAN HAS Libraries (future)

In the `lci` `future` branch (targeting 1.4-era modular extensions), `CAN HAS <MODULE>?` loads standard library `BUKKIT` namespaces into scope rather than acting as a no-op.

### STDIO, SOCKS, STRING, and STDLIB Modules

| Module | Documented Capabilities (`lci` `future` branch) |
| :--- | :--- |
| `STDIO` | File I/O slots: `OPEN`, `LUK` (read), `SCRIBBEL` (write), `CLOSE` |
| `SOCKS` | Networking: DNS resolution and TCP socket operations |
| `STRING` | String utilities: `LEN` (length), `AT` (character/substring access) |
| `STDLIB` | General C standard library bindings |

> **Spec 1.2 vs 1.3:** In core LOLCODE 1.2, there is **no built-in file I/O or socket API** (`GIMMEH` and `VISIBLE` operate solely on `stdin` and `stdout`). Historical 1.0 examples showing `PLZ OPEN FILE "..."?` / `AWSUM THX` / `O NOES` are pre-1.2 syntax and are not valid in `lci` 1.2.

## Distinguishing LOLCODE 1.2 vs 1.3

Use this checklist when reading or generating LOLCODE source files:

1. **Header version**: `HAI 1.2` indicates core 1.2; `HAI 1.3` indicates 1.3 extensions.
2. **Data structures**: 1.2 has only scalar primitives (`NOOB`, `TROOF`, `NUMBR`, `NUMBAR`, `YARN`). Any `'Z`, `BUKKIT`, `O HAI IM`, `LIEK A`, or `SRS` usage requires 1.3 / `lci` `future`.
3. **Functions vs methods**: `HOW IZ I` / `I IZ` are standard 1.2; `HOW DUZ` / `ME` / `ME'Z` are 1.3.
4. **Standard libraries**: `CAN HAS STDIO?` in 1.2 is purely decorative; calling `STDIO'Z OPEN` or `STRING'Z LEN` requires `lci`'s `future` branch.

## Related Reference Pages

- [Syntax & Program Structure](./syntax-and-structure.html) — `HAI`, `KTHXBYE`, and `CAN HAS` in 1.2
- [Types & Type Casting](./types-and-casting.html) — core 1.2 types vs reserved `BUKKIT`
- [Functions & Returning Values](./functions.html) — standard 1.2 `HOW IZ I` functions
- [Using lci (Interpreter Guide)](../guides/lci-guide.html) — building and running `lci`
- [History & Versions (1.0 / 1.2 / 1.3)](../guides/history-and-versions.html) — language timeline
