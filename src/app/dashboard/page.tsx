"use client";

import { useState, useEffect, Suspense, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import {
  LogOut,
  Clock,
  Play,
  Unlock,
  MessageCircle,
  X,
  Send,
  Search,
} from "lucide-react";
import { formatTimeRemaining } from "@/lib/utils";

type Category = {
  id: string;
  name: string;
  slug: string;
};

type MediaItem = {
  id: string;
  title: string;
  description: string | null;
  type: "video" | "photo";
  file_url: string;
  cover_url: string | null;
  thumbnail_url: string | null;
  category_id: string | null;
  is_featured: boolean;
};

const STEPS = [
  { number: 1, title: "Confirme seu interesse", message: "Marque que deseja liberar o acesso completo." },
  { number: 2, title: "Siga as orientações", message: "Siga as instruções para desbloquear o conteúdo premium." },
  { number: 3, title: "Liberar acesso", message: "Conclua para manter o acesso após o tempo de prévia." },
];

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("sid");

  const [remaining, setRemaining] = useState(300);
  const [expired, setExpired] = useState(false);
  const [showSteps, setShowSteps] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [checked, setChecked] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMsg, setChatMsg] = useState("");
  const [chatHistory, setChatHistory] = useState<{ text: string; from: "user" | "sys" }[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [q, setQ] = useState("");
  const [player, setPlayer] = useState<MediaItem | null>(null);

  useEffect(() => {
    if (!sessionId) {
      router.replace("/");
      return;
    }
    const interval = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setExpired(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [sessionId, router]);

  useEffect(() => {
    fetch("/api/media")
      .then((r) => r.json())
      .then((d) => {
        setCategories(d.categories || []);
        setMedia(d.media || []);
      })
      .catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    return media.filter((m) => {
      if (filter === "featured" && !m.is_featured) return false;
      if (filter !== "all" && filter !== "featured" && m.category_id !== filter) return false;
      if (q && !m.title.toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });
  }, [media, filter, q]);

  const byCategory = useMemo(() => {
    const map: { id: string; name: string; items: MediaItem[] }[] = [];
    const featured = media.filter((m) => m.is_featured);
    if (featured.length) map.push({ id: "featured", name: "Destaques", items: featured });
    categories.forEach((c) => {
      const items = media.filter((m) => m.category_id === c.id);
      if (items.length) map.push({ id: c.id, name: c.name, items });
    });
    const uncat = media.filter((m) => !m.category_id && !m.is_featured);
    if (uncat.length) map.push({ id: "other", name: "Mais conteúdos", items: uncat });
    if (!map.length && media.length) map.push({ id: "all", name: "Conteúdos", items: media });
    return map;
  }, [categories, media]);

  function sendChat() {
    if (!chatMsg.trim()) return;
    setChatHistory((h) => [...h, { text: chatMsg.trim(), from: "user" }]);
    setChatMsg("");
    setTimeout(() => {
      setChatHistory((h) => [
        ...h,
        { text: "Recebemos sua mensagem. Siga as etapas para liberar o acesso completo.", from: "sys" },
      ]);
    }, 600);
  }

  if (expired) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-6 text-center">
        <div className="max-w-sm space-y-4">
          <h1 className="text-2xl font-bold text-white">Prévia encerrada</h1>
          <p className="text-zinc-400 text-sm">Seu tempo de acesso temporário acabou.</p>
          <button onClick={() => setShowSteps(true)} className="btn-primary px-6 py-3 text-sm w-full">
            Liberar acesso completo
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Top bar Pornhub-like */}
      <header className="sticky top-0 z-40 bg-[#1b1b1b] border-b border-black">
        <div className="max-w-7xl mx-auto px-3 h-14 flex items-center gap-3">
          <Image src="/logo.png" alt="VIPFlix" width={100} height={32} className="shrink-0" />
          <div className="flex-1 max-w-md relative hidden sm:block">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar..."
              className="w-full h-9 pl-9 pr-3 rounded-full bg-[#0f0f0f] border border-white/10 text-sm outline-none focus:border-pink-500/40"
            />
          </div>
          <div className="ml-auto flex items-center gap-2 text-xs">
            <span className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-black/50 border border-pink-500/30 text-pink-300">
              <Clock className="w-3.5 h-3.5" />
              {formatTimeRemaining(remaining)}
            </span>
            <button
              onClick={() => setShowSteps(true)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-pink-600 hover:bg-pink-500 text-xs font-semibold"
            >
              <Unlock className="w-3.5 h-3.5" /> Liberar
            </button>
            <button onClick={() => setChatOpen(true)} className="p-2 rounded-full hover:bg-white/10">
              <MessageCircle className="w-4 h-4" />
            </button>
            <button onClick={() => router.push("/")} className="p-2 rounded-full hover:bg-white/10">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
        {/* Category chips */}
        <div className="max-w-7xl mx-auto px-3 pb-2 flex gap-2 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setFilter("all")}
            className={`shrink-0 px-3 py-1 rounded-full text-xs border ${
              filter === "all" ? "bg-pink-600 border-pink-500" : "bg-[#121212] border-white/10 text-zinc-300"
            }`}
          >
            Todos
          </button>
          <button
            onClick={() => setFilter("featured")}
            className={`shrink-0 px-3 py-1 rounded-full text-xs border ${
              filter === "featured" ? "bg-pink-600 border-pink-500" : "bg-[#121212] border-white/10 text-zinc-300"
            }`}
          >
            Destaques
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setFilter(c.id)}
              className={`shrink-0 px-3 py-1 rounded-full text-xs border ${
                filter === c.id ? "bg-pink-600 border-pink-500" : "bg-[#121212] border-white/10 text-zinc-300"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-3 py-4 space-y-8">
        {/* Filtered grid when searching/filtering */}
        {(filter !== "all" || q) && (
          <section>
            <h2 className="text-lg font-semibold mb-3">Resultados</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {filtered.map((item) => (
                <Thumb key={item.id} item={item} onOpen={() => setPlayer(item)} />
              ))}
              {!filtered.length && (
                <p className="col-span-full text-sm text-zinc-500 py-8 text-center">Nenhum conteúdo encontrado.</p>
              )}
            </div>
          </section>
        )}

        {/* Sections by category (default) */}
        {filter === "all" && !q &&
          byCategory.map((section) => (
            <section key={section.id}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-semibold">{section.name}</h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {section.items.map((item) => (
                  <Thumb key={item.id} item={item} onOpen={() => setPlayer(item)} />
                ))}
              </div>
            </section>
          ))}

        {!media.length && (
          <div className="text-center py-16 text-zinc-500 text-sm">
            Nenhum conteúdo publicado ainda. Configure em <code className="text-pink-400">/config</code>.
          </div>
        )}
      </main>

      {/* Player modal */}
      {player && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4" onClick={() => setPlayer(null)}>
          <div
            className="w-full max-w-4xl bg-[#111] rounded-xl overflow-hidden border border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <h3 className="text-sm font-medium truncate pr-4">{player.title}</h3>
              <button onClick={() => setPlayer(null)} className="p-1 hover:bg-white/10 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-video bg-black">
              {player.type === "video" ? (
                <video src={player.file_url} controls autoPlay className="w-full h-full" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={player.file_url} alt={player.title} className="w-full h-full object-contain" />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Steps modal */}
      {showSteps && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-end sm:items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#141414] rounded-2xl border border-pink-500/20 p-5 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold">Liberar acesso</h3>
              <button onClick={() => setShowSteps(false)}>
                <X className="w-5 h-5 text-zinc-400" />
              </button>
            </div>
            <div>
              <p className="text-sm text-zinc-300 font-medium">
                Etapa {STEPS[stepIdx].number}: {STEPS[stepIdx].title}
              </p>
              <p className="text-xs text-zinc-500 mt-1">{STEPS[stepIdx].message}</p>
            </div>
            {stepIdx === 0 && (
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
                Confirmo meu interesse
              </label>
            )}
            <button
              disabled={stepIdx === 0 && !checked}
              onClick={() => {
                if (stepIdx < STEPS.length - 1) setStepIdx((i) => i + 1);
                else setShowSteps(false);
              }}
              className="btn-primary w-full py-2.5 text-sm disabled:opacity-40"
            >
              {stepIdx < STEPS.length - 1 ? "Continuar" : "Concluir"}
            </button>
          </div>
        </div>
      )}

      {/* Chat */}
      {chatOpen && (
        <div className="fixed bottom-4 right-4 z-50 w-[min(100%-2rem,340px)] bg-[#141414] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between px-3 py-2 border-b border-white/10 bg-[#1b1b1b]">
            <span className="text-sm font-medium">Suporte</span>
            <button onClick={() => setChatOpen(false)}>
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="h-56 overflow-y-auto p-3 space-y-2 text-sm">
            {chatHistory.map((m, i) => (
              <div
                key={i}
                className={`px-3 py-2 rounded-xl max-w-[85%] ${
                  m.from === "user" ? "ml-auto bg-pink-600/30" : "bg-white/5"
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>
          <div className="flex gap-2 p-2 border-t border-white/10">
            <input
              value={chatMsg}
              onChange={(e) => setChatMsg(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendChat()}
              className="flex-1 px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-sm outline-none"
              placeholder="Mensagem..."
            />
            <button onClick={sendChat} className="p-2 rounded-lg bg-pink-600">
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Thumb({ item, onOpen }: { item: MediaItem; onOpen: () => void }) {
  const cover = item.cover_url || item.thumbnail_url || "";
  return (
    <button onClick={onOpen} className="text-left group">
      <div
        className="relative aspect-video rounded-lg overflow-hidden bg-[#1a1a1a] border border-white/5 group-hover:border-pink-500/40 transition"
        style={cover ? { backgroundImage: `url(${cover})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
      >
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition flex items-center justify-center">
          <Play className="w-10 h-10 text-white opacity-0 group-hover:opacity-100 drop-shadow-lg transition" fill="white" />
        </div>
        <span className="absolute bottom-1 right-1 text-[10px] font-semibold bg-black/85 px-1.5 py-0.5 rounded">
          {item.type === "video" ? "HD" : "FOTO"}
        </span>
        {item.is_featured && (
          <span className="absolute top-1 left-1 text-[10px] font-bold bg-pink-600 px-1.5 py-0.5 rounded">HOT</span>
        )}
      </div>
      <div className="mt-1.5 text-xs font-medium line-clamp-2 group-hover:text-pink-300 transition">{item.title}</div>
    </button>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-black" />}>
      <DashboardContent />
    </Suspense>
  );
}
