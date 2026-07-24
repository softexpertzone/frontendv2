'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function SidebarNavigation() {
    const pathname = usePathname();
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    // Protects the root '/' or exact base routes from matching subpaths incorrectly
    const isActive = (path) => {
        // Exact match for base URLs with query params (like directories)
        if (path.includes('?')) {
            const basePath = path.split('?')[0];
            return pathname === basePath;
        }
        if (path === '/dashboard') return pathname === '/dashboard';
        return pathname === path || pathname.startsWith(`${path}/`);
    };

    return (
        <>
            {/* Mobile Menu Trigger */}
            <button
                className="md:hidden fixed top-4 left-4 z-50 p-2 bg-slate-900 text-white rounded shadow-md"
                onClick={() => setIsMobileOpen(!isMobileOpen)}
                aria-label="Toggle Navigation Menu"
            >
                {isMobileOpen ? '✕' : '☰'}
            </button>

            {/* Sidebar Container */}
            <aside className={`fixed md:sticky top-0 left-0 h-screen w-64 bg-slate-900 text-white flex flex-col z-50 transition-transform ${isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>

                {/* Branding */}
                <div className="h-16 flex items-center px-6 bg-slate-950 font-bold tracking-wider text-blue-500 border-b border-slate-800">
                    STOCKINVENTORY
                </div>

                {/* Register Action */}
                <div className="p-4">
                    <Link
                        href="/partners/register"
                        className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded text-[13px] font-semibold transition-colors shadow-sm"
                    >
                        <span>＋</span> Register New Partner
                    </Link>
                </div>

                <nav className="flex-1 overflow-y-auto py-2 custom-scrollbar">
                    {[
                        {
                            title: 'DASHBOARD',
                            links: [
                                { href: '/dashboard', label: 'Overview' }
                            ]
                        },
                        {
                            title: 'WAREHOUSE SETUP',
                            links: [
                                { href: '/warehouse/setup', label: 'Unified Layout Manager' },
                                { href: '/warehouse/layout', label: 'Visual Map (Live)' }
                            ]
                        },
                        {
                            title: 'WAREHOUSE OPS',
                            links: [
                                { href: '/inventory/ledger', label: 'Stock Ledger' },
                                { href: '/inventory/transfer', label: 'Internal Transfer' }
                            ]
                        },
                        {
                            title: 'PROCUREMENT',
                            links: [
                                { href: '/purchase/new', label: 'New PO' },
                                { href: '/warehouse/putaway', label: 'Smart Putaway' },
                                { href: '/inventory/grn', label: 'GRN Processing' }
                            ]
                        },
                        {
                            title: 'CATALOG',
                            links: [
                                { href: '/catalog', label: 'Categories' },
                                { href: '/catalog/brand', label: 'Brands / Sub-Brands' },
                                { href: '/catalog/attributes', label: 'Product Attributes' },
                                { href: '/catalog/product', label: 'Register Product' }
                            ]
                        },
                        {
                            title: 'SYSTEM SETTINGS',
                            links: [
                                { href: '/settings/uoms', label: 'Units of Measure' },
                                { href: '/settings/taxes', label: 'Tax Configuration' }
                            ]
                        },
                        {
                            title: 'SALES & PARTNERS',
                            links: [
                                { href: '/checkout', label: 'Checkout / Sales' },
                                { href: '/sales/orders', label: 'Sales Orders List' },
                                { href: '/partners/directory?type=VENDOR', label: 'Supplier Directory' },
                                { href: '/partners/directory?type=BUYER', label: 'Buyer Directory' }
                            ]
                        }
                    ].map((section) => (
                        <div key={section.title} className="mb-6">
                            <p className="px-6 text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 select-none">
                                {section.title}
                            </p>
                            <div className="space-y-0.5">
                                {section.links.map((link) => (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        onClick={() => setIsMobileOpen(false)}
                                        className={`block px-6 py-2 text-[13px] font-medium transition-all border-l-4 ${
                                            isActive(link.href)
                                                ? 'bg-slate-800 text-blue-400 border-blue-500'
                                                : 'text-slate-300 border-transparent hover:text-white hover:bg-slate-800 hover:border-slate-700'
                                        }`}
                                    >
                                        {link.label}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    ))}
                </nav>

                {/* Footer Info */}
                <div className="p-4 border-t border-slate-800 bg-slate-950 text-[10px] text-slate-600 leading-tight">
                    Engine v2026.01<br />
                    Connected to Central Database
                </div>
            </aside>
        </>
    );
}