// Fixed positions, so renders stay pure and the spread looks the same each time.
const EMBERS = Array.from({ length: 24 }, (_, i) => ({
  left: `${(i * 41 + 7) % 100}%`,
  animationDelay: `${((i * 7) % 30) / 10}s`,
  animationDuration: `${2.5 + ((i * 3) % 5) / 2}s`,
  '--drift': `${((i * 13) % 80) - 40}px`,
}));

export default function Embers() {
  return EMBERS.map((style, i) => <span key={i} aria-hidden="true" className="ember" style={style} />);
}
