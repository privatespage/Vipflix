"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";

interface ProfileCardProps {
  name: string;
  bio: string;
  photoUrl?: string | null;
  className?: string;
}

export default function ProfileCard({ name, bio, photoUrl, className }: ProfileCardProps) {
  return (
    <div className={cn("flex flex-col items-center text-center gap-4", className)}>
      <div className="relative">
        <div className="w-28 h-28 rounded-full overflow-hidden border-2 border-pink-500 neon-border shadow-lg">
          {photoUrl ? (
            <Image
              src={photoUrl}
              alt={name}
              width={112}
              height={112}
              className="object-cover w-full h-full"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-3xl font-bold">
              {name.charAt(0).toUpperCase()}
            </div>
          )}
        </div>
        <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-pink-500 rounded-full flex items-center justify-center text-xs shadow-lg">
          ♥
        </div>
      </div>
      <div>
        <h1 className="text-2xl font-bold neon-text tracking-tight">{name}</h1>
        <p className="text-sm text-zinc-400 mt-1 max-w-xs leading-relaxed">{bio}</p>
      </div>
    </div>
  );
}
