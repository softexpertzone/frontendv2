'use client';
import { useState, useEffect } from 'react';

export default function WarehouseStockPage() {
    const [inventory, setInventory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchInventory = async () => {
            try {
                const res = await fetch('http://localhost:5000/api/warehouse/stock-levels');
                const result = await res.json();

                if (result.success) {
                    setInventory(Array.isArray(result.data) ? result.data : []);
                }
            } catch (err) {
                console.error("Failed to load warehouse stock:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchInventory();
    }, []);

    if (loading) return <div className="p-8 text-center text-gray-500 font-medium">Scanning Warehouse Racks...</div>;

    return (
        <div className="p-8 max-w-6xl mx-auto bg-gray-50 min-h-screen">
            <h1 className="text-2xl font-bold mb-2 text-gray-800">Live Warehouse Inventory</h1>
            <p className="text-sm text-gray-500 mb-6">Real-time tracking of physical product placement.</p>

            <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
                <table className="w-full border-collapse text-left">
                    <thead>
                    <tr className="bg-gray-100 border-b text-sm font-semibold text-gray-700">
                        <th className="p-4">Product Variant</th>
                        <th className="p-4">Physical Location (Godown ➔ Room ➔ Rack)</th>
                        <th className="p-4 text-right">Current Stock</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y text-sm">
                    {inventory.length === 0 ? (
                        <tr>
                            <td colSpan="3" className="p-8 text-center text-gray-400 italic">No inventory tracked in system storage yet.</td>
                        </tr>
                    ) : (
                        inventory.map((item) => (
                            <tr key={item.id} className="hover:bg-blue-50/50 transition">
                                <td className="p-4">
                                    <div className="font-bold text-gray-900">
                                        {/* FIX 1: Changed productVariant to variant */}
                                        {item.variant?.product?.name || item.variant?.name || 'Unnamed Product'}
                                    </div>
                                    <div className="text-xs font-mono text-gray-500">ID: {item.id}</div>
                                </td>
                                <td className="p-4">
                                    {item.rack ? (
                                        <div className="flex items-center gap-2">
                                            <span className="bg-slate-100 text-slate-700 px-2 py-1 rounded font-medium text-xs border border-slate-200">
                                                🏢 {item.rack.room?.godown?.name || 'Unknown Godown'}
                                            </span>
                                            <span className="text-gray-300">➔</span>
                                            <span className="bg-indigo-50 text-indigo-700 px-2 py-1 rounded font-medium text-xs border border-indigo-100">
                                                🚪 {item.rack.room?.name || 'Unknown Room'}
                                            </span>
                                            <span className="text-gray-300">➔</span>
                                            <span className="bg-emerald-50 text-emerald-700 px-2 py-1 rounded font-medium text-xs border border-emerald-100">
                                                📍 {item.rack.name || 'Unknown Rack'}
                                            </span>
                                        </div>
                                    ) : (
                                        <span className="text-xs text-red-600 font-medium bg-red-50 px-2 py-1 rounded border border-red-100">
                                            ⚠️ Floating Stock (No Rack Assigned)
                                        </span>
                                    )}
                                </td>
                                <td className="p-4 text-right">
                                    <span className="font-bold text-gray-900 text-base">
                                        {/* FIX 2: Changed quantityCount to quantity */}
                                        {item.quantity || 0}
                                    </span>
                                    <span className="text-gray-500 text-xs ml-1">units</span>
                                </td>
                            </tr>
                        ))
                    )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}