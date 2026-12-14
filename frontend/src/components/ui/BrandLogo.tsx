import { useId } from "react";

interface BrandLogoProps {
  size?: number;
  showWordmark?: boolean;
  /** "dark": texto escuro (fundos claros). "light": texto claro (fundos escuros). */
  tone?: "dark" | "light";
  className?: string;
}

export function BrandMark({
  size = 36,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  const gradientId = useId();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="8"
          y1="4"
          x2="56"
          y2="60"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#14a89a" />
          <stop offset="1" stopColor="#0b4a46" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#${gradientId})`} />
      <path
        d="M20 17v18a12 12 0 0 0 24 0V17"
        stroke="#fff"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="44" cy="17" r="5.5" fill="#fbbf24" />
    </svg>
  );
}

export function BrandLogo({
  size = 36,
  showWordmark = true,
  tone = "dark",
  className = "",
}: BrandLogoProps) {
  const isLight = tone === "light";

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <BrandMark size={size} />
      {showWordmark && (
        <span
          className="font-display font-extrabold tracking-tight leading-none"
          style={{ fontSize: Math.round(size * 0.62) }}
        >
          <span className={isLight ? "text-white" : "text-gray-900"}>Uni</span>
          <span className={isLight ? "text-accent-300" : "text-brand-600"}>
            Trilha
          </span>
        </span>
      )}
    </span>
  );
}
