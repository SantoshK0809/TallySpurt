import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { Toaster } from "sonner";

import queryClient from "../../lib/queryClient";
import { AuthProvider } from "../../context/AuthContext.jsx";
import { StoreProvider } from "../../lib/Store";

export default function AppProviders({ children }) {
    return (
        <QueryClientProvider client={queryClient}>
            <AuthProvider>
                <StoreProvider>
                    {children}
                    <Toaster position="top-right" />
                </StoreProvider>
            </AuthProvider>
            {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
        </QueryClientProvider>
    );
}
