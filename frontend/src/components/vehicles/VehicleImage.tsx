import Image from "next/image";
import type { VehicleCategory } from "@/lib/types";

const PALETTE: Record<VehicleCategory, { from: string; to: string; body: string; accent: string }> = {
  scooter: { from: "#e6f3ef", to: "#c9e8dd", body: "#0e6b58", accent: "#5fd3b0" },
  bike: { from: "#fbefe6", to: "#f3d7c2", body: "#7a3b17", accent: "#e08a4f" },
  car: { from: "#e8eef9", to: "#cfdcf3", body: "#24427a", accent: "#6f93d6" },
  suv: { from: "#eef0e6", to: "#d9dfc4", body: "#3f4a1f", accent: "#9aab5a" },
  bicycle: { from: "#f3ecf8", to: "#e2d3ee", body: "#5b2f7a", accent: "#b48ad6" },
};

function Wheel({ cx, cy, r, color }: { cx: number; cy: number; r: number; color: string }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#1b2422" />
      <circle cx={cx} cy={cy} r={r * 0.55} fill="#e9eeec" />
      <circle cx={cx} cy={cy} r={r * 0.2} fill={color} />
    </g>
  );
}

function Art({ category }: { category: VehicleCategory }) {
  const p = PALETTE[category];
  switch (category) {
    case "scooter":
      return (
        <g>
          <path d="M70 118h70c10 0 18-8 20-18l6-30h14l4-10h-26l-10 46H96l-6-14H62z" fill={p.body} />
          <path d="M150 52l8-18h16" stroke="#1b2422" strokeWidth="6" strokeLinecap="round" fill="none" />
          <rect x="92" y="84" width="40" height="12" rx="6" fill={p.accent} />
          <Wheel cx={78} cy={124} r={18} color={p.accent} />
          <Wheel cx={166} cy={124} r={18} color={p.accent} />
        </g>
      );
    case "bike":
      return (
        <g>
          <path d="M64 120l30-40h44l22 20h22l-10 20H128l-14-22-22 22z" fill={p.body} />
          <path d="M98 78c4-14 22-16 34-12l10 6H98z" fill={p.accent} />
          <path d="M160 92l12-30h14" stroke="#1b2422" strokeWidth="6" strokeLinecap="round" fill="none" />
          <Wheel cx={70} cy={122} r={22} color={p.accent} />
          <Wheel cx={180} cy={122} r={22} color={p.accent} />
        </g>
      );
    case "car":
      return (
        <g>
          <path d="M40 118v-20c0-8 6-12 14-14l28-6 22-20h52l26 22 22 4c8 2 12 8 12 16v18z" fill={p.body} />
          <path d="M108 66h22v18H90zM138 66h14l18 18h-32z" fill="#e9eeec" opacity=".9" />
          <rect x="196" y="96" width="14" height="6" rx="3" fill={p.accent} />
          <Wheel cx={82} cy={120} r={18} color={p.accent} />
          <Wheel cx={180} cy={120} r={18} color={p.accent} />
        </g>
      );
    case "suv":
      return (
        <g>
          <path d="M40 118V82c0-8 6-14 14-14h20l20-22h70l24 24h12c8 0 14 6 14 14v34z" fill={p.body} />
          <path d="M100 54h28v22H82zM136 54h22l20 22h-42z" fill="#e9eeec" opacity=".9" />
          <rect x="54" y="38" width="100" height="6" rx="3" fill="#1b2422" />
          <rect x="198" y="92" width="14" height="8" rx="3" fill={p.accent} />
          <Wheel cx={84} cy={120} r={21} color={p.accent} />
          <Wheel cx={178} cy={120} r={21} color={p.accent} />
        </g>
      );
    default:
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx={78} cy={116} r={26} stroke="#1b2422" strokeWidth="6" />
          <circle cx={174} cy={116} r={26} stroke="#1b2422" strokeWidth="6" />
          <path d="M78 116l28-44h52l16 44M106 72l20 44h48M120 60h22M150 72l8-16h14" stroke={p.body} strokeWidth="7" />
          <circle cx={126} cy={116} r={6} fill={p.accent} />
        </g>
      );
  }
}

export function VehicleArt({ category, className = "" }: { category: VehicleCategory; className?: string }) {
  const p = PALETTE[category];
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: `linear-gradient(135deg, ${p.from}, ${p.to})` }}>
      <svg viewBox="0 0 240 160" className="absolute inset-0 h-full w-full" role="img" aria-label={`${category} illustration`}>
        <circle cx="200" cy="30" r="46" fill="#fff" opacity=".35" />
        <ellipse cx="124" cy="146" rx="96" ry="6" fill="#0f1a17" opacity=".08" />
        <Art category={category} />
      </svg>
    </div>
  );
}

export default function VehicleImage({
  src, category, alt, className = "", sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw", priority,
}: {
  src?: string | null;
  category: VehicleCategory;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  if (!src) return <VehicleArt category={category} className={className} />;
  return (
    <div className={`relative overflow-hidden bg-slate-100 ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
    </div>
  );
}
