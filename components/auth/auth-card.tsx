import type { ReactNode } from "react";

export function AuthCard({
  title,
  subtitle,
  children,
  footer
}: {
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="soft-enter w-full max-w-[400px]">
      {/* Phones get the form straight on the page, like the app. The card
          comes back once there is room around it. */}
      <div className="relative sm:overflow-hidden sm:rounded-[22px] sm:bg-white/[0.045] sm:p-8 sm:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1),0_32px_80px_-32px_rgba(0,0,0,0.9)] sm:backdrop-blur-xl lg:bg-transparent lg:p-0 lg:shadow-none lg:backdrop-blur-none">
        <h1 className="display text-3xl leading-tight text-white">{title}</h1>
        {subtitle ? <p className="mt-2 text-sm leading-6 text-white/50">{subtitle}</p> : null}
        <div className="mt-6">{children}</div>
      </div>
      {footer ? <p className="mt-5 text-center text-sm text-white/50">{footer}</p> : null}
    </div>
  );
}

export function Field({
  label,
  htmlFor,
  hint,
  note,
  children
}: {
  label: string;
  htmlFor: string;
  hint?: ReactNode;
  note?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={htmlFor} className="text-meta font-semibold text-white/70">
          {label}
        </label>
        {hint}
      </div>
      {children}
      {note ? <p className="mt-1.5 px-4 text-xs text-white/40">{note}</p> : null}
    </div>
  );
}

export function Banner({ tone, children }: { tone: "ok" | "err"; children: ReactNode }) {
  const ok = tone === "ok";
  return (
    <p
      className="mb-5 rounded-[11px] px-3.5 py-2.5 text-sm font-medium"
      style={{
        color: ok ? "var(--accent-text)" : "#ef6d5a",
        background: ok ? "rgba(224,169,96,0.08)" : "rgba(239,109,90,0.08)",
        boxShadow: `inset 0 0 0 1px ${ok ? "rgba(224,169,96,0.22)" : "rgba(239,109,90,0.22)"}`
      }}
    >
      {children}
    </p>
  );
}
