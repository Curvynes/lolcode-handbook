---
title: LOLCODE Cookbook
kind: example
module: lolcode::examples
slug: examples/cookbook
summary: Verified LOLCODE 1.2 programs including FizzBuzz, factorial, Fibonacci, interactive calculator, and historical 1.0 File I/O.
keywords: [COOKBOOK, EXAMPLES, FIZZBUZZ, FACTORIAL, FIBONACCI, CALCULATOR]
order: 1
---

# LOLCODE Cookbook

Every program below (except the explicitly marked [Historical 1.0 File I/O](#historical-10-file-io-pre-12) comparison at the end) conforms to **LOLCODE 1.2** and [`justinmeza/lci`](https://github.com/justinmeza/lci) semantics.

## 1. Hello World & User Greeting

Demonstrates `HAI 1.2`/`KTHXBYE`, `VISIBLE`, `!` newline suppression, and `GIMMEH` line input:

```lolcode
HAI 1.2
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

## 2. FizzBuzz (1 to 15)

Demonstrates `IM IN YR ... UPPIN`, `MOD OF`, `BOTH SAEM`, `BOTH OF`, and `O RLY?` with `MEBBE`:

```lolcode
HAI 1.2
    I HAS A i ITZ 0
    I HAS A n ITZ 0
    I HAS A div3 ITZ FAIL
    I HAS A div5 ITZ FAIL

    IM IN YR fizzbuzz UPPIN YR i TIL BOTH SAEM i AN 15
        n R SUM OF i AN 1
        div3 R BOTH SAEM MOD OF n AN 3 AN 0
        div5 R BOTH SAEM MOD OF n AN 5 AN 0

        BOTH OF div3 AN div5
        O RLY?
            YA RLY
                VISIBLE "FIZZBUZZ"
            MEBBE div3
                VISIBLE "FIZZ"
            MEBBE div5
                VISIBLE "BUZZ"
            NO WAI
                VISIBLE n
        OIC
    IM OUTTA YR fizzbuzz
KTHXBYE
```

```output
1
2
FIZZ
4
BUZZ
FIZZ
7
8
FIZZ
BUZZ
11
FIZZ
13
14
FIZZBUZZ
```

> **Note:** Variables `n`, `div3`, and `div5` are declared once before the loop and updated with `R` inside the body so they are never redeclared on subsequent iterations.

## 3. Factorial (Recursive & Iterative)

Demonstrates `HOW IZ I` functions, strict local parameter scope, `I IZ ... MKAY` recursion, and `IM IN YR` iteration:

```lolcode
HAI 1.2
    BTW Recursive factorial (n <= 1 returns 1)
    HOW IZ I fact_rec YR n
        BOTH SAEM n AN SMALLR OF n AN 1
        O RLY?
            YA RLY
                FOUND YR 1
        OIC
        I HAS A prev ITZ I IZ fact_rec YR DIFF OF n AN 1 MKAY
        FOUND YR PRODUKT OF n AN prev
    IF U SAY SO

    BTW Iterative factorial using UPPIN loop
    HOW IZ I fact_iter YR n
        I HAS A acc ITZ 1
        I HAS A i ITZ 0
        I HAS A step ITZ 0
        IM IN YR mult UPPIN YR i TIL BOTH SAEM i AN n
            step R SUM OF i AN 1
            acc R PRODUKT OF acc AN step
        IM OUTTA YR mult
        FOUND YR acc
    IF U SAY SO

    VISIBLE "5! (REC) = " I IZ fact_rec YR 5 MKAY
    VISIBLE "5! (ITER) = " I IZ fact_iter YR 5 MKAY
KTHXBYE
```

```output
5! (REC) = 120
5! (ITER) = 120
```

## 4. Fibonacci Sequence (First 10 Terms)

Demonstrates loop state updates with `R` and inline output formatting using `!`:

```lolcode
HAI 1.2
    I HAS A a ITZ 0
    I HAS A b ITZ 1
    I HAS A next ITZ 0
    I HAS A i ITZ 0

    IM IN YR fib UPPIN YR i TIL BOTH SAEM i AN 10
        VISIBLE a !
        DIFFRINT i AN 9
        O RLY?
            YA RLY
                VISIBLE " " !
        OIC
        next R SUM OF a AN b
        a R b
        b R next
    IM OUTTA YR fib
    VISIBLE ""
KTHXBYE
```

```output
0 1 1 2 3 5 8 13 21 34
```

## 5. Interactive Echo Loop

Demonstrates an unguarded `IM IN YR` loop exited with `GTFO` when the user types `"QUIT"`:

```lolcode
HAI 1.2
    I HAS A line ITZ A YARN
    VISIBLE "TYPE TEXT TO ECHO (OR 'QUIT' TO EXIT):"

    IM IN YR repl
        VISIBLE "> " !
        GIMMEH line
        BOTH SAEM line AN "QUIT"
        O RLY?
            YA RLY
                VISIBLE "KTHXBYE!"
                GTFO
            NO WAI
                VISIBLE "ECHO: " line
        OIC
    IM OUTTA YR repl
KTHXBYE
```

```output
TYPE TEXT TO ECHO (OR 'QUIT' TO EXIT):
> HAI LOLCODE
ECHO: HAI LOLCODE
> QUIT
KTHXBYE!
```

## 6. Simple Calculator (`WTF?` Switch)

Demonstrates `GIMMEH` input, `IS NOW A NUMBAR` in-place type casting, `WTF?` / `OMG` literal matching, `GTFO` break statements, `OMGWTF` default handling, and zero-division guarding:

```lolcode
HAI 1.2
    I HAS A op ITZ A YARN
    I HAS A lhs ITZ A YARN
    I HAS A rhs ITZ A YARN

    VISIBLE "OPERATOR (+, -, *, /): " !
    GIMMEH op
    VISIBLE "FIRST NUMBER: " !
    GIMMEH lhs
    VISIBLE "SECOND NUMBER: " !
    GIMMEH rhs

    lhs IS NOW A NUMBAR
    rhs IS NOW A NUMBAR

    op
    WTF?
        OMG "+"
            VISIBLE "RESULT: " SUM OF lhs AN rhs
            GTFO
        OMG "-"
            VISIBLE "RESULT: " DIFF OF lhs AN rhs
            GTFO
        OMG "*"
            VISIBLE "RESULT: " PRODUKT OF lhs AN rhs
            GTFO
        OMG "/"
            BOTH SAEM rhs AN 0.0
            O RLY?
                YA RLY
                    VISIBLE "ERROR: DIVISION BY ZERO"
                NO WAI
                    VISIBLE "RESULT: " QUOSHUNT OF lhs AN rhs
            OIC
            GTFO
        OMGWTF
            VISIBLE "UNKNOWN OPERATOR: " op
    OIC
KTHXBYE
```

```output
OPERATOR (+, -, *, /): /
FIRST NUMBER: 7
SECOND NUMBER: 2
RESULT: 3.50
```

> **Pitfall:** `OMG` labels in `WTF?` must be literals (`"+"`, `1`, `WIN`)—never variables or expressions—and each branch falls through to the next unless terminated by `GTFO`.

## Historical 1.0 File I/O (Pre-1.2)

> **Spec 1.2 vs 1.3:** The classic Wikipedia example below is from **LOLCODE 1.0 (2007)** and is **NOT valid LOLCODE 1.2 syntax**. It will not run in `lci` 1.2.

```lolcode
HAI
CAN HAS STDIO?
PLZ OPEN FILE "LOLCATS.TXT"?
    AWSUM THX
        VISIBLE FILE
    O NOES
        INVISIBLE "ERROR!"
KTHXBYE
```

In modern `lci`, core 1.2 programs do not include `PLZ OPEN FILE`, `AWSUM THX`, `O NOES`, or `INVISIBLE`. File I/O in `lci` is only available via the `STDIO` module (`OPEN`, `LUK`, `SCRIBBEL`, `CLOSE`) on the experimental `future` branch; see [lci Quirks & 1.3/Future Extensions](../reference/lci-extensions.html).
