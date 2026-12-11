"use client";

import { cn } from "@/lib/utils";
import { Play, ExternalLink, Heart, Link as LinkIcon, Instagram, Twitter } from "lucide-react";

const ICONS: Record<string, React.ReactNode> = {
  play: <Play className="w-5 h-5" />,
  link: <LinkIcon className="w-5 h-5" />,
  external: <ExternalLink className="w-5 h-5" />,
  heart: <Heart className="w-5 h-5" />,
  instagram: <Instagram className="w-5 h-5" />,
  twitter: <Twitter className="w-5 h-5" />,
};

interface ActionButtonProps {
  title: string;
  icon?: string;
  color?: string;
  isSpecial?: boolean;
  onClick?: () => void;
  href?: string;
  className?: string;
  loading?: boolean;
}

export default function ActionButton({
  title,
  icon = "link",
  color = "#ff2d95",
  isSpecial = false,
  onClick,
  href,
  className,
  loading = false,
}: ActionButtonProps) {
  const content = (
    <div
      className={cn(
        "w-full flex items-center justify-center gap-3 px-6 py-4 rounded-2xl font-semibold text-white transition-all duration-300",
        isSpecial
          ? "btn-primary animate-pulse-neon text-lg tracking-wide"
          : "glass hover:scale-[1.02] active:scale-[0.98]",
        loading && "opacity-70 pointer-events-none",
        className
      )}
      style={!isSpecial ? { borderColor: `${color}55` } : undefined}
    >
      {ICONS[icon] || ICONS.link}
      <span>{loading ? "Gerando acesso..." : title}</span>
    </div>
  );

  if (href && !onClick) {
    return (
      <a href={href} className="block w-full" target="_blank" rel="noopener noreferrer">
        {content}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} className="w-full" disabled={loading}>
      {content}
    </button>
  );
}
