# VIPFlix

Plataforma de perfis temporários e streaming — identidade premium, feminina e levemente sensual.

## Deploy na Cloudflare (Workers + OpenNext)

O projeto usa Next.js 16, que **não é compatível** com `@cloudflare/next-on-pages` (descontinuado).
Por isso o deploy agora usa `@opennextjs/cloudflare` e roda em **Workers** (não em Pages).

### Criar o projeto no painel

1. **Workers & Pages → Create → Import a repository** (GitHub `wlcpaim/Vipflix`).
2. Preencha:

| Campo | Valor |
|-------|-------|
| **Build command** | `npm run build` (já executa o build do OpenNext) |
| **Deploy command** | `npx wrangler deploy` |
| **Root directory** | `/` |
| **Node.js version** (variável `NODE_VERSION`) | `20` ou superior |

3. O nome do Worker deve ser igual ao campo `name` do `wrangler.jsonc` (`vipflix`).

> Um projeto antigo criado como **Pages** não serve: crie um novo como Worker e, se quiser, aponte o domínio para ele.

### Variáveis de ambiente

Em **Settings → Variables and Secrets**:

```
ADMIN_SECRET=sua-chave-secreta-forte
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
NEXT_PUBLIC_APP_URL=https://seu-dominio
```

As `NEXT_PUBLIC_*` precisam existir também como **Build variables**, pois são embutidas no build.

### Desenvolvimento local

```bash
npm install
cp .env.example .env.local
npm run dev
```

### Testar o build do Cloudflare localmente

```bash
npm run preview   # build + servidor local do Worker
npm run deploy    # build + deploy via wrangler (requer login: npx wrangler login)
```

---

**VIPFlix** — Acesso temporário de 5 minutos, tutorial configurável e dashboard estilo streaming.

## Supabase (mídia + dashboard)

1. Crie um projeto em https://supabase.com
2. SQL Editor → cole e execute `supabase/schema.sql`
3. Em Project Settings → API, copie URL, anon key e service_role
4. Configure no `.env.local` e nas variáveis do Worker:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ADMIN_SECRET=
```

5. Em `/config`, cole o `ADMIN_SECRET`, crie categorias e adicione mídia com URLs do R2/CDN.
6. O `/dashboard` carrega categorias e mídias ativas via `/api/media`.
