export default function Caret({ className }: { className: string }) {
  return <svg className={className} aria-hidden="true" width="12" height="16" viewBox="0 0 12 16">
    <path d="m3 3 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" />
  </svg>
}
