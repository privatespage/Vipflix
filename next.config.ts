import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  // Cloudflare não faz otimização de imagens do Next
  images: {
    unoptimized: true,
  },
};

export default nextConfig;

// Permite acessar bindings da Cloudflare no `next dev`
initOpenNextCloudflareForDev();
