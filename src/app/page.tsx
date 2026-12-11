"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import ProfileCard from "@/components/landing/ProfileCard";
import ActionButton from "@/components/landing/ActionButton";
import FloatingHearts from "@/components/effects/FloatingHearts";
import Particles from "@/components/effects/Particles";

export default function LandingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const settings = {
    profile_name: "VIPFlix",
    profile_bio: "Conteúdo exclusivo • Prévia especial de 5 minutos ✨",
    profile_photo_url: null as string | null,
  };

  const buttons = [
    { id: "1", title: "PRÉVIAS", icon: "play", is_special: true },
    { id: "2", title: "Instagram", icon: "instagram", href: "#" },
    { id: "3", title: "Telegram", icon: "link", href: "#" },
  ];

  async function handlePrevias() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/tokens/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Não foi possível gerar o acesso");
      router.push(`/dashboard?sid=${data.sessionId}`);
    } catch (err: any) {
      setError(err.message || "Erro ao criar sessão temporária");
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 overflow-hidden overscroll-none touch-none select-none">
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a] via-[#1a0a14] to-[#0a0a0a]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-pink-900/20 via-transparent to-transparent" />
      <FloatingHearts count={12} />
      <Particles density={28} />

      <main className="relative z-10 flex flex-col items-center justify-between h-full w-full max-w-md mx-auto px-5 py-6">
        <div className="flex flex-col items-center w-full flex-1 justify-center gap-6">
          <div className="shrink-0">
            <Image
              src="/logo.png"
              alt="VIPFlix"
              width={180}
              height={58}
              className="object-contain drop-shadow-[0_0_20px_rgba(255,45,149,0.5)]"
              priority
            />
          </div>

          <ProfileCard
            name={settings.profile_name}
            bio={settings.profile_bio}
            photoUrl={settings.profile_photo_url}
          />

          <div className="w-full space-y-3">
            {buttons.map((btn) =>
              btn.is_special ? (
                <ActionButton
                  key={btn.id}
                  title={btn.title}
                  icon={btn.icon}
                  isSpecial
                  onClick={handlePrevias}
                  loading={loading}
                />
              ) : (
                <ActionButton
                  key={btn.id}
                  title={btn.title}
                  icon={btn.icon}
                  href={btn.href}
                />
              )
            )}
          </div>

          {error && (
            <div className="w-full glass rounded-xl px-4 py-3 text-sm text-red-300 text-center border border-red-500/30">
              {error}
            </div>
          )}
        </div>

        <p className="text-[11px] text-zinc-600 text-center shrink-0 pt-4">
          Acesso temporário de 5 minutos • Uso único
        </p>
      </main>
    </div>
  );
}
