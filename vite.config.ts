import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
	plugins: [react(), tailwindcss()],
	root: "src/mainview",
	resolve: {
		alias: {
			"@": path.resolve(__dirname, "./src"),
		},
	},
	optimizeDeps: {
		// delta-agents is Bun-side (main process), not webview.
		// Its optional peers (liteparse, exa-js, sharp) aren't installed.
		exclude: ["delta-agents", "@llamaindex/liteparse", "exa-js", "sharp"],
	},
	build: {
		outDir: "../../dist",
		emptyOutDir: true,
		rollupOptions: {
			// Externalize Bun-side packages — they run in Node, not the webview
			external: ["delta-agents", "@llamaindex/liteparse", "exa-js", "sharp"],
		},
	},
	server: {
		port: 5173,
		strictPort: true,
	},
});
