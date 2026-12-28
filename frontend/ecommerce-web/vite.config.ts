import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";

const srcDir = fileURLToPath(new URL("./src", import.meta.url));
const rootDir = fileURLToPath(new URL("../..", import.meta.url));

function normalizeUrl(rawUrl: string | undefined, fallbackHost: string, fallbackPort: string): string {
    if (!rawUrl || !rawUrl.trim()) {
        return `http://${fallbackHost}:${fallbackPort}`;
    }

    const trimmed = rawUrl.trim().replace(/\/+$/, "");
    const withScheme = trimmed.includes("://") ? trimmed : `http://${trimmed}`;

    try {
        const parsed = new URL(withScheme);
        if (!parsed.port && fallbackPort) {
            parsed.port = fallbackPort;
        }
        return parsed.toString().replace(/\/+$/, "");
    } catch {
        return withScheme;
    }
}

export default defineConfig(({ mode }) => {
    const rootEnv = loadEnv(mode, rootDir, ["FE_", "BE_"]);
    const localEnv = loadEnv(mode, process.cwd(), "APP_");

    const feUrlHost = rootEnv.FE_URL
        ? (() => {
              try {
                  return new URL(
                      rootEnv.FE_URL.includes("://") ? rootEnv.FE_URL : `http://${rootEnv.FE_URL}`
                  ).hostname;
              } catch {
                  return undefined;
              }
          })()
        : undefined;

    const host =
        localEnv.APP_HOST ||
        (rootEnv.FE_HOST && rootEnv.FE_HOST !== "localhost" ? rootEnv.FE_HOST : undefined) ||
        feUrlHost ||
        rootEnv.FE_HOST ||
        "localhost";
    const port = Number(localEnv.APP_PORT || rootEnv.FE_PORT || 5173);
    const previewPort = Number(localEnv.APP_PREVIEW_PORT || rootEnv.FE_PREVIEW_PORT || 4173);
    const apiTarget = normalizeUrl(
        localEnv.APP_API_PROXY_TARGET || rootEnv.BE_URL,
        rootEnv.BE_HOST || "localhost",
        rootEnv.BE_PORT || "5234"
    );

    return {
        plugins: [react(), tailwindcss()],
        resolve: {
            alias: {
                "@": srcDir
            }
        },
        server: {
            host,
            port,
            strictPort: true,
            proxy: {
                "/api": {
                    target: apiTarget,
                    changeOrigin: true
                },
                "/health": {
                    target: apiTarget,
                    changeOrigin: true
                },
                "/uploads": {
                    target: apiTarget,
                    changeOrigin: true
                }
            }
        },
        preview: {
            host,
            port: previewPort,
            strictPort: true
        }
    };
});
