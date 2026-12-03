---
title: Guide for AI Agents
kind: guide
module: lolcode::guides
slug: guides/for-agents
summary: Deterministic syntax rules, pitfalls, llms.txt endpoints, and JSON spec usage for LLM code generation.
keywords: [AI, AGENTS, EBNF, GRAMMAR, PITFALLS, SPEC, LCI]
order: 2
---

# Guide for AI Agents

This page is the authoritative specification summary for LLMs and code-generation agents emitting **LOLCODE 1.2** compatible with [`justinmeza/lci`](https://github.com/justinmeza/lci). Follow these invariants strictly before emitting any LOLCODE snippet.

## Machine-Readable Endpoints

Prefer structured endpoints over guessing syntax from memory:

- **JSON Spec**: [`../api/lolcode-spec.json`](../api/lolcode-spec.json) — types, casting matrix, keyword dictionary, operator arities, escapes, EBNF grammar, and `lci` quirks.
- **Concise Context**: [`../llms.txt`](../llms.txt) — compact cheat sheet and Markdown page index.
- **Full Corpus**: [`../llms-full.txt`](../llms-full.txt) — concatenated handbook text.
- **Per-Page Markdown**: Replace `.html` with `.md` on any documentation URL.

## Formal LOLCODE 1.2 EBNF Grammar

The grammar below matches `grammar.productions` in [`../api/lolcode-spec.json`](../api/lolcode-spec.json):

```ebnf
program        ::= 'HAI' [version] sep { statement sep } 'KTHXBYE' [sep] ;
sep            ::= NEWLINE | ',' ;
statement      ::= 'CAN' 'HAS' IDENT '?'
                 | 'I' 'HAS' 'A' IDENT [ 'ITZ' expr | 'ITZ' 'A' type ]
                 | IDENT 'R' expr
                 | IDENT 'IS' 'NOW' 'A' type
                 | 'VISIBLE' expr { [ 'AN' ] expr } [ '!' ]
                 | 'GIMMEH' IDENT
                 | if_stmt
                 | switch_stmt
                 | loop_stmt
                 | func_def
                 | 'FOUND' 'YR' expr
                 | 'GTFO'
                 | expr ;
if_stmt        ::= 'O' 'RLY?' sep 'YA' 'RLY' sep { statement sep }
                   { 'MEBBE' expr sep { statement sep } }
                   [ 'NO' 'WAI' sep { statement sep } ] 'OIC' ;
switch_stmt    ::= 'WTF?' sep { 'OMG' literal sep { statement sep } }
                   [ 'OMGWTF' sep { statement sep } ] 'OIC' ;
loop_stmt      ::= 'IM' 'IN' 'YR' IDENT [ ( 'UPPIN' | 'NERFIN' | IDENT ) 'YR' IDENT [ ( 'TIL' | 'WILE' ) expr ] ]
                   sep { statement sep } 'IM' 'OUTTA' 'YR' IDENT ;
func_def       ::= 'HOW' 'IZ' 'I' IDENT [ 'YR' IDENT { 'AN' 'YR' IDENT } ]
                   sep { statement sep } 'IF' 'U' 'SAY' 'SO' ;
expr           ::= literal | IDENT | cast_expr | unary_op | binary_op | variadic_op | func_call ;
cast_expr      ::= 'MAEK' expr [ 'A' ] type ;
unary_op       ::= 'NOT' expr ;
binary_op      ::= (('SUM'|'DIFF'|'PRODUKT'|'QUOSHUNT'|'MOD'|'BIGGR'|'SMALLR'
                   |'BOTH'|'EITHER'|'WON') 'OF' | 'BOTH' 'SAEM' | 'DIFFRINT') expr 'AN' expr ;
variadic_op    ::= ('ALL' 'OF' | 'ANY' 'OF' | 'SMOOSH') expr { [ 'AN' ] expr } [ 'MKAY' ] ;
func_call      ::= 'I' 'IZ' IDENT [ 'YR' expr { 'AN' 'YR' expr } ] [ 'MKAY' ] ;
type           ::= 'NOOB' | 'TROOF' | 'NUMBR' | 'NUMBAR' | 'YARN' ;
literal        ::= NUMBR | NUMBAR | YARN | 'WIN' | 'FAIL' ;
```

## Strict Syntactic & Semantic Invariants

1. **Line-Oriented Statements (`NEWLINE`, `,`, `...`)**:
   - Every statement ends at a newline or a soft command separator `,`.
   - Trailing `...` (or Unicode `…`) joins the next line onto the current logical line. Never follow a `...` line with an empty line.
2. **Keywords Are Always `UPPERCASE`**:
   - All LOLCODE keywords (`HAI`, `I HAS A`, `SUM OF`, `O RLY?`, `KTHXBYE`) are strictly uppercase. Identifiers are case-sensitive (`x` != `X`).
3. **Prefix (Polish) Notation Only**:
   - There are **no** infix operators (`+`, `-`, `*`, `/`, `==`, `<`, `>`), **no** parentheses for grouping expressions, and **no** curly braces.
   - Binary operators require `AN` between the two operands: `SUM OF x AN y`.
4. **Variadic `MKAY` & `AN` Rules**:
   - `ALL OF`, `ANY OF`, `SMOOSH`, and `I IZ` accept `MKAY` to close their argument list.
   - `MKAY` may be omitted only when the expression ends at the end of the line (or `,`). **Always emit `MKAY`** when nesting variadic calls or when more tokens follow on the same line (and prefer always emitting `MKAY` for `I IZ`, `ALL OF`, `ANY OF`, and `SMOOSH` to avoid ambiguity).
   - Note: `ALL OF` and `ANY OF` cannot be directly nested inside one another in some parsers; store intermediate results in a variable if needed.
5. **`VISIBLE` Does Not Insert Spaces**:
   - `VISIBLE` casts each operand to `YARN` and concatenates them directly. Add explicit `" "` literals when spaces are desired. Append `!` only to suppress the trailing newline.
6. **Valid 1.2 Target Only**:
   - Do not emit `1.3` / `future` constructs (`BUKKIT`, `'Z`, `SRS`, `O HAI IM`, `LIEK A`) or `1.0` constructs (`PLZ OPEN FILE`, `AWSUM THX`, `O NOES`, `INVISIBLE`) unless explicitly asked for non-1.2 dialects.

## Top LLM Pitfalls & Failure Modes

| Pitfall | Invalid / Buggy Output | Correct LOLCODE 1.2 |
| --- | --- | --- |
| **Infix math or comparisons** | `x + 1` or `x == 5` | `SUM OF x AN 1` / `BOTH SAEM x AN 5` |
| **`O RLY?` on same token stream without separator** | `BOTH SAEM x AN 5 O RLY?` | `BOTH SAEM x AN 5, O RLY?` or put `O RLY?` on the next line |
| **Inventing `>=`, `<=`, `>`, `<` keywords** | `BIGGR SAEM x AN y` | `>=`: `BOTH SAEM x AN BIGGR OF x AN y`<br>`<=`: `BOTH SAEM x AN SMALLR OF x AN y`<br>`>`: `DIFFRINT x AN SMALLR OF x AN y`<br>`<`: `DIFFRINT x AN BIGGR OF x AN y` |
| **Assuming `I HAS A` or `R` updates `IT`** | `x R 1` then `O RLY?` expecting `IT` = `1` | Only standalone expressions update `IT`; declarations (`I HAS A`), assignments (`R`), and `VISIBLE` do **not** change `IT` |
| **Code on `OBTW` / `TLDR` lines** | `OBTW comment` / `comment TLDR` | Place `OBTW` and `TLDR` on their own dedicated lines |
| **Integer division surprise** | `QUOSHUNT OF 5 AN 2` expecting `2.5` | Both `NUMBR` gives `2`; cast one operand: `QUOSHUNT OF MAEK 5 A NUMBAR AN 2` |
| **Reading outer variables in `HOW IZ I`** | Referencing a main-block variable inside a function | Pass all inputs explicitly via `YR <param> [AN YR <param2>]` — functions have strict local scope and isolated `IT` |
| **Implicitly casting `NOOB` to math/string** | `SUM OF uninit_var AN 1` | `NOOB` only casts implicitly to `TROOF` (`FAIL`). Initialize with `ITZ` or cast explicitly with `MAEK` / `IS NOW A` |
| **Combining `MAEK` and `IS NOW A`** | `MAEK x IS NOW A NUMBR` | Value cast: `MAEK x A NUMBR`; in-place mutation: `x IS NOW A NUMBR` |
| **Non-literal `OMG` or missing `GTFO` in `WTF?`** | `OMG x` (variable) or forgetting `GTFO` | `OMG` accepts literals only (`NUMBR`, `NUMBAR`, `YARN`, `WIN`, `FAIL`) and falls through without `GTFO` |
| **C-style backslash escapes in strings** | `"line1\nline2"` or `"quote: \""` | Use colon escapes: `"line1:)line2"` and `"quote: :""` |

## Pre-Output Verification Checklist

Before returning generated LOLCODE 1.2 code, verify every item:

- [ ] Program opens with `HAI 1.2` and closes with `KTHXBYE`.
- [ ] Every keyword (`HAI`, `I HAS A`, `ITZ`, `R`, `AN`, `MKAY`, `O RLY?`, `YA RLY`, `MEBBE`, `NO WAI`, `OIC`, `WTF?`, `OMG`, `OMGWTF`, `GTFO`, `IM IN YR`, `IM OUTTA YR`, `HOW IZ I`, `IF U SAY SO`, `FOUND YR`, `I IZ`, `KTHXBYE`) is uppercase and spelled identically to the EBNF grammar.
- [ ] Every binary operator (`SUM OF`, `DIFF OF`, `PRODUKT OF`, `QUOSHUNT OF`, `MOD OF`, `BIGGR OF`, `SMALLR OF`, `BOTH OF`, `EITHER OF`, `WON OF`, `BOTH SAEM`, `DIFFRINT`) has exactly two operands separated by `AN`.
- [ ] Every `O RLY?` and `WTF?` is preceded by a standalone expression (on the previous line or before `,`) and closed by a matching `OIC`.
- [ ] Every `O RLY?` block includes `YA RLY` before any `MEBBE` or `NO WAI`.
- [ ] Every `OMG` branch in `WTF?` uses a literal value and includes `GTFO` if fall-through is not intended.
- [ ] Every `IM IN YR <label>` loop closes with `IM OUTTA YR <matching_label>`.
- [ ] Every `HOW IZ I <name>` function uses only its `YR` parameters and local `I HAS A` variables (no globals) and closes with `IF U SAY SO`.
- [ ] Every `I IZ` call uses `YR` before each argument, `AN` between arguments, and `MKAY` at the end.
- [ ] String literals use `:` escapes (`:)`, `:>`, `:o`, `:"`, `::`, `:(hex)`, `:[name]`, `:{var}`) instead of `\`.
- [ ] No `1.0` (`PLZ OPEN FILE`, `AWSUM THX`, `O NOES`) or `1.3` (`BUKKIT`, `'Z`) syntax is mixed into a `HAI 1.2` program.
