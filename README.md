# First to Pass: Balanced Brackets Checker

[![make.fun · u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc/hanaich/makefun-balanced-brackets/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc/hanaich/makefun-balanced-brackets/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc)

For each line of the input file, say whether its brackets are balanced and
properly nested: one lowercase `true` or `false` per line, in order.

## Rules the implementation follows

- Only the six ASCII characters `( ) [ ] { }` count, wherever they stand —
  inside quotation marks, after a backslash, in comments, tags or escapes.
  Every other character is ignored entirely, including angle brackets,
  look-alike brackets from other scripts, emoji, a byte-order mark and NUL.
- A line ends at an LF and nowhere else: vertical tab, form feed, U+0085,
  U+2028, U+2029 and other separators are ordinary line content. Empty lines
  count wherever they stand, first and last included; nothing is trimmed.
- A line is balanced when every opener is closed later on the same line by
  the matching kind, in reverse opening order. A line with no brackets —
  the empty line included — is balanced.
- Output is byte-exact: `true\n` or `false\n` per input line, nothing else.

## How it works

`main.ts` (plain JavaScript, Node.js 22) makes a single left-to-right pass
over the raw file bytes with an explicit stack of expected closers. Working
on bytes is exact here: no byte of a UTF-8 multibyte sequence, BOM or emoji
equals an ASCII bracket or LF, so no decoding is needed and nothing can be
mis-split. The scan is iterative, so nests 10,800 brackets deep cannot
overflow a call stack, and it does one read and one write for the whole
file, so 500,000 lines / 12,000,000 bytes stay far inside the time caps.
Once a line is known unbalanced, the scan skips straight to its LF.

## Run

```sh
node main.ts
```

Reads the single `/input/<id>.in` file and writes `/output/<id>.out`.
When `MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR` are set (make.fun's
grade-local process driver), those directories are used instead.
