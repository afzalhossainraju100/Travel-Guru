import { Link } from "react-router-dom";
import { FaFacebook, FaInstagram, FaLinkedin, FaYoutube, FaPhone, FaLocationDot } from "react-icons/fa6";
import { BRAND, MAP_URL } from "../../lib/brand";
import { BrandLogo } from "./BrandLogo";

const socials = [
  { href: "https://www.facebook.com/mmafzal.raju", label: "Facebook", icon: FaFacebook },
  { href: "https://www.instagram.com/m.m.a.h.raju/", label: "Instagram", icon: FaInstagram },
  { href: "https://www.youtube.com/@afzalhossainraju", label: "YouTube", icon: FaYoutube },
  { href: "https://www.linkedin.com/in/afzal-hossain-raju/", label: "LinkedIn", icon: FaLinkedin },
];

export default function Footer() {
  return (
    <footer className="no-print border-t border-base-300 bg-neutral text-neutral-content">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <BrandLogo className="h-28 w-auto rounded-box bg-white p-3" />
          <p className="mt-4 max-w-md text-sm text-neutral-content/75">
            Turning your Bangladesh travel dreams into unforgettable journeys — beaches, hills, tea
            gardens, mangroves and heritage, with transparent pricing and a local guide on every trip.
          </p>
          <a href={BRAND.phoneHref} className="mt-4 flex w-fit items-center gap-2 text-sm font-semibold hover:text-secondary">
            <FaPhone className="shrink-0" /> {BRAND.phone}
          </a>
          <a href={MAP_URL} target="_blank" rel="noreferrer" className="mt-3 flex max-w-md gap-2 text-sm hover:text-secondary">
            <FaLocationDot className="mt-0.5 shrink-0" /> {BRAND.address}
          </a>
        </div>
        <div>
          <h3 className="font-bold">Explore</h3>
          <ul className="mt-3 space-y-2 text-sm text-neutral-content/75">
            <li><Link className="hover:text-secondary" to="/packages">Tour packages</Link></li>
            <li><Link className="hover:text-secondary" to="/custom-tour">Plan a custom tour</Link></li>
            <li><Link className="hover:text-secondary" to="/blog">Travel stories</Link></li>
            <li><Link className="hover:text-secondary" to="/dashboard">Your dashboard</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-bold">Follow us</h3>
          <div className="mt-3 flex gap-3">
            {socials.map(({ href, label, icon: Icon }) => (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="btn btn-circle btn-sm border-none bg-white/10 text-neutral-content hover:bg-secondary hover:text-secondary-content"
              >
                <Icon />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-neutral-content/60">
        © {new Date().getFullYear()} {BRAND.name}. All rights reserved. ·{" "}
        <Link className="hover:text-secondary" to="/credits">Photo credits</Link>
      </div>
    </footer>
  );
}
