import React from "react";
import { User } from "lucide-react";

interface AvatarProps {
  id: string;
  size?: number;
  className?: string;
}

export const AgentAvatar: React.FC<AvatarProps> = ({
  id,
  size = 52,
  className = "",
}) => {
  if (id === "telegram") {
    // Meerkat in golden sunny grass field
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`rounded-full shrink-0 ${className}`}
        aria-label="Agent Telegram avatar"
      >
        <defs>
          <linearGradient id="tg-sky" x1="0" y1="0" x2="0" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="55%" stopColor="#BAE6FD" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          <linearGradient id="tg-fur" x1="20" y1="16" x2="44" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E6B88A" />
            <stop offset="100%" stopColor="#B47B48" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="32" fill="url(#tg-sky)" />
        {/* Warm sunlit wheat stalks */}
        <path d="M8 64L16 32M14 64L20 38M50 64L46 34M56 64L50 40" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
        <path d="M4 56C14 48 50 48 60 56V64H4V56Z" fill="#D97706" opacity="0.45" />
        {/* Meerkat body & shoulders */}
        <ellipse cx="32" cy="54" rx="14" ry="13" fill="url(#tg-fur)" />
        <ellipse cx="32" cy="55" rx="8" ry="10" fill="#FDE6C4" opacity="0.7" />
        {/* Meerkat head */}
        <ellipse cx="32" cy="30" rx="11" ry="12" fill="url(#tg-fur)" />
        {/* Dark ears */}
        <ellipse cx="21" cy="27" rx="3" ry="4" fill="#5C3A21" />
        <ellipse cx="43" cy="27" rx="3" ry="4" fill="#5C3A21" />
        {/* Eye patches & dark eyes */}
        <ellipse cx="27.5" cy="28" rx="3.4" ry="2.8" fill="#4A2E1B" />
        <ellipse cx="36.5" cy="28" rx="3.4" ry="2.8" fill="#4A2E1B" />
        <circle cx="27.5" cy="28" r="1.4" fill="#111827" />
        <circle cx="36.5" cy="28" r="1.4" fill="#111827" />
        <circle cx="28" cy="27.4" r="0.5" fill="#FFFFFF" />
        <circle cx="37" cy="27.4" r="0.5" fill="#FFFFFF" />
        {/* Muzzle & nose */}
        <ellipse cx="32" cy="34" rx="5.5" ry="4" fill="#FDE6C4" />
        <ellipse cx="32" cy="32.5" rx="2.2" ry="1.4" fill="#3B2314" />
        <path d="M30 35.5C31 36.5 33 36.5 34 35.5" stroke="#5C3A21" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (id === "whatsapp") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`rounded-full shrink-0 ${className}`}
        aria-label="Agent Whatsapp avatar"
      >
        <defs>
          <linearGradient id="wa-bg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="32" fill="url(#wa-bg)" />
        <circle cx="32" cy="31" r="16" fill="#ECFDF5" />
        <path d="M21 44L24 38C22 35.5 21 33 21 30C21 23.9 25.9 19 32 19C38.1 19 43 23.9 43 30C43 36.1 38.1 41 32 41C29.5 41 27.2 40.2 25.3 38.8L21 44Z" fill="#FFFFFF" />
        <circle cx="27.5" cy="30" r="2" fill="#059669" />
        <circle cx="32" cy="30" r="2" fill="#059669" />
        <circle cx="36.5" cy="30" r="2" fill="#059669" />
      </svg>
    );
  }

  if (id === "copywriting") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`rounded-full shrink-0 ${className}`}
        aria-label="Agent Copywriting avatar"
      >
        <defs>
          <linearGradient id="cw-bg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="32" fill="url(#cw-bg)" />
        <rect x="20" y="16" width="24" height="32" rx="4" fill="#FFFBEB" />
        <path d="M25 24H39M25 30H39M25 36H34" stroke="#B45309" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M36 39L44 31L47 34L39 42L35 43L36 39Z" fill="#1F2937" />
      </svg>
    );
  }

  if (id === "seo") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`rounded-full shrink-0 ${className}`}
        aria-label="Agent SEO avatar"
      >
        <defs>
          <linearGradient id="seo-bg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="32" fill="url(#seo-bg)" />
        <circle cx="29" cy="29" r="11" stroke="#FFFFFF" strokeWidth="3.5" fill="#EFF6FF" fillOpacity="0.2" />
        <path d="M37 37L46 46" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
        <path d="M24 31L28 27L31 30L35 25" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`rounded-full shrink-0 ${className}`}
      aria-label="Custom agent avatar"
    >
      <circle cx="32" cy="32" r="32" fill="#0066FF" />
      <rect x="20" y="22" width="24" height="20" rx="6" fill="#FFFFFF" />
      <circle cx="27" cy="32" r="2.5" fill="#0066FF" />
      <circle cx="37" cy="32" r="2.5" fill="#0066FF" />
      <path d="M32 16V22" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
};

