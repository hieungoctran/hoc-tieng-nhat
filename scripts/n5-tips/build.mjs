// Notes for the N5 words: 1.txt .. 4.txt hold "number|explanation|memory trick", one line per word.
// Run `node scripts/n5-tips/build.mjs` after editing them; it checks every line and writes src/data/n5Tips.json.
import fs from 'node:fs';
const words = JSON.parse(fs.readFileSync('src/data/exam.json')).filter((l) => l.level === 'n5').flatMap((l) => l.words);
const out = {}, bad = [];
for (const f of [1, 2, 3, 4]) {
  for (const line of fs.readFileSync(`scripts/n5-tips/${f}.txt`, 'utf8').split(/\r?\n/).filter(Boolean)) {
    const [n, note, trick, ...rest] = line.split('|').map((x) => x.trim());
    const id = `n5-${n.padStart(3, '0')}`;
    if (!note || !trick || rest.length || out[id] || !words.some((w) => w.id === id)) bad.push(line);
    out[id] = [note, trick];
  }
}
const missing = words.filter((w) => !out[w.id]).map((w) => w.id);
if (bad.length || missing.length) { console.error({ bad, missing }); process.exit(1); }
fs.writeFileSync('src/data/n5Tips.json', JSON.stringify(out));
console.log(`${Object.keys(out).length} words, ${fs.statSync('src/data/n5Tips.json').size} bytes`);
