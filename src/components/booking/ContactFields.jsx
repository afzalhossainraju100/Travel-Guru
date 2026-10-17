/** Contact details shared by the package-booking and custom-tour forms. */
export default function ContactFields({ value, onChange, errors = {} }) {
  const set = (field) => (e) => onChange({ ...value, [field]: e.target.value });
  return (
    <fieldset className="grid gap-4 sm:grid-cols-2">
      <legend className="mb-2 font-bold">Lead traveler</legend>
      <label className="block">
        <span className="text-sm font-semibold">Full name *</span>
        <input className={`input mt-1 w-full ${errors.name ? "input-error" : ""}`} value={value.name} onChange={set("name")} autoComplete="name" required maxLength={80} />
        {errors.name ? <span className="text-xs text-error">{errors.name}</span> : null}
      </label>
      <label className="block">
        <span className="text-sm font-semibold">Phone *</span>
        <input
          className={`input mt-1 w-full ${errors.phone ? "input-error" : ""}`}
          value={value.phone}
          onChange={set("phone")}
          autoComplete="tel"
          placeholder="+8801XXXXXXXXX"
          required
          maxLength={30}
        />
        {errors.phone ? <span className="text-xs text-error">{errors.phone}</span> : null}
      </label>
      <label className="block sm:col-span-2">
        <span className="text-sm font-semibold">Address</span>
        <input className="input mt-1 w-full" value={value.address} onChange={set("address")} autoComplete="street-address" maxLength={300} />
      </label>
    </fieldset>
  );
}

