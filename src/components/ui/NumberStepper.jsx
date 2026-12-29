import { useState } from "react";
import { FaMinus, FaPlus } from "react-icons/fa6";

/**
 * Number field with − / + buttons. The typed text is kept as a draft, so the
 * field can be emptied and retyped; the value is clamped when focus leaves.
 */
export default function NumberStepper({ value, onChange, min = 1, max = 100, label, invalid = false }) {
  const [draft, setDraft] = useState(null);
  const clamp = (n) => Math.min(max, Math.max(min, Math.round(n)));
  const step = (delta) => {
    setDraft(null);
    onChange(clamp(value + delta));
  };

  return (
    <div className="join w-full">
      <button type="button" className="btn join-item" onClick={() => step(-1)} disabled={value <= min} aria-label={`Fewer ${label}`}>
        <FaMinus />
      </button>
      <input
        type="text"
        inputMode="numeric"
        aria-label={label}
        aria-invalid={invalid}
        className={`input join-item w-full min-w-14 text-center font-semibold ${invalid ? "input-error" : ""}`}
        value={draft ?? value}
        onChange={(e) => {
          const text = e.target.value.replace(/\D/g, "").slice(0, 3);
          // Never show a number the form won't submit: over the limit snaps to max.
          setDraft(Number(text) > max ? null : text);
          if (text) onChange(clamp(Number(text)));
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") setDraft(null);
        }}
        onBlur={() => setDraft(null)}
      />
      <button type="button" className="btn join-item" onClick={() => step(1)} disabled={value >= max} aria-label={`More ${label}`}>
        <FaPlus />
      </button>
    </div>
  );
}
