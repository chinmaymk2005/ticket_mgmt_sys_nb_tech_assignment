export default function Card({ children, className = '' }) {
  return (
    <div
      className={`rounded-xl border border-ink-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.05)] ${className}`}
    >
      {children}
    </div>
  )
}
