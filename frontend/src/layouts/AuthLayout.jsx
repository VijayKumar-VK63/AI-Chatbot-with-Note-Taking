export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas px-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-sm border border-slate-100 p-8">
        <div className="mb-6">
          <p className="text-sm text-slate-500">{subtitle}</p>
          <h1 className="text-2xl font-semibold text-ink">{title}</h1>
        </div>
        {children}
        {footer ? <div className="mt-6 text-sm text-slate-500">{footer}</div> : null}
      </div>
    </div>
  );
}
