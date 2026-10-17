import { errorMessage } from "../../lib/api";

export function PageLoader({ label = "Loading…" }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-base-content/60">
      <span className="loading loading-ring loading-lg text-primary" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

export function EmptyState({ icon = "🧭", title, message, action }) {
  return (
    <div className="rounded-box border border-dashed border-base-300 bg-base-100 px-6 py-12 text-center">
      <p className="text-4xl">{icon}</p>
      <h3 className="mt-3 text-lg font-bold">{title}</h3>
      {message ? <p className="mx-auto mt-1 max-w-md text-sm text-base-content/70">{message}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <div role="alert" className="alert alert-error alert-soft">
      <span>{errorMessage(error, "Could not load this data.")}</span>
      {onRetry ? (
        <button className="btn btn-sm" onClick={() => onRetry()}>
          Retry
        </button>
      ) : null}
    </div>
  );
}

export function SectionHeading({ eyebrow, title, subtitle, action, center = false }) {
  return (
    <div className={`flex flex-wrap items-end justify-between gap-4 ${center ? "flex-col items-center text-center" : ""}`}>
      <div>
        {eyebrow ? (
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary">{eyebrow}</p>
        ) : null}
        <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">{title}</h2>
        {subtitle ? <p className="mt-1 max-w-2xl text-base-content/70">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}
