export function Kreuz() {
  return (
    <svg className="symbol" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

export function Wuerfel() {
  return (
    <svg className="symbol" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="4" width="16" height="16" rx="4" />
      <path d="M9 9h.01M15 15h.01M15 9h.01M9 15h.01" strokeWidth="3" />
    </svg>
  )
}
