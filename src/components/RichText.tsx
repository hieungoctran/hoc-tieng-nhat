import { Fragment } from 'react';

// Grammar notes markup: [日本語|romaji] shows the Japanese with its romaji right under it.
const TOKEN = /\[([^|\]]+)\|([^\]]+)\]/g;

export function RichLine({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    if (m.index > last) out.push(<Fragment key={last}>{text.slice(last, m.index)}</Fragment>);
    out.push(
      <span key={m.index} className="rj">
        <span className="jp">{m[1]}</span>
        <small>{m[2]}</small>
      </span>,
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(<Fragment key={last}>{text.slice(last)}</Fragment>);
  return <>{out}</>;
}

// One note: its first line is the idea, each following line ("\n") a sub-point; ✗ / ✓ lines are coloured.
export function RichNote({ text }: { text: string }) {
  const [head, ...rest] = text.split('\n');
  return (
    <>
      <div className="note-head"><RichLine text={head} /></div>
      {rest.map((l, i) => (
        <div key={i} className={`note-sub ${l.startsWith('✗') ? 'bad' : l.startsWith('✓') ? 'good' : ''}`}>
          <RichLine text={l} />
        </div>
      ))}
    </>
  );
}
