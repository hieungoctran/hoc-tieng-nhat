import type { ReactNode } from 'react';
import { RARITY, type StickerItem, type StickerSet } from '../data/stickers';
import { STICKER_ART } from './StickerArt';

// Every sticker set is one picture: found stickers sit in their place, missing ones are shadows.
const W = 360, H = 330;
const stars = (list: number[][]) => list.map(([x, y, r]) => <circle key={`${x},${y}`} cx={x} cy={y} r={r} fill="#fff" opacity=".8" />);
const pine = (x: number, y: number, k: number, c: string) => <path key={`${x},${y}`} transform={`translate(${x} ${y}) scale(${k})`} d="M0-60L18-28H10L24-4H14L30 20H-30L-14-4H-24L-10-28H-18Z" fill={c} />;
const blossom = (x: number, y: number, k = 1) => <g key={`${x},${y}`} transform={`translate(${x} ${y}) scale(${k})`}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cy="-4" r="3.600" fill="#ffb7c9" transform={`rotate(${a})`} />)}<circle r="2" fill="#ff7fa3" /></g>;

const BACKDROP: Record<string, ReactNode> = {
  // a street-food stall in the evening
  food: <>
    <rect width={W} height={H} fill="#5b3420" />
    <rect y="58" width={W} height="196" fill="#f3d3a0" />
    <g stroke="#e4bf87" strokeWidth="2">{[45, 90, 135, 180, 225, 270, 315].map((x) => <path key={x} d={`M${x} 58V254`} />)}</g>
    <rect y="146" width={W} height="13" fill="#9a5b32" /><rect y="159" width={W} height="4" fill="#6f3d1e" />
    <rect y="258" width={W} height="16" fill="#c98549" /><rect y="274" width={W} height="56" fill="#8a4c27" />
    <g stroke="#6f3a1b" strokeWidth="2">{[60, 120, 180, 240, 300].map((x) => <path key={x} d={`M${x} 274V330`} />)}</g>
    <rect width={W} height="12" fill="#3c2112" />
    {['や', 'た', 'い', 'め', 'し'].map((t, i) => <g key={t}><path d={`M${i * 72 + 2} 10H${i * 72 + 70}V50Q${i * 72 + 36} 58 ${i * 72 + 2} 50Z`} fill={i % 2 ? '#d63a3f' : '#c22a30'} /><text x={i * 72 + 36} y="41" textAnchor="middle" fontSize="25" fontWeight="900" fill="#fff" fontFamily="var(--jp)">{t}</text></g>)}
  </>,
  // summer festival night
  festival: <>
    <rect width={W} height={H} fill="#27305f" /><rect y="120" width={W} height="100" fill="#3b3f78" />
    {stars([[30, 22, 1.4], [82, 60, 1], [120, 18, 1.6], [216, 26, 1], [250, 70, 1.4], [330, 18, 1.4], [300, 48, 1], [160, 84, 1]])}
    <path d="M0 190Q90 150 180 178T360 168V330H0Z" fill="#234a4a" />
    <path d="M0 226Q180 200 360 226V330H0Z" fill="#3d6b4a" />
    <path d="M130 212L230 212L330 330H30Z" fill="#c9b58e" /><path d="M118 236H243M96 262H265M70 292H291" stroke="#a89470" strokeWidth="3" />
    <path d="M0 98Q90 132 180 100T360 98" stroke="#1a1f42" strokeWidth="2" fill="none" />
    {[[40, 110], [92, 115], [140, 109], [226, 104], [274, 112], [322, 106]].map(([x, y], i) => <g key={x}><ellipse cx={x} cy={y + 10} rx="8" ry="9.500" fill={i % 2 ? '#ffce5c' : '#ff7a5c'} /><rect x={x - 4} y={y - 1} width="8" height="3" fill="#1a1f42" /></g>)}
  </>,
  // misty forest where spirits come out
  yokai: <>
    <rect width={W} height={H} fill="#2b2550" /><circle cx="180" cy="86" r="66" fill="#fbe9a9" /><circle cx="180" cy="86" r="80" fill="#fbe9a9" opacity=".15" />
    {stars([[24, 30, 1.4], [70, 18, 1], [300, 24, 1.5], [338, 62, 1], [274, 58, 1]])}
    {[[14, 150, 1.5], [70, 162, 1.2], [292, 160, 1.3], [346, 150, 1.6]].map(([x, y, k]) => pine(x, y, k, '#1e2d4a'))}
    <path d="M0 178Q100 150 190 176T360 166V330H0Z" fill="#2c4a52" />
    <path d="M0 218Q120 196 230 220T360 212V330H0Z" fill="#38614f" />
    <ellipse cx="84" cy="300" rx="82" ry="25" fill="#3f86a8" /><path d="M30 298q10-5 20 0M100 310q10-5 20 0" stroke="#9fd6ea" strokeWidth="2" fill="none" />
    <path d="M250 214Q300 200 360 208V262Q300 238 250 214Z" fill="#e6f1fb" opacity=".85" />
    <g fill="#fff" opacity=".12"><rect x="-20" y="190" width="220" height="14" rx="7" /><rect x="170" y="236" width="220" height="14" rx="7" /></g>
    <g fill="#7cf0ff" opacity=".85"><circle cx="150" cy="190" r="3" /><circle cx="206" cy="204" r="2.500" /><circle cx="332" cy="190" r="3" /></g>
  </>,
  // a little tour of Japan
  place: <>
    <rect width={W} height={H} fill="#a5dbf5" />
    <g fill="#fff"><path d="M20 48q6-16 24-10q12-12 24 2q14-2 14 10H20z" /><path d="M270 34q6-12 20-8q10-10 20 2q12-2 12 8h-52z" /></g>
    <path d="M0 130Q60 92 130 122T260 112T360 124V330H0Z" fill="#8fc99a" />
    <path d="M0 176Q100 144 200 170T360 160V330H0Z" fill="#7cc062" />
    <path d="M262 126Q310 100 360 116V178Q300 176 262 126Z" fill="#f4f9ff" />
    <path d="M0 246Q100 222 190 246T360 236V330H0Z" fill="#a6d97c" />
    <path d="M-5 292Q80 262 160 292T365 286V335H-5Z" fill="#57b4de" /><path d="M20 312q9-5 18 0M150 318q9-5 18 0M300 310q9-5 18 0" stroke="#d5f0fb" strokeWidth="2.500" fill="none" />
    <path d="M190 330Q170 262 210 232T180 170" stroke="#f1e2b6" strokeWidth="13" fill="none" />
  </>,
  // a shrine shelf under the blossoms
  lucky: <>
    <rect width={W} height={H} fill="#fde9d6" /><circle cx="180" cy="104" r="84" fill="#fff6e6" />
    <rect width={W} height="16" fill="#a52a2f" /><rect y="16" width={W} height="5" fill="#f5b301" />
    <rect x="6" y="21" width="16" height="309" fill="#d5383d" /><rect x="338" y="21" width="16" height="309" fill="#d5383d" />
    <path d="M22 26Q100 60 180 32T338 26" stroke="#d9b25f" strokeWidth="7" fill="none" strokeLinecap="round" />
    {[100, 260].map((x) => <path key={x} d={`M${x} 42l8 7-7 6 8 7-7 6h-7l6-7-7-6 6-7-5-6z`} fill="#fff" stroke="#e3d8c8" />)}
    <path d="M112 158H248V212H112ZM40 212H320V278H40ZM22 278H338V330H22Z" fill="#c9292f" /><path d="M112 158H248V164H112ZM40 212H320V218H40ZM22 278H338V284H22Z" fill="#f5b301" />
    {[[34, 92, 1.2], [48, 74, 1], [326, 90, 1.2], [312, 70, 1], [60, 100, 0.8], [300, 102, 0.8]].map(([x, y, k]) => blossom(x, y, k))}
  </>,
};

