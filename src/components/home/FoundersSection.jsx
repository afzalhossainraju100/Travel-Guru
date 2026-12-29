import { useState } from "react";
import toast from "react-hot-toast";
import { FaCheck, FaCopy, FaLocationDot, FaPhone } from "react-icons/fa6";
import afzalPhoto from "../../assets/images/afzal.webp";
import jobaerPhoto from "../../assets/images/jobaer.webp";
import { useTilt } from "../../hooks/useTilt";
import { BRAND, FOUNDERS } from "../../lib/brand";
import { Reveal } from "../motion/Reveal";
import { SectionHeading } from "../ui/Feedback";

const PHOTOS = { afzal: afzalPhoto, jobaer: jobaerPhoto };

function CopyNumber({ name, phone }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(phone);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(`Couldn't copy. The number is ${phone}.`);
    }
  };
  return (
    <button
      type="button"
      className="btn btn-ghost btn-square"
      onClick={copy}
      aria-label={copied ? "Number copied" : `Copy ${name}'s number`}
      title={copied ? "Copied" : "Copy number"}
    >
      {copied ? <FaCheck className="text-success" /> : <FaCopy />}
    </button>
  );
}

function FounderProfile({ founder }) {
  const { id, name, role, phone, phoneHref, address, mapUrl } = founder;
  const tilt = useTilt(7);
  return (
    <article aria-labelledby={`founder-${id}`} className="grid gap-8 sm:grid-cols-[220px_1fr] lg:grid-cols-[190px_1fr] xl:grid-cols-[230px_1fr]">
      <div className="relative mx-auto w-full max-w-64 self-start sm:max-w-none">
        <div aria-hidden="true" className="absolute -bottom-3 -left-3 h-full w-full rounded-box bg-secondary" />
        <div {...tilt} className="tilt-card relative overflow-hidden rounded-box border border-base-300 bg-white shadow-xl">
          <img
            src={PHOTOS[id]}
            alt={`${name}, ${role} of ${BRAND.name}`}
            width="720"
            height="890"
            loading="lazy"
            className="aspect-4/5 w-full object-cover object-top"
          />
        </div>
      </div>

      <div className="min-w-0">
        <h3 id={`founder-${id}`} className="font-display text-5xl leading-none tracking-wide text-brand-900">
          {name}
        </h3>
        <p className="mt-2 text-lg font-bold text-primary">{role}</p>

        <dl className="mt-5 space-y-4">
          <div>
            <dt className="text-sm text-base-content/70">Contact</dt>
            <dd className="flex items-center gap-1">
              <a href={phoneHref} className="text-xl font-extrabold tabular-nums hover:text-primary hover:underline">
                {phone}
              </a>
              <CopyNumber name={name} phone={phone} />
            </dd>
          </div>
          <div>
            <dt className="text-sm text-base-content/70">Office Address</dt>
            <dd className="max-w-md font-semibold leading-7">{address}</dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap gap-2">
          <a href={phoneHref} className="btn btn-primary gap-2" aria-label={`Call ${name}`}><FaPhone /> Call now</a>
          <a href={mapUrl} target="_blank" rel="noreferrer" className="btn btn-outline gap-2" aria-label={`Directions to ${name}'s office`}>
            <FaLocationDot /> Directions
          </a>
        </div>
      </div>
    </article>
  );
}

export default function FoundersSection() {
  return (
    <section aria-label="Our founders" className="overflow-hidden border-t border-base-300 bg-base-100">
      <div className="mx-auto max-w-7xl px-4 py-16 lg:py-20">
        <SectionHeading center title="Meet our founders" />
        <div className="mt-12 grid gap-16 lg:grid-cols-2 lg:gap-12">
          {FOUNDERS.map((founder, i) => (
            <Reveal key={founder.id} delay={i * 0.1}>
              <FounderProfile founder={founder} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
