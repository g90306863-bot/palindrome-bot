import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';

function longestPalindromeLength(bytes: Buffer, start: number, end: number): number {
  const n = end - start;
  if (n === 0) return 0;

  const odd = new Int32Array(n);
  let left = 0;
  let right = -1;
  let longest = 1;

  for (let i = 0; i < n; i++) {
    let radius = i > right ? 1 : Math.min(odd[left + right - i], right - i + 1);
    while (i - radius >= 0 && i + radius < n &&
      bytes[start + i - radius] === bytes[start + i + radius]) radius++;
    odd[i] = radius;
    longest = Math.max(longest, 2 * radius - 1);
    if (longest === n) return n;
    if (i + radius - 1 > right) {
      left = i - radius + 1;
      right = i + radius - 1;
    }
  }

  const even = new Int32Array(n);
  left = 0;
  right = -1;
  for (let i = 0; i < n; i++) {
    let radius = i > right ? 0 : Math.min(even[left + right - i + 1], right - i + 1);
    while (i - radius - 1 >= 0 && i + radius < n &&
      bytes[start + i - radius - 1] === bytes[start + i + radius]) radius++;
    even[i] = radius;
    longest = Math.max(longest, 2 * radius);
    if (longest === n) return n;
    if (i + radius - 1 > right) {
      left = i - radius;
      right = i + radius - 1;
    }
  }

  return longest;
}

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const files = await readdir(inputDir);
if (files.length !== 1) throw new Error(`Expected one input file in ${inputDir}`);

const inputName = files[0];
const data = await readFile(join(inputDir, inputName));
const answers: number[] = [];
let lineStart = 0;
for (let i = 0; i < data.length; i++) {
  if (data[i] === 0x0a) {
    answers.push(longestPalindromeLength(data, lineStart, i));
    lineStart = i + 1;
  }
}
if (lineStart < data.length) {
  answers.push(longestPalindromeLength(data, lineStart, data.length));
}

await mkdir(outputDir, { recursive: true });
const outputName = basename(inputName).replace(/\.in$/, '.out');
await writeFile(join(outputDir, outputName), answers.map(String).join('\n') + (answers.length ? '\n' : ''));