// Place of each sticker: x, y, scale. Later ones are drawn in front.
const SPOT: Record<string, [number, number, number]> = {
  onigiri: [50, 114, 0.92], sushi: [138, 116, 0.92], dango: [220, 106, 0.95], taiyaki: [306, 118, 0.92],
  ramen: [52, 224, 1], takoyaki: [142, 226, 0.95], bento: [226, 230, 0.95], kakigori: [310, 222, 0.98],
  hanabi: [178, 58, 1.15], koinobori: [52, 150, 1.05], tanabata: [316, 156, 1.1], chochin: [246, 160, 0.72],
  uchiwa: [124, 172, 0.72], kadomatsu: [52, 266, 0.95], hina: [312, 270, 0.95], mikoshi: [180, 256, 1.3],
  ryu: [180, 82, 1.25], tengu: [58, 116, 0.88], yukionna: [312, 158, 0.98], karakasa: [122, 196, 0.85],
  kitsune: [222, 200, 0.95], kappa: [66, 268, 0.98], oni: [300, 268, 0.98], tanuki: [184, 278, 0.98],
  fuji: [130, 96, 1.5], shirakawa: [304, 110, 0.88], bamboo: [46, 188, 0.92], tower: [234, 158, 1.15],
  castle: [130, 196, 0.92], onsen: [314, 212, 0.88], kinkaku: [238, 262, 1.05], torii: [84, 278, 0.98],
  teru: [70, 104, 0.85], ema: [290, 106, 0.88], ship: [180, 116, 1.05], daruma: [86, 181, 0.88],
  omamori: [274, 179, 0.86], neko: [180, 238, 1.05], tsuru: [82, 276, 0.98], goen: [280, 280, 0.88],
};

export default function StickerScene({ set, owned, onPick }: { set: StickerSet; owned: Map<string, number>; onPick: (x: StickerItem) => void }) {
  return (
    <svg className="scene" viewBox={`0 0 ${W} ${H}`} role="group" aria-label={`Bức tranh ${set.title}`}>
      {BACKDROP[set.id]}
      {Object.keys(SPOT).flatMap((id) => set.items.filter((x) => x.id === id)).map((x) => {
        const [cx, cy, k] = SPOT[x.id];
        const has = owned.has(x.id);
        return (
          <g key={x.id} transform={`translate(${cx} ${cy}) scale(${k})`} className="scene-item" role="button" tabIndex={0}
            aria-label={has ? x.vi : `Sticker chưa có, ${RARITY[x.r].name}`} onClick={() => onPick(x)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(x); } }}>
            <circle r="40" fill="transparent" />
            {has ? <><g className="st-edge">{STICKER_ART[x.id]}</g>{STICKER_ART[x.id]}</>
              : <><g className="st-dark">{STICKER_ART[x.id]}</g><text className="scene-q" y="8">?</text><text className={`scene-r r${x.r}`} y="25">{RARITY[x.r].stars}</text></>}
          </g>
        );
      })}
    </svg>
  );
}
