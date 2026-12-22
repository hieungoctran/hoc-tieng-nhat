import type { ReactNode } from 'react';
import { PIC_H, PIC_W } from '../data/pictures';

// "Khu rừng bên sông": every nameable thing is drawn around (0,0) and placed by PictureGame at its spot in pictures.json.
const Eye = ({ x, y, r = 1.7 }: { x: number; y: number; r?: number }) => (
  <><circle cx={x} cy={y} r={r} fill="#2b2430" /><circle cx={x + r * 0.35} cy={y - r * 0.4} r={r * 0.35} fill="#fff" /></>
);
const ring = (n: number, f: (deg: number) => ReactNode) => Array.from({ length: n }, (_, i) => f((360 / n) * i));

export function ForestBackdrop() {
  const pine = (x: number, y: number, s: number, c: string) => (
    <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-3" y="-6" width="6" height="12" fill="#7a5238" />
      <path d="M0-62L17-32H8L22-5H-22L-8-32H-17Z" fill={c} /><path d="M0-62L17-32H8L22-5H0Z" fill="#000" opacity=".08" />
    </g>
  );
  const tuft = (x: number, y: number, c = '#4f9a4a') => <path key={`t${x}-${y}`} d={`M${x} ${y}q-3-5-5-7M${x} ${y}q0-6 0-9M${x} ${y}q3-5 5-7`} stroke={c} strokeWidth="1.6" fill="none" strokeLinecap="round" />;
  return (
    <>
      <defs>
        <linearGradient id="fa-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fd3f4" /><stop offset="1" stopColor="#e6f7ee" /></linearGradient>
        <linearGradient id="fa-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6cc8ea" /><stop offset="1" stopColor="#3a97cf" /></linearGradient>
      </defs>
      <rect width={PIC_W} height={PIC_H} fill="url(#fa-sky)" />
      <path d="M-10 132Q50 92 120 118T250 108T370 122V260H-10Z" fill="#b5dcae" />
      {[[14, 134, .75], [92, 136, .7], [168, 134, .8], [196, 130, .65], [240, 132, .85], [268, 134, .7], [350, 138, .8]].map(([x, y, s]) => pine(x, y, s, '#79b98a'))}
      <path d="M-10 146Q70 122 170 142T370 136V310H-10Z" fill="#8ecb74" />
      {[[92, 158, .85], [176, 156, .95], [252, 160, 1]].map(([x, y, s]) => pine(x, y, s, '#4f9d69'))}
      <path d="M-10 214Q80 192 190 212T370 206V320H-10Z" fill="#7cbf62" />
      {/* the owl's tree */}
      <path d="M334 236q6-60-2-128h22q-2 74 8 128z" fill="#8a5f41" /><path d="M338 156Q306 146 276 152" stroke="#8a5f41" strokeWidth="7" fill="none" strokeLinecap="round" />
      <g fill="#3f8f57"><circle cx="350" cy="84" r="27" /><circle cx="324" cy="78" r="18" /><circle cx="356" cy="112" r="17" /></g><circle cx="342" cy="76" r="15" fill="#57a86c" />
      {tuft(20, 236)}{tuft(140, 226)}{tuft(222, 258)}{tuft(58, 268)}{tuft(304, 262)}{tuft(140, 272)}
      {/* far bank, water, near bank */}
      <path d="M-10 288Q70 268 160 286T370 278V380H-10Z" fill="#e8d59d" />
      <path d="M-10 294Q70 274 160 292T370 284V390H-10Z" fill="url(#fa-water)" />
      <g stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".55" fill="none">
        <path d="M168 308q8-4 16 0t16 0" /><path d="M210 336q8-4 16 0t16 0" /><path d="M14 352q8-4 16 0t16 0" /><path d="M322 354q8-4 16 0" /><path d="M94 350q8-4 16 0" /><path d="M224 304q6-3 12 0" />
      </g>
      <path d="M-10 370Q90 350 190 366T370 360V470H-10Z" fill="#e8d59d" />
      <path d="M-10 376Q90 356 190 372T370 366V470H-10Z" fill="#74ba58" /><path d="M-10 424Q90 408 200 424T370 416V470H-10Z" fill="#62a94b" />
      {tuft(90, 392, '#458f3d')}{tuft(176, 432, '#3c8236')}{tuft(250, 418, '#3c8236')}{tuft(350, 392, '#458f3d')}{tuft(84, 446, '#3c8236')}{tuft(232, 446, '#3c8236')}
    </>
  );
}

