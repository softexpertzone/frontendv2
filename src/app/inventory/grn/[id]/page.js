'use client';

import { use, useEffect, useState } from 'react';
import { apiFetch } from '@/lib/apiFetcher';
import { useRouter } from 'next/navigation';

export default function ProcessGRNPage({ params }) {
    // Unwrapping params using React 'use' hook
    const { id } = use(params);
    const router = useRouter();

    // 1. ALL STATE HOOKS AT THE TOP LEVEL
    const [po, setPo] = useState(null);
    const [godowns, setGodowns] = useState([]);
    const [selectedGodown, setSelectedGodown] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [receiptItems, setReceiptItems] = useState([]);

    // 2. DATA FETCHING EFFECT
    useEffect(() => {
        if (!id) return;

        const fetchData = async () => {
            setLoading(true);
            try {
                // Fetch both PO and Godowns in parallel
                const [poRes, godownRes] = await Promise.all([
                    apiFetch(`/api/purchase/orders/${id}`),
                    apiFetch('/api/warehouse/godowns')
                ]);

                // Handle PO Data
                if (poRes?.data?.data) {
                    const poData = poRes.data.data;
                    setPo(poData);
                    setReceiptItems(poData.items.map(item => ({
                        variantId: item.productVariantId,
                        qty: item.quantityCount,
                        name: item.productVariant?.product?.name || 'Unknown Product'
                    })));
                } else {
                    setError("Purchase Order data structure is missing.");
                }

                // Handle Godown Data
                const actualGodowns = godownRes?.data?.data || godownRes?.data || [];
                if (Array.isArray(actualGodowns)) {
                    setGodowns(actualGodowns);
                } else {
                    setGodowns([]);
                }

            } catch (err) {
                console.error("Fetch error:", err);
                setError("Failed to load page data.");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    // 3. HANDLERS
    const handleUpdateQty = (index, newQty) => {
        const updated = [...receiptItems];
        updated[index].qty = parseInt(newQty) || 0;
        setReceiptItems(updated);
    };

    const handleReceive = async () => {
        if (!selectedGodown) {
            alert("Please select a receiving warehouse.");
            return;
        }

        setSubmitting(true);
        try {
            const payload = {
                purchaseOrderId: id,
                godownId: selectedGodown,
                items: receiptItems.map(item => ({
                    variantId: item.variantId,
                    qty: parseInt(item.qty) || 0
                }))
            };

            // Using standard fetch to hit your Next.js route proxy
            // This ensures we are bypassing apiFetch's internal URL manipulation
            const response = await fetch('/api/purchase/process-grn', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': localStorage.getItem('token') ? `Bearer ${localStorage.getItem('token')}` : ''
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || data.error || "Failed to process GRN");
            }

            alert("GRN Processed successfully!");
            router.push('/inventory/grn');
        } catch (err) {
            console.error("GRN Processing Error:", err);
            alert(`Error: ${err.message}`);
        } finally {
            setSubmitting(false);
        }
    };

    // 4. RENDER
    if (loading) {
        return (
            <div className="min-h-screen bg-[#f9fafb] flex items-center justify-center w-full">
                <div className="flex items-center gap-3 text-[#017E84] font-medium">
                    <svg className="animate-spin h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    Loading order details...
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-[#f9fafb] p-8 w-full flex justify-center">
                <div className="bg-red-50 text-red-600 p-4 rounded border border-red-200 max-w-lg w-full text-center">
                    {error}
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#f9fafb] text-[#374151] font-sans w-full pb-12 overflow-x-hidden">

            {/* Header Bar */}
            <div className="bg-white border-b border-gray-300 px-4 md:px-6 py-4 flex items-center justify-between w-full relative z-20 shadow-sm">
                <h1 className="text-lg md:text-xl font-semibold text-gray-800 tracking-tight">
                    Process Receipt for PO <span className="text-[#017E84] font-mono ml-1">#{po?.purchaseNumber || id}</span>
                </h1>
            </div>

            <div className="max-w-4xl mx-auto py-6 px-4 sm:px-6 lg:px-8 w-full space-y-6">

                {/* Warehouse Selection Card */}
                <div className="bg-white shadow-sm border border-gray-200 rounded-sm overflow-hidden w-full relative">
                    <div className="h-1 bg-[#017E84] w-full absolute top-0 left-0"></div>

                    <div className="p-5 sm:p-6 pt-7 sm:pt-8">
                        <label className="block text-xs sm:text-sm font-bold text-gray-500 uppercase tracking-wide mb-3">
                            Receive into Warehouse
                        </label>
                        <select
                            className="w-full border border-gray-300 rounded-sm px-4 py-3 bg-gray-50 text-gray-800 font-medium text-sm focus:outline-none focus:ring-2 focus:ring-[#017E84]/50 focus:border-[#017E84] transition-all cursor-pointer appearance-none"
                            value={selectedGodown}
                            onChange={(e) => setSelectedGodown(e.target.value)}
                        >
                            <option value="" disabled>-- Select a warehouse --</option>
                            {godowns.map(g => (
                                <option key={g.id} value={g.id}>{g.name}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Items Receipt Card */}
                <div className="bg-white shadow-sm border border-gray-200 rounded-sm overflow-hidden w-full relative">
                    <div className="h-1 bg-[#017E84] w-full absolute top-0 left-0"></div>

                    <div className="p-4 sm:p-6 pt-7 sm:pt-8 flex flex-col h-full">

                        <div className="w-full overflow-x-auto">
                            <table className="w-full text-left border-collapse min-w-[500px]">
                                <thead>
                                <tr className="border-b-2 border-gray-200 bg-gray-50/50">
                                    <th className="p-4 font-bold text-gray-500 text-xs uppercase tracking-wider w-[70%]">Item</th>
                                    <th className="p-4 font-bold text-gray-500 text-xs uppercase tracking-wider text-right w-[30%]">Qty Received</th>
                                </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                {receiptItems.length > 0 ? receiptItems.map((item, index) => (
                                    <tr key={index} className="hover:bg-teal-50/30 transition-colors group">
                                        <td className="p-4 text-sm font-semibold text-gray-800 align-middle">
                                            {item.name}
                                        </td>
                                        <td className="p-4 text-right align-middle">
                                            <input
                                                type="number"
                                                value={item.qty}
                                                onChange={(e) => handleUpdateQty(index, e.target.value)}
                                                className="w-24 sm:w-28 text-center border border-gray-300 rounded-sm px-3 py-2 bg-white text-gray-900 font-bold text-sm focus:outline-none focus:ring-2 focus:ring-[#017E84]/50 focus:border-[#017E84] transition-all shadow-sm"
                                                min="0"
                                            />
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="2" className="p-8 text-center text-gray-500">
                                            No items found for this order.
                                        </td>
                                    </tr>
                                )}
                                </tbody>
                            </table>
                        </div>

                        {/* Submit Action Area */}
                        <div className="mt-8 pt-6 border-t border-gray-200">
                            <button
                                disabled={submitting || !selectedGodown}
                                onClick={handleReceive}
                                className={`w-full py-3.5 rounded-sm text-sm sm:text-base font-bold uppercase tracking-wider transition-colors shadow-sm flex justify-center items-center gap-2 
                                    ${submitting || !selectedGodown
                                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                    : 'bg-[#017E84] hover:bg-[#01696e] text-white'
                                }`}
                            >
                                {submitting ? (
                                    <>
                                        <svg className="animate-spin h-5 w-5 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                        Processing...
                                    </>
                                ) : (
                                    <>
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                        Confirm Stock Receipt
                                    </>
                                )}
                            </button>
                        </div>

                    </div>
                </div>

            </div>
        </div>
    );
}