// Reverse the lines of a file, byte for byte.
// Only LF (0x0A) ends a line; every other byte belongs to its line,
// including CR, BOM bytes, NUL and leading/trailing blanks.
const fs = require("node:fs");
const path = require("node:path");

const names = fs.readdirSync("/input");
let inputName = null;
for (const name of names) {
  if (name.endsWith(".in")) { inputName = name; break; }
}
if (inputName === null) inputName = names[0];
const id = inputName.slice(0, -3);
const data = fs.readFileSync(path.join("/input", inputName));

let out;
if (data.length === 0) {
  out = Buffer.alloc(0);
} else {
  // Line starts in a preallocated typed array (at most 1,000,000 lines),
  // found with native indexOf scans instead of a per-byte JS loop.
  const starts = new Int32Array(1000001);
  starts[0] = 0;
  let lineCount = 1;
  let from = 0;
  for (;;) {
    const nl = data.indexOf(10, from);
    if (nl === -1 || nl + 1 >= data.length) break;
    starts[lineCount++] = nl + 1;
    from = nl + 1;
  }
  const endsWithLf = data[data.length - 1] === 10;
  out = Buffer.allocUnsafe(endsWithLf ? data.length : data.length + 1);
  let pos = 0;
  for (let k = lineCount - 1; k >= 0; k--) {
    const start = starts[k];
    let end;
    if (k + 1 < lineCount) end = starts[k + 1] - 1;
    else end = endsWithLf ? data.length - 1 : data.length;
    data.copy(out, pos, start, end);
    pos += end - start;
    out[pos++] = 10;
  }
}
fs.writeFileSync(path.join("/output", id + ".out"), out);
