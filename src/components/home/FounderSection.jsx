import { useState } from "react";
import toast from "react-hot-toast";
import { FaCheck, FaCopy, FaLocationDot, FaPhone } from "react-icons/fa6";
import portrait from "../../assets/images/jobaer.webp";
import { useTilt } from "../../hooks/useTilt";
import { BRAND, FOUNDER, MAP_URL } from "../../lib/brand";
import { Reveal } from "../motion/Reveal";

function CopyNumber() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(BRAND.phone);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(`Couldn't copy. The number is ${BRAND.phone}.`);
    }
  };
  return (
    <button type="button" className="btn btn-ghost gap-2" onClick={copy}>
      {copied ? <FaCheck className="text-success" /> : <FaCopy />}
      <span aria-live="polite">{copied ? "Copied" : "Copy number"}</span>
    </button>
  );
}

export default function FounderSection() {
  const tilt = useTilt(7);
  return (
    <section aria-labelledby="founder-name" className="overflow-hidden bg-base-100">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:grid-cols-[320px_1fr] md:gap-16 lg:py-20">
        <Reveal className="mx-auto w-full max-w-72 md:max-w-none">
          <div className="relative">
            <div aria-hidden="true" className="absolute -bottom-4 -left-4 h-full w-full rounded-box bg-secondary" />
            <div {...tilt} className="tilt-card relative overflow-hidden rounded-box border border-base-300 bg-white shadow-xl">
              <img
                src={portrait}
                alt={`${FOUNDER.name}, ${FOUNDER.role} of ${BRAND.name}`}
                width="720"
                height="890"
                className="aspect-4/5 w-full object-cover object-top"
              />
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <h2 id="founder-name" className="font-display text-6xl leading-none tracking-wide text-brand-900 sm:text-7xl">
            {FOUNDER.name}
          </h2>
          <p className="mt-2 text-lg font-bold text-primary">
            {FOUNDER.role}, {BRAND.name}
          </p>

          <dl className="mt-8 space-y-6">
            <div className="flex gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-50 text-primary"><FaPhone /></span>
              <div>
                <dt className="text-sm text-base-content/70">Contact</dt>
                <dd>
                  <a href={BRAND.phoneHref} className="text-xl font-extrabold tabular-nums hover:text-primary hover:underline">
                    {BRAND.phone}
                  </a>
                </dd>
              </div>
            </div>
            <div className="flex gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-50 text-primary"><FaLocationDot /></span>
              <div>
                <dt className="text-sm text-base-content/70">Office Address</dt>
                <dd className="max-w-md font-semibold leading-7">{BRAND.address}</dd>
              </div>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap gap-2">
            <a href={BRAND.phoneHref} className="btn btn-primary gap-2"><FaPhone /> Call now</a>
            <a href={MAP_URL} target="_blank" rel="noreferrer" className="btn btn-outline gap-2"><FaLocationDot /> Get directions</a>
            <CopyNumber />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