const PORTRAIT_PALETTES: Record<
  string,
  { bg: string; hair: string; skin: string; shirt: string }
> = {
  olivia: { bg: "#BAE6FD", hair: "#4A2E1B", skin: "#F3C6A5", shirt: "#334155" },
  aliah: { bg: "#FCE7F3", hair: "#1F2937", skin: "#E7B494", shirt: "#EC4899" },
  demi: { bg: "#DBEAFE", hair: "#7C2D12", skin: "#F7D3BA", shirt: "#2563EB" },
  lana: { bg: "#FFEDD5", hair: "#9A3412", skin: "#F3C6A5", shirt: "#0F766E" },
  koray: { bg: "#E5E7EB", hair: "#111827", skin: "#DFAA88", shirt: "#1E293B" },
  drew: { bg: "#F3F4F6", hair: "#374151", skin: "#C68B64", shirt: "#475569" },
};

export const UserAvatar: React.FC<{
  variant: "outline" | "olivia" | "aliah" | "demi" | "lana" | "koray" | "drew";
  size?: number;
  dotColor?: "red" | "green" | null;
}> = ({ variant, size = 36, dotColor = null }) => {
  if (variant === "outline") {
    return (
      <div
        className="relative rounded-full bg-[#F2F4F7] border border-[#EAECF0] flex items-center justify-center shrink-0 text-[#475467]"
        style={{ width: size, height: size }}
      >
        <User className="w-[18px] h-[18px] stroke-[1.75]" />
      </div>
    );
  }

  const palette = PORTRAIT_PALETTES[variant] || PORTRAIT_PALETTES.olivia;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="rounded-full"
      >
        <circle cx="20" cy="20" r="20" fill={palette.bg} />
        {/* Hair back */}
        <circle cx="20" cy="17" r="9.5" fill={palette.hair} />
        {/* Shoulders */}
        <path
          d="M7 38C9 31 13.8 28 20 28C26.2 28 31 31 33 38"
          fill={palette.shirt}
        />
        {/* Neck */}
        <rect x="17.5" y="23" width="5" height="6" rx="2" fill={palette.skin} />
        {/* Face */}
        <circle cx="20" cy="17.5" r="7" fill={palette.skin} />
        {/* Hair fringe */}
        <path
          d="M13 16C13.5 11.5 17 10 20 10C23.5 10 26.8 11.8 27 16C25 14 22.5 13.2 20 13.5C17.5 13.8 15 14.5 13 16Z"
          fill={palette.hair}
        />
        {/* Subtle eyes & smile */}
        <circle cx="17.5" cy="17.5" r="0.9" fill="#1F2937" />
        <circle cx="22.5" cy="17.5" r="0.9" fill="#1F2937" />
        <path
          d="M18 20.5C19.2 21.6 20.8 21.6 22 20.5"
          stroke="#9A5B40"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </svg>
      {dotColor && (
        <span
          className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white ${
            dotColor === "red" ? "bg-[#F04438]" : "bg-[#12B76A]"
          }`}
        />
      )}
    </div>
  );
};
