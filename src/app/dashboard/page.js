// src/app/dashboard/page.js
'use client';
import { useState, useEffect } from 'react';
import apiClient from '../../api/axiosConfig';
import InventoryList from '../../components/InventoryList';

export default function DashboardPage() {
    const [stats, setStats] = useState(null);
    const [inventory, setInventory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                const [statRes, invRes] = await Promise.all([
                    apiClient.get('/api/dashboard/stats'),
                    apiClient.get('/api/inventory/ledger-data')
                ]);
                setStats(statRes.data.data);
                setInventory(invRes.data.data);
            } catch (err) {
                console.error("Dashboard Load Error:", err);
                setError("Failed to load dashboard data. Please check the backend connection.");
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen bg-[#f9fafb] p-8 flex items-center justify-center">
                <div className="text-[11px] font-bold text-gray-500 uppercase tracking-widest animate-pulse">
                    Initializing Command Center...
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-[#f9fafb] p-8 flex items-center justify-center">
                <div className="bg-white border border-red-200 rounded-sm shadow-sm p-6 max-w-md w-full relative">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-red-500 rounded-t-sm"></div>
                    <p className="text-red-700 font-medium text-sm">{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#f9fafb] p-4 md:p-8 text-[#374151]">
            <div className="max-w-7xl mx-auto flex flex-col h-full gap-6">

                {/* HEADER */}
                <header>
                    <h2 className="text-2xl font-bold text-[#374151] tracking-tight uppercase">Warehouse Command Center</h2>
                    <p className="text-sm text-gray-500 mt-1 uppercase tracking-wider text-[11px] font-semibold">
                        Live inventory and performance tracking
                    </p>
                </header>

                {/* KPI Section */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* KPI 1: Accounts Receivable */}
                    <div className="bg-white border border-gray-200 rounded-sm shadow-sm relative pt-1 overflow-hidden">
                        <div className="absolute top-0 left-0 right-0 h-1 bg-[#017E84]"></div>
                        <div className="p-5 md:p-6">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                                Accounts Receivable
                            </p>
                            <h3 className="text-2xl md:text-3xl font-bold text-[#374151]">
                                ${stats?.totalAR?.toLocaleString() || 0}
                            </h3>
                        </div>
                    </div>

                    {/* KPI 2: Low Stock Alerts */}
                    <div className="bg-white border border-gray-200 rounded-sm shadow-sm relative pt-1 overflow-hidden">
                        <div className="absolute top-0 left-0 right-0 h-1 bg-amber-500"></div>
                        <div className="p-5 md:p-6">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                                Low Stock Alerts
                            </p>
                            <h3 className="text-2xl md:text-3xl font-bold text-[#374151]">
                                {stats?.lowStockCount || 0}
                            </h3>
                        </div>
                    </div>

                    {/* KPI 3: Today's Revenue */}
                    <div className="bg-white border border-gray-200 rounded-sm shadow-sm relative pt-1 overflow-hidden">
                        <div className="absolute top-0 left-0 right-0 h-1 bg-green-600"></div>
                        <div className="p-5 md:p-6">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                                {"Today's Revenue"}
                            </p>
                            <h3 className="text-2xl md:text-3xl font-bold text-[#374151]">
                                ${stats?.dailySales?.toLocaleString() || 0}
                            </h3>
                        </div>
                    </div>
                </div>

                {/* Inventory Ledger View Card Wrapper */}
                <div className="bg-white rounded-sm border border-gray-200 shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-[#017E84] z-10"></div>
                    <div className="p-4 sm:p-6 pt-6 sm:pt-8">
                        <InventoryList data={inventory} />
                    </div>
                </div>
            </div>
        </div>
    );
}