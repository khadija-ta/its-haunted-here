// A clear X button: a cream circle with a dark X, 48px so it's easy to tap.
export default function CloseButton({ label, onClick, className = '', buttonRef }) {
  return (
    <button ref={buttonRef} type="button" className={`close-btn ${className}`} aria-label={label} onClick={onClick}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
    </button>
  )
}
