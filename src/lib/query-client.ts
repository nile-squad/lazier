import { QueryClient } from "@tanstack/react-query";

/** Factory for creating a root QueryClient instance.
 *  StaleTime of 1 minute avoids immediate refetch on mount. */
export function createQueryClient() {
	return new QueryClient({
		defaultOptions: {
			queries: {
				staleTime: 60_000,
				refetchOnWindowFocus: false,
			},
		},
	});
}
