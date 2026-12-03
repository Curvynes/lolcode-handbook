---
title: History & Versions (1.0 / 1.2 / 1.3)
kind: guide
module: lolcode::guides
slug: guides/history-and-versions
summary: Origin by Adam Lindsay in 2007, evolution from 1.0 to 1.2 and 1.3 drafts, and notable community implementations.
keywords: [HISTORY, ADAM LINDSAY, "1.0", "1.2", "1.3", IMPLEMENTATIONS]
order: 4
---

# History & Versions (1.0 / 1.2 / 1.3)

LOLCODE is an esoteric programming language inspired by *lolspeak* / *lolcat* internet memes. Despite its humorous keywords, it is a structured, **Turing-complete** imperative language supporting variables, conditionals, loops, functions, and I/O.

## Origins (2007)

LOLCODE was created in **2007** by **Adam Lindsay**, a researcher at the Computing Department of Lancaster University. Early specifications and community discussions quickly evolved from an informal meme-driven sketch into a formalized specification (1.2) with multiple compilers and interpreters.

## Language Version Evolution

| Version | Era | Status & Key Characteristics |
| --- | --- | --- |
| **1.0** | 2007 | Early foundational draft (`HAI`, `KTHXBYE`, `VISIBLE`, `GIMMEH`, `BTW`/`OBTW`/`TLDR`). Included early error-handling and file examples such as `PLZ OPEN FILE ...?` / `AWSUM THX` / `O NOES` and `INVISIBLE` for error output. |
| **1.1** | 2007 | Transitional draft clarifying expressions and syntax rules leading into 1.2. |
| **1.2** | 2007–2008 | **Canonical specification** implemented by `justinmeza/lci`. Formalized the 5 primitive types (`NOOB`, `TROOF`, `NUMBR`, `NUMBAR`, `YARN`), `MAEK` / `IS NOW A` casting, prefix operators with `AN` and `MKAY`, `O RLY?` / `WTF?` control flow, `IM IN YR ... UPPIN/NERFIN` loops, `HOW IZ I ... IF U SAY SO` functions, and `:` string escapes/interpolation. Reserved `BUKKIT` for future expansion. |
| **1.3 (Draft)** | Post-1.2 | Proposed extension adding `BUKKIT` associative arrays/objects (`'Z` slot access, `SRS` dynamic slot names, `O HAI IM ... KTHX`, `LIEK A` prototype inheritance, `HOW DUZ`, `ME'Z`), refined loop semantics, and object-oriented library modules. |

> **Spec 1.2 vs 1.3:** Because 1.3 remained a draft/extension track, **LOLCODE 1.2** is the standard target for portable programs and AI code generation. Do not emit `BUKKIT` or 1.0 `PLZ OPEN FILE` constructs when targeting `lci` 1.2.

## Syntactic Shifts Between 1.0 and 1.2

Several constructs found in early 2007 blog posts and Wikipedia's historical 1.0 snippet do **not** work in LOLCODE 1.2:

- **Version Tag on `HAI`**:
  1.0 snippets often start with bare `HAI`. LOLCODE 1.2 encourages `HAI 1.2` to declare the target spec version.
- **File I/O & Error Handling (`PLZ` / `AWSUM THX` / `O NOES`)**:
  The 1.0 pattern `PLZ OPEN FILE "LOLCATS.TXT"?` with `AWSUM THX` and `O NOES` was dropped from the core 1.2 specification. File I/O later reappeared via `CAN HAS STDIO?` and `STDIO` object methods in `lci`'s `future` branch.
- **`INVISIBLE` vs `VISIBLE`**:
  Early 1.0 examples used `INVISIBLE` for `stderr`/error logging alongside `VISIBLE` for `stdout`. In 1.2, `VISIBLE` is the canonical output statement.
- **Strict Prefix Operators & `MKAY`**:
  1.2 standardized prefix Polish notation across all arithmetic, boolean, and comparison operators (`SUM OF x AN y`, `BOTH SAEM x AN y`) and introduced `MKAY` to close variadic operations (`ALL OF`, `ANY OF`, `SMOOSH`) and `I IZ` function calls.

## Notable Community Implementations

Over time, the community built LOLCODE interpreters, compilers, and language bindings across several runtimes:

| Implementation | Author / Platform | Notes |
| --- | --- | --- |
| **`lci`** | Justin J. Meza (C) | Official modern reference interpreter targeting 1.2, with `1.3` / `future` branches and a `lulz` bytecode VM. |
| **PHP Parser** | Jeff Jones (PHP) | First LOLCODE implementation, enabling server-side web scripting. |
| **.NET Compiler** | Nick Johnson (.NET) | Compiled LOLCODE to .NET MSIL; showcased at Microsoft TechEd 2007. |
| **PL/LOLCODE** | Josh Tolley (PostgreSQL) | Procedural language handler allowing PostgreSQL server-side functions written in LOLCODE. |
| **Other Runtimes** | Various | Implementations targeting the **Microsoft DLR**, **`lolcode-java`** (JVM), **Parrot VM**, and **LOLCODE-to-JavaScript** translators. |

See [Using lci (Interpreter Guide)](./lci-guide.html) for instructions on installing and running `lci` today.
