// Cyfry siedmiosegmentowe. Zgaszone segmenty zostają lekko widoczne, jak na prawdziwym wyświetlaczu.
const SEGMENTS: Record<string, string> = {
  a: "12,4 48,4 42,14 18,14",
  b: "50,6 56,12 56,46 51,50 46,45 46,16",
  c: "51,52 56,56 56,90 50,96 46,86 46,57",
  d: "18,88 42,88 48,98 12,98",
  e: "9,52 14,57 14,86 10,96 4,90 4,56",
  f: "10,6 14,16 14,45 9,50 4,46 4,12",
  g: "16,46 44,46 49,51 44,56 16,56 11,51",
};
const LIT: Record<string, string> = {
  "0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc",
  "5": "afgcd", "6": "afgedc", "7": "abc", "8": "abcdefg", "9": "abcdfg", " ": "",
};

export default function SegmentDisplay({ hour }: { hour: number | null }) {
  const digits = hour === null ? "    " : `${String(hour).padStart(2, " ")}00`;
  const x = [0, 72, 172, 244];
  return (
    <svg
      className="segments"
      viewBox="-4 0 326 102"
      role="img"
      aria-label={hour === null ? "Brak godziny" : `${hour}:00`}
    >
      <g transform="skewX(-5) translate(6 0)">
        {[...digits].map((digit, i) => (
          <g key={i} transform={`translate(${x[i]} 0)`}>
            {Object.entries(SEGMENTS).map(([name, points]) => (
              <polygon key={name} points={points} className={LIT[digit].includes(name) ? "lit" : "unlit"} />
            ))}
          </g>
        ))}
        <rect x="146" y="28" width="12" height="12" className={hour === null ? "unlit" : "lit"} />
        <rect x="146" y="64" width="12" height="12" className={hour === null ? "unlit" : "lit"} />
      </g>
    </svg>
  );
}
