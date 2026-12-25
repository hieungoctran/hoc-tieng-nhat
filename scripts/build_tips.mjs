// Notes for the JLPT words: scripts/n5-tips/*.txt and scripts/n4-tips/*.txt hold "number|explanation|memory trick", one line per word.
// Run `node scripts/build_tips.mjs` after editing them; it checks every line and writes src/data/n5Tips.json and n4Tips.json.
import fs from 'node:fs';
const lessons = JSON.parse(fs.readFileSync('src/data/exam.json', 'utf8'));
for (const level of ['n5', 'n4']) {
  const words = lessons.filter((l) => l.level === level).flatMap((l) => l.words);
  const out = {}, bad = [];
  for (const f of fs.readdirSync(`scripts/${level}-tips`).filter((x) => x.endsWith('.txt')).sort()) {
    for (const line of fs.readFileSync(`scripts/${level}-tips/${f}`, 'utf8').split(/\r?\n/).filter(Boolean)) {
      const [n, note, trick, ...rest] = line.split('|').map((x) => x.trim());
      const id = `${level}-${n.padStart(3, '0')}`;
      if (!note || !trick || rest.length || out[id] || !words.some((w) => w.id === id)) bad.push(line);
      out[id] = [note, trick];
    }
  }
  const missing = words.filter((w) => !out[w.id]).map((w) => w.id);
  if (bad.length || missing.length) { console.error(level, { bad, missing }); process.exit(1); }
  fs.writeFileSync(`src/data/${level}Tips.json`, JSON.stringify(out));
  console.log(`${level}: ${Object.keys(out).length} words, ${fs.statSync(`src/data/${level}Tips.json`).size} bytes`);
}
