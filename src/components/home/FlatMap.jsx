import { useMemo } from "react";
import { BANGLADESH_RINGS } from "../../lib/bangladeshOutline";
import { project } from "../../lib/destinations";

const toPath = (ring) =>
  `${ring.map(([lon, lat], i) => {
    const [x, y] = project(lon, lat, 50);
    return `${i ? "L" : "M"}${x.toFixed(1)} ${(-y).toFixed(1)}`;
  }).join("")}Z`;

/**
 * 2D map for phones, reduced motion and devices without a GPU.
 * Pins are a pointer shortcut; the destination buttons below are the
 * keyboard and screen-reader controls.
 */
export default function FlatMap({ destinations, selected, onSelect }) {
  const outline = useMemo(() => BANGLADESH_RINGS.map(toPath).join(""), []);
  return (
    <svg viewBox="-115 -155 230 310" className="mx-auto h-full w-auto max-w-full" aria-hidden="true">
      <path d={outline} transform="translate(0 5)" fill="#041f28" />
      <path d={outline} fill="#138aa6" stroke="#7fd3e6" strokeWidth="0.8" strokeLinejoin="round" />
      {destinations.filter((d) => d.coords).map((d) => {
        const [x, y] = project(d.coords[1], d.coords[0], 50);
        const active = d.key === selected?.key;
        return (
          <g key={d.key} transform={`translate(${x} ${-y})`} onClick={() => onSelect(d)} className="cursor-pointer">
            <circle r="11" fill="transparent" />
            {active ? <circle r="9" fill="#f9a51a" opacity="0.35" /> : null}
            <circle r={active ? 5 : 3.2} fill="#f9a51a" stroke="#fff" strokeWidth={active ? 1.6 : 0.8} />
          </g>
        );
      })}
    </svg>
  );
}
