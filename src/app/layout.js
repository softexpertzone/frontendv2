'use client'; // Required to use TanStack Query Provider

import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import StoreProvider from '@/store/StoreProvider'; // Import your new provider
import './globals.css';
import SidebarNavigation from '@/components/layout/SidebarNavigation';

export default function RootLayout({ children }) {
    // Initialize the QueryClient
    const [queryClient] = useState(() => new QueryClient({
        defaultOptions: {
            queries: {
                staleTime: 60 * 1000, // 1 minute
                refetchOnWindowFocus: false,
            },
        },
    }));

    return (
        <html lang="en" suppressHydrationWarning={true}>
        <head>
            <link
                rel="stylesheet"
                href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.6.0/css/all.min.css"
            />
        </head>
        <body className="bg-gray-100 text-gray-900 antialiased min-h-screen overflow-x-hidden" suppressHydrationWarning={true}>
        {/* Wrap both the QueryClient and the Redux Store */}
        <StoreProvider>
            <QueryClientProvider client={queryClient}>
                {/* Main Application Container */}
                <div className="flex min-h-screen w-full">

                    {/* Sidebar Component directly (Removed the extra wrapper since SidebarNavigation renders its own <aside>) */}
                    <SidebarNavigation />

                    {/* Main Content Area */}
                    {/* min-w-0 ensures flex items don't overflow viewport, overflow-x-auto allows horizontal scrolling for tables */}
                    <main className="flex-1 flex flex-col min-w-0 bg-white shadow-inner md:w-[calc(100%-16rem)] h-screen overflow-y-auto">

                        {/* pt-16 gives room for the mobile hamburger button so content isn't hidden underneath it */}
                        <div className="p-4 pt-16 md:p-10 w-full overflow-x-auto">
                            {children}
                        </div>

                    </main>
                </div>
            </QueryClientProvider>
        </StoreProvider>
        </body>
        </html>
    );
}