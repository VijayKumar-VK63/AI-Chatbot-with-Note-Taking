export default function Button({ children, type = "button", disabled, className = "", ...props }) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`w-full rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-900 disabled:opacity-70 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
