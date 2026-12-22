// Small shapes shared by the picture-game drawings.
export const Eye = ({ x, y, r = 1.7 }: { x: number; y: number; r?: number }) => (
  <><circle cx={x} cy={y} r={r} fill="#2b2430" /><circle cx={x + r * 0.35} cy={y - r * 0.4} r={r * 0.35} fill="#fff" /></>
);
