import type { ElectrobunConfig } from "electrobun";

export default {
	app: {
		name: "Lazier",
		identifier: "app.lazier.desktop",
		version: "0.1.0",
	},
	build: {
		copy: {
			"dist/index.html": "views/mainview/index.html",
			"dist/assets": "views/mainview/assets",
			"drizzle": "drizzle",
		},
		watchIgnore: [],
		mac: {
			bundleCEF: false,
		},
		linux: {
			bundleCEF: false,
		},
		win: {
			bundleCEF: false,
		},
	},
	release: {
		baseUrl: "https://lazier.app/releases",
		generatePatch: true,
	},
} satisfies ElectrobunConfig;
