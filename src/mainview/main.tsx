import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { createQueryClient } from "@/lib/query-client";
import { electroview } from "./lib/rpc-client";
import { applyDefaultTheme } from "./lib/apply-theme";
import "./index.css";
import App from "./App";

applyDefaultTheme();

// Initialize Electroview RPC bridge (connects to bun main process)
electroview;

const queryClient = createQueryClient();

createRoot(document.getElementById("root")!).render(
	<StrictMode>
		<QueryClientProvider client={queryClient}>
			<TooltipProvider>
				<App />
			</TooltipProvider>
		</QueryClientProvider>
	</StrictMode>,
);
