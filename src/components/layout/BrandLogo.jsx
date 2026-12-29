import emblem from "../../assets/images/jr-emblem.webp";
import fullLogo from "../../assets/images/jr-logo.webp";
import { BRAND } from "../../lib/brand";

/** Horizontal lockup for the navbar: emblem beside the company name. */
export function BrandLockup() {
  return (
    <span className="flex items-center gap-2">
      <img src={emblem} alt="" width="62" height="44" className="h-10 w-auto sm:h-11" />
      <span className="whitespace-nowrap leading-none">
        <span className="block text-lg font-extrabold italic tracking-tight sm:text-xl">JR</span>
        <span className="mt-0.5 block text-[11px] font-bold tracking-tight sm:text-sm">Tour &amp; Travels</span>
      </span>
    </span>
  );
}

/** The complete stacked logo. It needs a light background. */
export function BrandLogo({ className = "" }) {
  return <img src={fullLogo} alt={BRAND.name} className={className} />;
}
