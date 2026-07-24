'use client';
import { useState } from 'react';

export default function InventoryList({ data = [] }) {
    const [searchTerm, setSearchTerm] = useState('');

    // Filter down the array provided by parent props instead of querying dead backend routes
    const filteredInventory = (data || []).filter(item => {
        const product = item.productVariant?.product?.name || item.productName || '';
        const sku = item.productVariant?.sku || item.sku || '';
        return (
            product.toLowerCase().includes(searchTerm.toLowerCase()) ||
            sku.toLowerCase().includes(searchTerm.toLowerCase())
        );
    });

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                    <h3 className="text-lg font-bold text-slate-900">Current Stock Standings</h3>
                    <p className="text-xs text-slate-500">Filtered view of items currently resting in ledger balance</p>
                </div>
                <input
                    type="text"
                    placeholder="Search SKU or Product..."
                    className="px-4 py-2 border border-slate-200 rounded-lg text-sm w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        <th className="p-3">SKU</th>
                        <th className="p-3">Product Name</th>
                        <th className="p-3">Godown Location</th>
                        <th className="p-3 text-right">Available Qty</th>
                        <th className="p-3 text-right">Estimated Value</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredInventory.length === 0 ? (
                        <tr>
                            <td colSpan="5" className="p-6 text-center text-slate-400">
                                No active stock records matching requirements found.
                            </td>
                        </tr>
                    ) : (
                        filteredInventory.map((item, idx) => {
                            const name = item.productVariant?.product?.name || item.productName || 'N/A';
                            const sku = item.productVariant?.sku || item.sku || 'N/A';
                            const godown = item.rack?.room?.godown?.name || item.godown || 'N/A';
                            const qty = item.currentCount ?? item.qty ?? 0;
                            const value = item.value ?? (qty * (item.productVariant?.unitCost || 0));

                            return (
                                <tr key={item.id || idx} className="hover:bg-slate-50/80 transition-colors text-slate-700">
                                    <td className="p-3 font-mono text-xs font-semibold text-slate-900">{sku}</td>
                                    <td className="p-3">{name}</td>
                                    <td className="p-3 text-xs"><span className="bg-slate-100 text-slate-800 px-2 py-0.5 rounded font-medium">{godown}</span></td>
                                    <td className="p-3 text-right font-medium">{qty}</td>
                                    <td className="p-3 text-right text-slate-900 font-semibold">${parseFloat(value).toFixed(2)}</td>
                                </tr>
                            );
                        })
                    )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}