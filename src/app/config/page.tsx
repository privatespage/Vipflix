"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  LayoutDashboard,
  Palette,
  Key,
  Users,
  ListOrdered,
  MousePointerClick,
  Settings,
  Film,
  FolderOpen,
  Plus,
  Trash2,
  Save,
  Menu,
  X,
  Eye,
  EyeOff,
} from "lucide-react";

const MENUS = [
  { id: "overview", label: "Visão geral", icon: LayoutDashboard },
  { id: "media", label: "Mídia", icon: Film },
  { id: "categories", label: "Categorias", icon: FolderOpen },
  { id: "landing", label: "Landing", icon: Palette },
  { id: "tokens", label: "Tokens", icon: Key },
  { id: "users", label: "Usuários", icon: Users },
  { id: "steps", label: "Etapas", icon: ListOrdered },
  { id: "buttons", label: "Botões", icon: MousePointerClick },
  { id: "appearance", label: "Aparência", icon: Settings },
];

type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  cover_url: string | null;
  position: number;
  is_active: boolean;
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
  position: number;
  is_active: boolean;
  is_featured: boolean;
};

function adminHeaders(secret: string) {
  return {
    "Content-Type": "application/json",
    "X-Admin-Secret": secret,
  };
}

export default function ConfigPage() {
  const [activeMenu, setActiveMenu] = useState("media");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [adminSecret, setAdminSecret] = useState("");
  const [secretSaved, setSecretSaved] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [catForm, setCatForm] = useState({ name: "", description: "", cover_url: "" });
  const [mediaForm, setMediaForm] = useState({
    title: "",
    description: "",
    type: "video" as "video" | "photo",
    file_url: "",
    cover_url: "",
    category_id: "",
    is_featured: false,
  });

  useEffect(() => {
    const s = sessionStorage.getItem("vipflix_admin_secret") || "";
    if (s) {
      setAdminSecret(s);
      setSecretSaved(true);
    }
  }, []);

  function saveSecret() {
    sessionStorage.setItem("vipflix_admin_secret", adminSecret);
    setSecretSaved(true);
    setMsg("Secret salvo nesta sessão");
  }

  async function loadAll() {
    if (!adminSecret) return;
    setLoading(true);
    setMsg("");
    try {
      const [c, m] = await Promise.all([
        fetch("/api/admin/categories", { headers: adminHeaders(adminSecret) }),
        fetch("/api/admin/media", { headers: adminHeaders(adminSecret) }),
      ]);
      const cj = await c.json();
      const mj = await m.json();
      if (!c.ok) throw new Error(cj.error || "categorias");
      if (!m.ok) throw new Error(mj.error || "mídia");
      setCategories(cj.categories || []);
      setMedia(mj.media || []);
    } catch (e: any) {
      setMsg("Erro: " + (e.message || "falha ao carregar. Confira ADMIN_SECRET e Supabase."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (secretSaved && adminSecret) loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secretSaved, adminSecret]);

  async function addCategory() {
    if (!catForm.name.trim()) return;
    setLoading(true);
    try {
      const r = await fetch("/api/admin/categories", {
        method: "POST",
        headers: adminHeaders(adminSecret),
        body: JSON.stringify(catForm),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setCatForm({ name: "", description: "", cover_url: "" });
      await loadAll();
      setMsg("Categoria criada");
    } catch (e: any) {
      setMsg("Erro categoria: " + e.message);
    } finally {
      setLoading(false);
    }
  }

  async function toggleCategory(cat: Category) {
    await fetch("/api/admin/categories", {
      method: "PATCH",
      headers: adminHeaders(adminSecret),
      body: JSON.stringify({ id: cat.id, is_active: !cat.is_active }),
    });
    await loadAll();
  }

  async function deleteCategory(id: string) {
    if (!confirm("Excluir categoria?")) return;
    await fetch(`/api/admin/categories?id=${id}`, {
      method: "DELETE",
      headers: adminHeaders(adminSecret),
    });
    await loadAll();
  }

  async function addMedia() {
    if (!mediaForm.title.trim() || !mediaForm.file_url.trim()) {
      setMsg("Título e URL do arquivo são obrigatórios");
      return;
    }
    setLoading(true);
    try {
      const r = await fetch("/api/admin/media", {
        method: "POST",
        headers: adminHeaders(adminSecret),
        body: JSON.stringify({
          ...mediaForm,
          category_id: mediaForm.category_id || null,
        }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setMediaForm({
        title: "",
        description: "",
        type: "video",
        file_url: "",
        cover_url: "",
        category_id: "",
        is_featured: false,
      });
      await loadAll();
      setMsg("Mídia adicionada ao dashboard");
    } catch (e: any) {
      setMsg("Erro mídia: " + e.message);
    } finally {
      setLoading(false);
    }
  }

  async function toggleMedia(item: MediaItem) {
    await fetch("/api/admin/media", {
      method: "PATCH",
      headers: adminHeaders(adminSecret),
      body: JSON.stringify({ id: item.id, is_active: !item.is_active }),
    });
    await loadAll();
  }

  async function deleteMedia(id: string) {
    if (!confirm("Excluir mídia?")) return;
    await fetch(`/api/admin/media?id=${id}`, {
      method: "DELETE",
      headers: adminHeaders(adminSecret),
    });
    await loadAll();
  }

  const catName = useMemo(() => {
    const m: Record<string, string> = {};
    categories.forEach((c) => (m[c.id] = c.name));
    return m;
  }, [categories]);

  return (
    <div className="min-h-screen bg-[#0b0b0b] text-white flex">
      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 inset-x-0 z-40 h-14 bg-[#0b0b0b]/95 border-b border-white/10 flex items-center px-3 gap-3">
        <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg hover:bg-white/5">
          <Menu className="w-5 h-5" />
        </button>
        <Image src="/logo.png" alt="VIPFlix" width={96} height={32} />
      </div>

      {/* Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-50 h-dvh w-64 bg-[#111] border-r border-white/10 flex flex-col transition-transform md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-14 px-4 border-b border-white/10 flex items-center justify-between shrink-0">
          <Image src="/logo.png" alt="VIPFlix" width={110} height={36} />
          <button className="md:hidden p-2" onClick={() => setSidebarOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {MENUS.map((m) => {
            const Icon = m.icon;
            const active = activeMenu === m.id;
            return (
              <button
                key={m.id}
                onClick={() => {
                  setActiveMenu(m.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${
                  active
                    ? "bg-pink-600/20 text-pink-300 border border-pink-500/30"
                    : "text-zinc-400 hover:bg-white/5 hover:text-white border border-transparent"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {m.label}
              </button>
            );
          })}
        </nav>
        <div className="p-3 border-t border-white/10 text-[11px] text-zinc-500">
          Config web-first · Supabase
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 min-w-0 pt-14 md:pt-0">
        <header className="sticky top-0 z-30 h-14 border-b border-white/10 bg-[#0b0b0b]/90 backdrop-blur flex items-center justify-between px-4 md:px-6">
          <div>
            <h1 className="text-sm font-semibold tracking-wide">
              {MENUS.find((m) => m.id === activeMenu)?.label || "Config"}
            </h1>
            <p className="text-[11px] text-zinc-500">Painel administrativo VIPFlix</p>
          </div>
          <button
            onClick={loadAll}
            disabled={loading || !secretSaved}
            className="text-xs px-3 py-1.5 rounded-lg border border-white/10 hover:bg-white/5 disabled:opacity-40"
          >
            Atualizar
          </button>
        </header>

        <div className="p-4 md:p-6 max-w-6xl space-y-5">
          {/* Auth box */}
          <section className="rounded-xl border border-white/10 bg-[#141414] p-4">
            <label className="text-xs text-zinc-400 block mb-2">ADMIN_SECRET (mesmo do .env)</label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="password"
                value={adminSecret}
                onChange={(e) => setAdminSecret(e.target.value)}
                className="flex-1 px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-sm outline-none focus:border-pink-500/50"
                placeholder="Cole o ADMIN_SECRET"
              />
              <button onClick={saveSecret} className="btn-primary px-4 py-2 text-sm rounded-lg">
                Conectar
              </button>
            </div>
            {msg && <p className="mt-2 text-xs text-pink-300">{msg}</p>}
          </section>

          {activeMenu === "overview" && (
            <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: "Categorias", value: categories.length },
                { label: "Mídias", value: media.length },
                { label: "Ativas", value: media.filter((m) => m.is_active).length },
                { label: "Destaques", value: media.filter((m) => m.is_featured).length },
              ].map((s) => (
                <div key={s.label} className="rounded-xl border border-white/10 bg-[#141414] p-4">
                  <div className="text-2xl font-bold text-pink-400">{s.value}</div>
                  <div className="text-xs text-zinc-500 mt-1">{s.label}</div>
                </div>
              ))}
            </section>
          )}

          {activeMenu === "categories" && (
            <section className="space-y-4">
              <div className="rounded-xl border border-white/10 bg-[#141414] p-4 space-y-3">
                <h2 className="text-sm font-semibold flex items-center gap-2">
                  <Plus className="w-4 h-4 text-pink-400" /> Nova categoria
                </h2>
                <input
                  className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-sm"
                  placeholder="Nome"
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                />
                <input
                  className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-sm"
                  placeholder="Descrição (opcional)"
                  value={catForm.description}
                  onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                />
                <input
                  className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-sm"
                  placeholder="URL da capa (CDN)"
                  value={catForm.cover_url}
                  onChange={(e) => setCatForm({ ...catForm, cover_url: e.target.value })}
                />
                <button onClick={addCategory} className="btn-primary px-4 py-2 text-sm rounded-lg flex items-center gap-2">
                  <Save className="w-4 h-4" /> Salvar categoria
                </button>
              </div>
              <div className="space-y-2">
                {categories.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#141414] p-3"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{c.name}</div>
                      <div className="text-[11px] text-zinc-500">{c.slug}</div>
                    </div>
                    <button
                      onClick={() => toggleCategory(c)}
                      className="p-2 rounded-lg hover:bg-white/5 text-zinc-400"
                      title="Ativar/desativar"
                    >
                      {c.is_active ? <Eye className="w-4 h-4 text-green-400" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => deleteCategory(c.id)}
                      className="p-2 rounded-lg hover:bg-white/5 text-zinc-400 hover:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {!categories.length && (
                  <p className="text-sm text-zinc-500">Nenhuma categoria. Crie a primeira acima.</p>
                )}
              </div>
            </section>
          )}

          {activeMenu === "media" && (
            <section className="space-y-4">
              <div className="rounded-xl border border-white/10 bg-[#141414] p-4 space-y-3">
                <h2 className="text-sm font-semibold flex items-center gap-2">
                  <Plus className="w-4 h-4 text-pink-400" /> Adicionar mídia ao dashboard
                </h2>
                <p className="text-[11px] text-zinc-500">
                  Use links do Cloudflare R2 / CDN. O arquivo não fica no código-fonte.
                </p>
                <div className="grid sm:grid-cols-2 gap-2">
                  <input
                    className="px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-sm"
                    placeholder="Título"
                    value={mediaForm.title}
                    onChange={(e) => setMediaForm({ ...mediaForm, title: e.target.value })}
                  />
                  <select
                    className="px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-sm"
                    value={mediaForm.type}
                    onChange={(e) =>
                      setMediaForm({ ...mediaForm, type: e.target.value as "video" | "photo" })
                    }
                  >
                    <option value="video">Vídeo</option>
                    <option value="photo">Foto</option>
                  </select>
                </div>
                <input
                  className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-sm"
                  placeholder="URL do arquivo (vídeo/foto)"
                  value={mediaForm.file_url}
                  onChange={(e) => setMediaForm({ ...mediaForm, file_url: e.target.value })}
                />
                <input
                  className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-sm"
                  placeholder="URL da capa/thumbnail"
                  value={mediaForm.cover_url}
                  onChange={(e) => setMediaForm({ ...mediaForm, cover_url: e.target.value })}
                />
                <select
                  className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-sm"
                  value={mediaForm.category_id}
                  onChange={(e) => setMediaForm({ ...mediaForm, category_id: e.target.value })}
                >
                  <option value="">Sem categoria</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <label className="flex items-center gap-2 text-sm text-zinc-300">
                  <input
                    type="checkbox"
                    checked={mediaForm.is_featured}
                    onChange={(e) => setMediaForm({ ...mediaForm, is_featured: e.target.checked })}
                  />
                  Destaque
                </label>
                <button onClick={addMedia} className="btn-primary px-4 py-2 text-sm rounded-lg flex items-center gap-2">
                  <Save className="w-4 h-4" /> Publicar no dashboard
                </button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {media.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl overflow-hidden border border-white/10 bg-[#141414] group"
                  >
                    <div
                      className="aspect-video bg-zinc-900 relative bg-cover bg-center"
                      style={{
                        backgroundImage: item.cover_url || item.thumbnail_url
                          ? `url(${item.cover_url || item.thumbnail_url})`
                          : undefined,
                      }}
                    >
                      <span className="absolute bottom-1 right-1 text-[10px] bg-black/80 px-1.5 py-0.5 rounded">
                        {item.type === "video" ? "VIDEO" : "FOTO"}
                      </span>
                      {!item.is_active && (
                        <span className="absolute top-1 left-1 text-[10px] bg-red-600/90 px-1.5 py-0.5 rounded">
                          OFF
                        </span>
                      )}
                    </div>
                    <div className="p-2.5">
                      <div className="text-xs font-medium truncate">{item.title}</div>
                      <div className="text-[10px] text-zinc-500 truncate">
                        {item.category_id ? catName[item.category_id] || "—" : "Sem categoria"}
                      </div>
                      <div className="flex gap-1 mt-2">
                        <button
                          onClick={() => toggleMedia(item)}
                          className="flex-1 text-[11px] py-1 rounded bg-white/5 hover:bg-white/10"
                        >
                          {item.is_active ? "Ocultar" : "Ativar"}
                        </button>
                        <button
                          onClick={() => deleteMedia(item.id)}
                          className="px-2 py-1 rounded bg-white/5 hover:bg-red-500/20 text-zinc-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {!media.length && (
                <p className="text-sm text-zinc-500">Nenhuma mídia. Adicione links de CDN acima.</p>
              )}
            </section>
          )}

          {activeMenu !== "overview" &&
            activeMenu !== "media" &&
            activeMenu !== "categories" && (
              <section className="rounded-xl border border-white/10 bg-[#141414] p-5 text-sm text-zinc-400">
                Módulo <strong className="text-zinc-200">{activeMenu}</strong> mantido. Use a aba{" "}
                <strong className="text-pink-300">Mídia</strong> e{" "}
                <strong className="text-pink-300">Categorias</strong> para alimentar o dashboard via
                Supabase.
              </section>
            )}
        </div>
      </main>
    </div>
  );
}
