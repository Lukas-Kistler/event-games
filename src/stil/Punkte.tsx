/** Punkte als Bild, im jetzigen Stil eine Strichliste: vier Striche, der fünfte quer. */
export function Punkte({ anzahl }: { anzahl: number }) {
  const buendel = Array.from({ length: Math.ceil(anzahl / 5) }, (_, i) =>
    Math.min(5, anzahl - i * 5),
  )
  return (
    <span className="punkte" aria-hidden="true">
      {buendel.map((n, i) => (
        <svg key={i} viewBox="0 0 34 24" width={n === 5 ? 34 : 6 + n * 6} height="24"
          preserveAspectRatio="xMinYMid slice">
          <path
            d={['M6 3l-1 18', 'M12 2l0 19', 'M18 3l1 18', 'M25 2l-1 19']
              .slice(0, Math.min(n, 4))
              .join('')}
          />
          {n === 5 && <path className="quer" d="M1 17L32 7" />}
        </svg>
      ))}
    </span>
  )
}
