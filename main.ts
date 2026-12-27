// Balanced brackets checker — make.fun "First to pass" entry.
//
// Contract (from the bounty brief):
//   * Read the single input file /input/<id>.in, write /output/<id>.out.
//     grade-local's process driver hands the directories over as
//     MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR instead, so honour those
//     first and fall back to /input and /output.
//   * A line ends at an LF (0x0A) and nowhere else. Every line, the
//     last one included, ends with an LF; an empty last line therefore
//     shows up as two LFs in a row. No trimming, no splitlines: VT, FF,
//     U+0085, U+2028, U+2029, NUL and every other separator/control
//     character are ordinary line content.
//   * Only the six ASCII bytes ( ) [ ] { } count, wherever they stand —
//     inside quotes, after a backslash, in comments, tags or escapes.
//     Every other byte is ignored, which also disposes of UTF-8
//     multibyte sequences, BOMs, emoji and look-alike brackets from
//     other scripts: none of their bytes equals an ASCII bracket or LF,
//     so scanning raw bytes is exact and needs no decoding at all.
//   * A line is balanced when every opener is closed later on the same
//     line by the matching kind, closers in reverse opening order.
//     A line with no brackets (including the empty line) is balanced.
//   * Output is byte-exact: "true\n" or "false\n" per input line, in
//     order, nothing else.
//
// Method: one left-to-right pass over the file bytes with an explicit
// stack of expected closers. Iterative, so 10,800-deep nests cannot
// overflow any call stack; O(n) time, O(depth) extra memory, one read
// and one write for the whole file (500,000 lines / 12,000,000 bytes
// stay far inside the 3–10 second caps).

const fs = require("node:fs");
const path = require("node:path");

const LF = 0x0a;

// Expected closer for each opener byte; 0 for every other byte.
const CLOSER_FOR = new Uint8Array(256);
CLOSER_FOR[0x28] = 0x29; // ( -> )
CLOSER_FOR[0x5b] = 0x5d; // [ -> ]
CLOSER_FOR[0x7b] = 0x7d; // { -> }

// 1 for the three closer bytes, 0 elsewhere — a table lookup keeps the
// per-byte inner loop free of function calls on multi-megabyte inputs.
const IS_CLOSER = new Uint8Array(256);
IS_CLOSER[0x29] = 1; // )
IS_CLOSER[0x5d] = 1; // ]
IS_CLOSER[0x7d] = 1; // }

function verdicts(data) {
  const out = [];
  const stack = []; // expected closers, innermost last
  let failed = false; // current line already known unbalanced
  let sawByteOnLine = false;

  for (let i = 0; i < data.length; i++) {
    const byte = data[i];

    if (byte === LF) {
      out.push(!failed && stack.length === 0 ? "true\n" : "false\n");
      stack.length = 0;
      failed = false;
      sawByteOnLine = false;
      continue;
    }
    sawByteOnLine = true;
    if (failed) continue; // verdict settled; just find the line end

    const closer = CLOSER_FOR[byte];
    if (closer !== 0) {
      stack.push(closer);
    } else if (IS_CLOSER[byte] === 1) {
      if (stack.length === 0 || stack.pop() !== byte) failed = true;
    }
    // Every other byte is ignored entirely.
  }

  // The brief guarantees a trailing LF, so this only fires on a final
  // unterminated line; count it as a line rather than dropping it.
  if (sawByteOnLine) {
    out.push(!failed && stack.length === 0 ? "true\n" : "false\n");
  }
  return out.join("");
}

function main() {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

  const names = fs
    .readdirSync(inputDir)
    .filter((name) => name.endsWith(".in"))
    .sort();
  if (names.length === 0) throw new Error("no .in file in input directory");
  const inputName = names[0];
  const outputName = inputName.slice(0, -".in".length) + ".out";

  const data = fs.readFileSync(path.join(inputDir, inputName));
  const answer = verdicts(data);

  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(path.join(outputDir, outputName), answer, "utf8");
}

main();
