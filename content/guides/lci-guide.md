---
title: Using lci (Interpreter Guide)
kind: guide
module: lolcode::guides
slug: guides/lci-guide
summary: Build, install, and run Justin Meza's official C interpreter (lci) with CLI flags, REPL mode, and CMake options.
keywords: [LCI, INTERPRETER, CMAKE, CLI, VM, LULZ, BUKKIT]
order: 3
---

# Using `lci` (Interpreter Guide)

[`justinmeza/lci`](https://github.com/justinmeza/lci) is the official, actively maintained C interpreter for **LOLCODE 1.2**, written by Justin J. Meza in ANSI C for portability and speed.

## Building & Installing from Source

`lci` uses **CMake**, an ANSI C compiler (`gcc` or `clang`), and **Python 3** for its test driver (`ctest` / `./install.py`).

### Unix / Linux / macOS

```bash
git clone https://github.com/justinmeza/lci.git
cd lci
cmake .
make
sudo make install
ctest         # Run the LOLCODE 1.2 test suite
make docs     # Generate local documentation
```

To enable Valgrind memory-leak checks during testing:

```bash
cmake -DPERFORM_MEM_TESTS:BOOL=ON .
make
ctest
```

`lci` also provides `./install.py`, a Python 3 helper script for automated building and running tests.

### Windows Notes

On Windows, building `lci` from source requires **MinGW** (GCC toolchain) and **Python** on your `PATH`. Compiling older `main.c` revisions directly with MSVC may require a POSIX `getopt.h` compatibility header.

## Command-Line Interface (CLI)

```bash
lci [OPTIONS] [FILE]
```

| Flag / Invocation | Behavior |
| --- | --- |
| `lci <file.lol>` | Execute the LOLCODE source file `<file.lol>`. |
| `lci -f <file.lol>` | Explicitly pass the source file via `-f`. |
| `lci -h` / `lci --help` | Print usage instructions and exit. |
| `lci -v` / `lci --version` | Print `lci` version information and exit. |
| `lci` (no arguments) | Enter interactive stdin mode, reading LOLCODE lines until `KTHXBYE` or `EOF`. |

> **Pitfall:** Running `lci` with no arguments and no piped stdin waits silently for keyboard input. Pass a file path (`lci program.lol`) or pipe source code over stdin (`lci < program.lol`).

## Execution Architecture

Inside the `justinmeza/lci` repository, execution flows through a multi-stage C pipeline:

| Component | Role |
| --- | --- |
| `main.c` | POSIX `getopt` CLI argument parsing, file/stdin setup, and top-level dispatch. |
| `lexer.c` / `tokenizer.c` | Scans source text, splits statements on newlines and `,` soft breaks, and joins `...` line continuations. |
| `parser.c` | Builds an AST / parse tree conforming to the LOLCODE 1.2 grammar. |
| `interpreter.c` | Baseline tree-walking interpreter defining core 1.2 evaluation semantics and fallback execution. |
| `vm.c` / `lulz` | Register-machine bytecode VM and optimization/JIT paths when operand types can be statically resolved. |
| `unicode.c` | Resolves `:(hex)` code points and `:[NORMATIVE NAME]` character lookups inside `YARN` literals. |

## LOLCODE 1.2 Compliance & `lci` Quirks

Keep these verified `lci` 1.2 behaviors in mind when writing or testing programs:

1. **`CAN HAS STDIO?` Is a No-Op in 1.2**:
   `VISIBLE` and `GIMMEH` are always built in. `lci` accepts `CAN HAS STDIO?` in 1.2 mode for backward compatibility with older scripts without loading an external module.
2. **Strict Line Structure & Soft Breaks**:
   Statements terminate at newlines or `,` (for example, `BOTH SAEM x AN 5, O RLY?`). Trailing `...` (or Unicode ellipsis `…`) continues a statement onto the next line.
3. **Case Sensitivity**:
   Keywords must be `UPPERCASE`; user identifiers are case-sensitive (`var` and `VAR` are separate variables).
4. **Function Scope Isolation**:
   `HOW IZ I` functions cannot read or mutate outer/main-block variables in 1.2. Functions have strict local scope over their `YR` parameters, local `I HAS A` variables, and their own local `IT` register.
5. **Loop Counter Scope**:
   In `IM IN YR <label> UPPIN YR <var>` (or `NERFIN`), `<var>` is created as a temporary variable local to the loop header in 1.2.
6. **`BOTH SAEM` / `DIFFRINT` Type Coercion**:
   `NUMBR` and `NUMBAR` compare numerically (`BOTH SAEM 3 AN 3.0` is `WIN`), whereas `YARN` is **not** implicitly coerced to a number (`BOTH SAEM "3" AN 3` is `FAIL`).
7. **`SMOOSH` Allocation Behavior**:
   Repeated `SMOOSH` concatenation inside tight loops allocates and copies string buffers on every iteration rather than mutating in place.

## `1.3` and `future` Branch Extensions

> **Spec 1.2 vs 1.3:** The `master`/`main` branch of `lci` targets LOLCODE 1.2. Experimental `1.3` and `future` branches add object containers and modular standard libraries that are **not** valid in strict 1.2 programs.

- **`BUKKIT` Objects & Slots (`1.3` / `future`)**:
  Associative arrays/objects (`O HAI IM ... KTHX`), prototype inheritance (`LIEK A`), `'Z` slot access (`obj'Z field`), dynamic slot lookup (`SRS`), methods (`HOW DUZ`), and self-reference (`ME'Z`).
- **`CAN HAS` Library Modules (`future` / `1.4`)**:
  `CAN HAS <MOD>?` loads module slots into scope rather than acting as a no-op:
  - `STDIO` (`OPEN`, `LUK`, `SCRIBBEL`, `CLOSE` for file I/O)
  - `SOCKS` (DNS lookup and TCP sockets)
  - `STRING` (`LEN`, `AT`)
  - `STDLIB` (general utility bindings)

See [lci Quirks & 1.3/Future Extensions](../reference/lci-extensions.html) for detailed syntax notes on non-1.2 features.