const TULIP = (x: number, y: number, c: string, d: string) => (
  <g key={x} transform={`translate(${x} ${y})`}>
    <path d={`M0 8Q1 ${22 - y / 2} 0 ${26 - y}`} stroke="#3f8a3b" strokeWidth="2.4" fill="none" /><path d={`M0 ${24 - y}q-9-3-10-15q9 4 10 15zM0 ${24 - y}q8-3 9-13q-8 4-9 13z`} fill="#4c9c45" />
    <path d="M-8-7Q-9 9 0 9T8-7L4-2L0-9L-4-2Z" fill={c} /><path d="M0-9L4-2L8-7Q9 9 0 9Z" fill={d} />
  </g>
);
const ROSE = (x: number, y: number, s: number) => (
  <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
    {ring(5, (a) => <circle key={a} cx="0" cy="-5.5" r="6" fill="#e2486b" transform={`rotate(${a})`} />)}
    <circle r="6.5" fill="#c92f55" /><path d="M-3.5 1q0-5 4-4.500t3 4.500t-4 2.500t-1-3.500" stroke="#ffb3c4" strokeWidth="1.3" fill="none" strokeLinecap="round" />
  </g>
);

export const FOREST_ART: Record<string, ReactNode> = {
  sun: <>{ring(10, (a) => <path key={a} d="M-3.500-19L0-27L3.500-19Z" fill="#ffc83d" transform={`rotate(${a})`} />)}<circle r="17" fill="#ffd95a" /><circle cx="-4" cy="-4" r="9" fill="#ffe894" opacity=".7" /></>,
  cloud: <><g fill="#fff"><circle cx="-17" cy="4" r="12" /><circle cx="-2" cy="-5" r="16" /><circle cx="17" cy="3" r="13" /><rect x="-28" y="3" width="57" height="13" rx="6.500" /></g><path d="M-22 16h44q7 0 8-6q-28 6-60 0q1 6 8 6z" fill="#d5e8f3" /></>,
  bird: <><path d="M-10 2L-24 7L-22-2Z" fill="#2f6fc4" /><ellipse rx="13" ry="9" fill="#4a90e2" /><path d="M-6 3Q2 11 10 4Q2 9-6 3Z" fill="#dcecff" /><circle cx="12" cy="-6" r="7.500" fill="#4a90e2" /><path d="M18-8L25-5L18-3Z" fill="#ffb02e" /><Eye x={13.500} y={-7} /><path d="M3-2Q-4-22-16-19Q-14-6-6 1Z" fill="#2f6fc4" /></>,
  mountain: <><path d="M-62 52L-6-46Q0-52 6-46L62 52Z" fill="#7f9bb8" /><path d="M0-50Q4-50 6-46L62 52H14Z" fill="#6a87a6" /><path d="M-20-22L-6-46Q0-52 6-46L20-22L11-27L4-17L-4-27L-11-18Z" fill="#fff" /></>,
  owl: <><path d="M-15-16L-13-26L-4-19ZM15-16L13-26L4-19Z" fill="#7b5638" /><ellipse cy="3" rx="16" ry="21" fill="#946a47" /><ellipse cy="9" rx="10" ry="13" fill="#e9d3b0" /><path d="M-6 5l2 3l2-3M2 5l2 3l2-3M-2 12l2 3l2-3" stroke="#a77c55" strokeWidth="1.400" fill="none" /><path d="M-16-2Q-21 12-10 20Q-13 6-16-2ZM16-2Q21 12 10 20Q13 6 16-2Z" fill="#7b5638" /><circle cx="-6.500" cy="-8" r="7" fill="#fff5df" /><circle cx="6.500" cy="-8" r="7" fill="#fff5df" /><Eye x={-6} y={-8} r={3.200} /><Eye x={6} y={-8} r={3.200} /><path d="M-2.500-4H2.500L0 1Z" fill="#ffb02e" /><path d="M-6 23v4M-3 23v4M3 23v4M6 23v4" stroke="#ffb02e" strokeWidth="2" strokeLinecap="round" /></>,
  sakura: <><path d="M-6 50Q-1 26-3 6L4 6Q3 28 9 50Z" fill="#7a5040" /><path d="M0 20Q-12 10-20-2M2 16Q14 6 20-6" stroke="#7a5040" strokeWidth="4" fill="none" strokeLinecap="round" /><g fill="#f7a8c4"><circle cx="-22" cy="-6" r="17" /><circle cx="22" cy="-8" r="17" /><circle cx="0" cy="-22" r="21" /><circle cx="0" cy="-2" r="16" /></g><g fill="#fbc9db"><circle cx="-20" cy="-13" r="9" /><circle cx="4" cy="-29" r="11" /><circle cx="25" cy="-13" r="8" /></g>{[[-26, 0], [-8, -14], [10, -4], [24, 0], [14, -26], [-12, -32]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}>{ring(5, (a) => <ellipse key={a} cy="-2.700" rx="1.900" ry="2.700" fill="#fff" transform={`rotate(${a})`} />)}<circle r="1.200" fill="#e2658f" /></g>)}<g fill="#f7a8c4"><ellipse cx="-24" cy="36" rx="2.500" ry="1.500" /><ellipse cx="22" cy="30" rx="2.500" ry="1.500" /><ellipse cx="18" cy="46" rx="2.500" ry="1.500" /></g></>,
  deer: <><path d="M13-16Q10-26 3-29M9-23l-7 1M17-17Q20-27 27-28M20-23l7 2" stroke="#8a6242" strokeWidth="2.200" fill="none" strokeLinecap="round" /><g fill="#b57f4f"><rect x="-17" y="10" width="4.500" height="22" rx="2" /><rect x="7" y="10" width="4.500" height="22" rx="2" /></g><g fill="#cc9560"><rect x="-11" y="10" width="4.500" height="23" rx="2" /><rect x="1" y="10" width="4.500" height="23" rx="2" /><ellipse cx="-3" cy="5" rx="17" ry="10.500" /><path d="M4 8L9-11L19-9L14 8Z" /><ellipse cx="16" cy="-12" rx="8" ry="7" /><ellipse cx="22" cy="-9" rx="5.500" ry="4" /><path d="M10-15L1-19Q3-11 10-11Z" /></g><circle cx="26.500" cy="-10" r="1.700" fill="#2b2430" /><Eye x={17} y={-13.500} /><path d="M-19 1q-6 0-5 6q5 1 6-2z" fill="#fff" /><g fill="#f8e6cd"><circle cx="-11" cy="0" r="1.800" /><circle cx="-5" cy="3" r="1.800" /><circle cx="-12" cy="7" r="1.800" /><circle cx="1" cy="0" r="1.800" /></g></>,
  bear: <><circle cx="-13" cy="-25" r="6.500" fill="#7c5236" /><circle cx="13" cy="-25" r="6.500" fill="#7c5236" /><circle cx="-13" cy="-25" r="3.200" fill="#c79a76" /><circle cx="13" cy="-25" r="3.200" fill="#c79a76" /><ellipse cy="14" rx="21" ry="18" fill="#7c5236" /><ellipse cy="17" rx="12" ry="12" fill="#a87a56" /><ellipse cx="-13" cy="30" rx="8" ry="5" fill="#694328" /><ellipse cx="13" cy="30" rx="8" ry="5" fill="#694328" /><path d="M-19 6q-9 8-4 15M19 6q9 8 4 15" stroke="#694328" strokeWidth="7" fill="none" strokeLinecap="round" /><circle cy="-12" r="17.500" fill="#8c6041" /><ellipse cy="-6" rx="8.500" ry="6.500" fill="#e3c3a0" /><ellipse cy="-9" rx="3.400" ry="2.400" fill="#2b2430" /><path d="M0-7v3q-3 3-5 0M0-4q3 3 5 0" stroke="#2b2430" strokeWidth="1.200" fill="none" strokeLinecap="round" /><Eye x={-7} y={-14} r={2} /><Eye x={7} y={-14} r={2} /></>,
  squirrel: <><path d="M-6 20Q-26 18-23-4Q-20-24-6-21Q4-17-3-9Q-12-7-9 2Q-8 10-2 14Z" fill="#a5542b" /><path d="M-9 14Q-19 10-18-4Q-16-16-8-17" stroke="#d98a55" strokeWidth="3" fill="none" strokeLinecap="round" /><ellipse cx="5" cy="11" rx="11" ry="12" fill="#c0693a" /><ellipse cx="8" cy="12" rx="6" ry="9" fill="#f6dcc0" /><path d="M5-14L6-23L12-15Z" fill="#a5542b" /><circle cx="10" cy="-7" r="9.500" fill="#c0693a" /><ellipse cx="14" cy="-4" rx="5" ry="4" fill="#f6dcc0" /><Eye x={11.500} y={-8.500} /><circle cx="18" cy="-5" r="1.500" fill="#2b2430" /><path d="M13 6h8q0 7-4 8q-4-1-4-8z" fill="#c98f4e" /><path d="M12 6q5-5 10 0z" fill="#7a5238" /><path d="M6 6q4 3 8 2" stroke="#a5542b" strokeWidth="3.600" strokeLinecap="round" fill="none" /></>,
  fox: <><path d="M8 18Q30 20 27-2Q25-9 21-5Q18 8 4 12Z" fill="#ee7f33" /><path d="M27-2Q25-10 20-4Q19 0 18 3Q24 4 27-2Z" fill="#fff" /><path d="M-15 22Q-15-2-2-4Q12-2 12 22Z" fill="#ee7f33" /><path d="M-8 22Q-8 6-2 4Q5 6 5 22Z" fill="#fff" /><path d="M-19-10L-17-26L-7-18ZM15-10L13-26L3-18Z" fill="#ee7f33" /><path d="M-16-14L-15.500-21L-10-17ZM12-14L11.500-21L6-17Z" fill="#5a3427" /><path d="M-20-10Q-2-26 16-10Q10 4-2 7Q-14 4-20-10Z" fill="#ee7f33" /><path d="M-20-10Q-10-9-2 0Q6-9 16-10Q10 4-2 7Q-14 4-20-10Z" fill="#fff" /><circle cx="-2" cy="5" r="2.500" fill="#2b2430" /><Eye x={-9} y={-7} r={1.900} /><Eye x={5} y={-7} r={1.900} /></>,
  rabbit: <><g fill="#fbf7f2"><ellipse cx="-6" cy="-20" rx="4.500" ry="12" transform="rotate(-8 -6 -20)" /><ellipse cx="6" cy="-20" rx="4.500" ry="12" transform="rotate(8 6 -20)" /></g><g fill="#f6b3bf"><ellipse cx="-6" cy="-19" rx="2" ry="8" transform="rotate(-8 -6 -19)" /><ellipse cx="6" cy="-19" rx="2" ry="8" transform="rotate(8 6 -19)" /></g><circle cx="15" cy="17" r="5" fill="#fff" /><ellipse cy="14" rx="14" ry="12.500" fill="#f1ebe3" /><ellipse cx="-7" cy="25" rx="6" ry="3.200" fill="#fbf7f2" /><ellipse cx="7" cy="25" rx="6" ry="3.200" fill="#fbf7f2" /><circle cy="-3" r="12.500" fill="#fbf7f2" /><Eye x={-5} y={-4} /><Eye x={5} y={-4} /><path d="M-2 0h4L0 2.500Z" fill="#ef8097" /><path d="M0 2.500v2M-9 1h-6M9 1h6" stroke="#b9aca4" strokeWidth="1" strokeLinecap="round" /><circle cx="-8" cy="1" r="2" fill="#fbd3da" /><circle cx="8" cy="1" r="2" fill="#fbd3da" /></>,
  mushroom: <><path d="M-6-1Q-8 18-6 20H8Q9 16 6-1Z" fill="#fbeed8" /><path d="M-20 1Q-18-21 0-21T20 1Q10 6 0 6T-20 1Z" fill="#e5484d" /><path d="M-18 1Q0 9 18 1Q10 6 0 6T-18 1Z" fill="#b93137" /><g fill="#fff"><circle cx="-9" cy="-7" r="3.600" /><circle cx="3" cy="-14" r="3.300" /><circle cx="11" cy="-4" r="3" /></g><path d="M13 9q-1 9 0 11h6q1-5 0-11z" fill="#fbeed8" /><path d="M8 10q1-9 8-9t8 9q-8 3-16 0z" fill="#f08a3c" /></>,
  river: null,
  frog: <><ellipse cy="14" rx="25" ry="7.500" fill="#2f8f5b" /><path d="M0 14L22 9L24 17Z" fill="#4fb4de" /><ellipse cx="-13" cy="9" rx="7" ry="6" fill="#4fa63f" /><ellipse cx="13" cy="9" rx="7" ry="6" fill="#4fa63f" /><ellipse cy="3" rx="16" ry="12" fill="#6cc455" /><ellipse cy="8" rx="10" ry="6" fill="#dff3c4" /><circle cx="-8" cy="-9" r="6" fill="#6cc455" /><circle cx="8" cy="-9" r="6" fill="#6cc455" /><circle cx="-8" cy="-9" r="4" fill="#fff" /><circle cx="8" cy="-9" r="4" fill="#fff" /><Eye x={-8} y={-9} r={2.200} /><Eye x={8} y={-9} r={2.200} /><path d="M-8 0Q0 6 8 0" stroke="#2f6d2a" strokeWidth="1.500" fill="none" strokeLinecap="round" /></>,
  duck: <><path d="M-20 0Q-26-6-25-12Q-16-6-8-5Q2-3 4-9L15-8Q18 16-3 16Q-19 15-20 0Z" fill="#fff" /><path d="M-13 2Q-3 12 6 2Q-2-3-13 2Z" fill="#dfe8ee" /><circle cx="9" cy="-13" r="8.500" fill="#fff" /><path d="M16-15Q25-14 25-10Q20-8 15-9Z" fill="#ff9a2e" /><Eye x={11} y={-15} /><path d="M-26 15q6-4 12 0t12 0t12 0t10 0" stroke="#fff" strokeWidth="2" fill="none" opacity=".8" strokeLinecap="round" /></>,
  fish: <><path d="M-24 18q6-5 12 0t12 0t12 0t10 0" stroke="#fff" strokeWidth="2.400" fill="none" strokeLinecap="round" /><g transform="rotate(-24)"><path d="M-12 0L-26-9Q-22 0-26 9Z" fill="#f0622d" /><path d="M-3-9Q3-18 10-9Z" fill="#f0622d" /><path d="M-15 0Q-3-14 12-9Q23-4 23 0Q23 4 12 9Q-3 14-15 0Z" fill="#ff8a3d" /><path d="M4-10Q9 0 4 10M-3-9Q2 0-3 9" stroke="#fff" strokeWidth="2.600" fill="none" /><path d="M-1 3q-2 7-8 8q1-6 3-9z" fill="#f0622d" /><Eye x={15} y={-2.500} r={2.100} /></g><g fill="#dff4ff"><circle cx="-20" cy="6" r="2.200" /><circle cx="22" cy="11" r="1.800" /><circle cx="-14" cy="-10" r="1.500" /></g></>,
  sunflower: <><path d="M0-6Q2 18 0 38" stroke="#3f8a3b" strokeWidth="3.600" fill="none" /><path d="M1 22Q-17 20-19 9Q-4 8 1 22ZM1 28Q17 26 20 14Q5 14 1 28Z" fill="#4c9c45" /><g transform="translate(0 -12)">{ring(14, (a) => <ellipse key={a} cy="-15" rx="4.200" ry="8" fill={a % 50 < 26 ? '#ffc21f' : '#ffd449'} transform={`rotate(${a})`} />)}<circle r="10.500" fill="#7a4a24" /><g fill="#a36a38">{ring(8, (a) => <circle key={a} cy="-6" r="1.300" transform={`rotate(${a})`} />)}<circle r="1.600" /></g></g></>,
  tulip: <>{TULIP(-18, -4, '#ff6b6b', '#ea4f55')}{TULIP(18, -3, '#ffb52e', '#f29a12')}{TULIP(0, -12, '#c56be0', '#a84fc6')}</>,
  butterfly: <g transform="rotate(12)"><g fill="#8b5cf6"><path d="M0-2Q-9-22-20-15Q-24-3-2 1Z" /><path d="M0-2Q9-22 20-15Q24-3 2 1Z" /></g><g fill="#b794ff"><path d="M-1 0Q-19 1-15 12Q-7 18 0 4Z" /><path d="M1 0Q19 1 15 12Q7 18 0 4Z" /></g><g fill="#ffe27a"><circle cx="-13" cy="-10" r="2.500" /><circle cx="13" cy="-10" r="2.500" /><circle cx="-10" cy="7" r="1.800" /><circle cx="10" cy="7" r="1.800" /></g><ellipse cy="1" rx="2" ry="9" fill="#3b2a55" /><path d="M0-7Q-2-14-6-16M0-7Q2-14 6-16" stroke="#3b2a55" strokeWidth="1.300" fill="none" strokeLinecap="round" /></g>,
  rose: <><path d="M-30 26Q-32 4-14 4Q0-6 14 4Q33 4 30 26Q0 34-30 26Z" fill="#3f8a3b" /><g fill="#55a64c"><ellipse cx="-20" cy="16" rx="6" ry="3.500" transform="rotate(-30 -20 16)" /><ellipse cx="6" cy="20" rx="6" ry="3.500" transform="rotate(25 6 20)" /><ellipse cx="23" cy="15" rx="6" ry="3.500" transform="rotate(35 23 15)" /><ellipse cx="-6" cy="24" rx="6" ry="3.500" transform="rotate(-15 -6 24)" /></g>{ROSE(-17, 0, .95)}{ROSE(17, 1, .95)}{ROSE(0, -13, 1.150)}{ROSE(-1, 11, .8)}</>,
};
