---
title: LOLCODE 1.2 Handbook
kind: overview
module: lolcode
slug: index
summary: Entry point to the LOLCODE 1.2 language specification, lci interpreter manual, and agent-readable reference.
keywords: [LOLCODE, HAI, KTHXBYE, LCI, OVERVIEW, HANDBOOK]
order: 1
---

# Crate `lolcode`

Comprehensive language reference, interpreter manual, and machine-readable specification for **LOLCODE 1.2**, targeting Justin J. Meza's official C interpreter ([`justinmeza/lci`](https://github.com/justinmeza/lci)).

Created by **Adam Lindsay** at Lancaster University in 2007, LOLCODE models its keywords on *lolspeak* internet culture while remaining a structured, imperative, Turing-complete language with explicit types, prefix (Polish) operators, `IT`-driven conditionals, named loops, and lexically isolated functions.

> **Note:** This handbook treats **LOLCODE 1.2** as implemented by `lci` (`master`/`main`) as the canonical baseline. Pre-1.2 (`1.0`) idioms and `1.3` / `lci` `future` branch extensions (such as `BUKKIT` objects and `CAN HAS` modules) are explicitly labeled whenever discussed.

> **Made with AI:** This handbook, static site generator, and machine-readable specification were **made with AI** and synthesized from the [verified sources](#verified-sources) listed below.

## Quick Example

Every LOLCODE 1.2 program is delimited by `HAI 1.2` and `KTHXBYE`:

```lolcode
HAI 1.2
    BTW Greet the world and read one line of input
    VISIBLE "HAI WORLD!"

    I HAS A name ITZ A YARN
    VISIBLE "WUT UR NAME? " !
    GIMMEH name
    VISIBLE "OH HAI, " name "!"
KTHXBYE
```

```output
HAI WORLD!
WUT UR NAME? CEILING CAT
OH HAI, CEILING CAT!
```

Run a `.lol` source file with `lci`:

```bash
lci hello.lol
```

See the [Quickstart](./guides/quickstart.html) to write and run your first programs, or jump straight to the [LOLCODE Cookbook](./examples/cookbook.html) for complete annotated examples.

## Agent Entry Points

This site publishes deterministic, zero-JS endpoints designed for LLM context windows, tool-use agents, and automated code verification:

| Endpoint | Format | Purpose |
| --- | --- | --- |
| [Guide for AI Agents](./guides/for-agents.html) | HTML / Markdown | Authoritative EBNF grammar, strict syntactic invariants, top LLM pitfalls, and pre-output checklist. |
| [`llms.txt`](./llms.txt) | Plain text | Concise site index, cheat sheet, and Markdown mirror directory per llmstxt.org conventions. |
| [`llms-full.txt`](./llms-full.txt) | Plain text | Full concatenated handbook in a single linear text payload. |
| [`api/lolcode-spec.json`](./api/lolcode-spec.json) | JSON | Machine-readable 1.2 specification covering types, keywords, operators, escapes, EBNF, and `lci` quirks. |
| [`search-index.json`](./search-index.json) | JSON | Pre-built symbol and section index across all pages and headings. |
| [All Items Index](./all.html) | HTML | Rustdoc-style single-page directory of every documented keyword, type, operator, and guide. |

> **Note:** Every HTML page on this site also serves a raw Markdown mirror at the same path with a `.md` extension (for example, `guides/for-agents.md` alongside `guides/for-agents.html`).

## Guides

| Guide | Summary |
| --- | --- |
| [Quickstart](./guides/quickstart.html) | Rapid onboarding: `HAI 1.2`/`KTHXBYE`, comments, variables, I/O, arithmetic, conditionals, and running `lci`. |
| [Guide for AI Agents](./guides/for-agents.html) | Formal EBNF grammar, syntactic invariants, top LLM failure modes, and verification checklist. |
| [Using lci (Interpreter Guide)](./guides/lci-guide.html) | Building `justinmeza/lci` with CMake, CLI flags, `lulz` bytecode VM architecture, 1.2 quirks, and `future` branch modules. |
| [History & Versions (1.0 / 1.2 / 1.3)](./guides/history-and-versions.html) | Origin by Adam Lindsay (2007), evolution from 1.0 to 1.2 and 1.3 drafts, and notable implementations. |

## Language Reference

| Module | Coverage |
| --- | --- |
| [`syntax-and-structure`](./reference/syntax-and-structure.html) | `HAI`, `KTHXBYE`, `CAN HAS`, `BTW`/`OBTW`/`TLDR` comments, soft breaks (`,`), and line continuations (`...`). |
| [`types-and-casting`](./reference/types-and-casting.html) | `NOOB`, `TROOF`, `NUMBR`, `NUMBAR`, `YARN`, truthiness table, `MAEK`, `IS NOW A`, and casting rules. |
| [`variables-and-scope`](./reference/variables-and-scope.html) | `I HAS A`, `ITZ`, `ITZ A`, `R` assignment, the implicit `IT` register, and strict function-local scoping. |
| [`operators`](./reference/operators.html) | Prefix Polish notation, `AN` separators, `MKAY` termination, arithmetic, boolean, comparison, relational idioms, and `SMOOSH`. |
| [`io-and-strings`](./reference/io-and-strings.html) | `VISIBLE`, `!` newline suppression, `GIMMEH`, `SMOOSH`, and all 8 `:` string escape/interpolation sequences. |
| [`control-flow`](./reference/control-flow.html) | `O RLY?` (`YA RLY`, `MEBBE`, `NO WAI`, `OIC`) and `WTF?` (`OMG`, `OMGWTF`, `GTFO`, `OIC`). |
| [`loops`](./reference/loops.html) | `IM IN YR` / `IM OUTTA YR`, `UPPIN`, `NERFIN`, custom updaters, `TIL`, `WILE`, `GTFO`, and loop variable scope. |
| [`functions`](./reference/functions.html) | `HOW IZ I` definitions, `YR` parameters, `I IZ ... MKAY` calls, `FOUND YR`, `GTFO`, and `IT` isolation. |
| [`lci-extensions`](./reference/lci-extensions.html) | Non-1.2 (`1.3` / `lci` `future`) features: `BUKKIT` slots (`'Z`, `SRS`, `LIEK A`) and `STDIO`/`SOCKS`/`STRING`/`STDLIB` modules. |

## Examples

| Page | Summary |
| --- | --- |
| [LOLCODE Cookbook](./examples/cookbook.html) | Annotated, LOLCODE 1.2-verified programs (Hello World, FizzBuzz, Factorial, Fibonacci, Interactive Loop, `WTF?` Calculator) plus a historical 1.0 comparison. |

## Verified Sources

All language semantics, syntax rules, and implementation notes in this handbook are synthesized from four primary references:

1. **`justinmeza/lci` (GitHub)** — Official LOLCODE 1.2 C interpreter & `lolcode-spec` ([github.com/justinmeza/lci](https://github.com/justinmeza/lci))
2. **TutorialsPoint LOLCODE Quick Guide** ([tutorialspoint.com/lolcode/lolcode_quick_guide.htm](https://www.tutorialspoint.com/lolcode/lolcode_quick_guide.htm))
3. **TutorialsPoint LOLCODE Tutorial (PDF)** ([tutorialspoint.com/lolcode/lolcode_tutorial.pdf](https://www.tutorialspoint.com/lolcode/lolcode_tutorial.pdf))
4. **Wikipedia: LOLCODE** ([en.wikipedia.org/wiki/LOLCODE](https://en.wikipedia.org/wiki/LOLCODE))
