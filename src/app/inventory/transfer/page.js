'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import apiClient from '@/lib/axiosConfig';
import { Package, ArrowRightLeft, Search, Plus, Trash2, CheckCircle, AlertTriangle } from 'lucide-react';

export default function StockTransferPage() {
    const router = useRouter();

    // --- STATE ---
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Master Data
    const [godowns, setGodowns] = useState([]);
    const [products, setProducts] = useState([]);
    const [stockLedger, setStockLedger] = useState([]);

    // Transfer Cart
    const [transferItems, setTransferItems] = useState([]);
    const [destinationGodownId, setDestinationGodownId] = useState('');

    // Smart Pick (FIFO) Modal State
    const [isSmartPickOpen, setIsSmartPickOpen] = useState(false);
    const [smartPick, setSmartPick] = useState({
        productVariantId: '',
        sourceGodownId: '',
        qty: 1
    });

    // --- INITIAL DATA FETCH ---
    const fetchInitialData = async () => {
        try {
            const [godownRes, productRes, stockRes] = await Promise.all([
                apiClient.get('/api/warehouse/godowns'),
                apiClient.get('/api/inventory/products'),
                apiClient.get('/api/inventory/ledger-data')
            ]);

            setGodowns(godownRes.data?.data || godownRes.data || []);
            setProducts(productRes.data?.data || productRes.data || []);
            setStockLedger(stockRes.data?.data || stockRes.data || []);
        } catch (error) {
            console.error("Failed to fetch initial data:", error);
            alert("Error loading transfer data. Please check your connection.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchInitialData();
    }, []);

    // --- SMART FIFO PICK ENGINE ---
    const handleRunFIFOPick = async () => {
        if (!smartPick.productVariantId || !smartPick.sourceGodownId || smartPick.qty <= 0) {
            alert("Please fill in all Smart Pick fields correctly.");
            return;
        }

        try {
            const res = await apiClient.get('/api/inventory/transfer/suggest-plan', {
                params: {
                    productVariantId: smartPick.productVariantId,
                    requestedQty: smartPick.qty,
                    sourceGodownId: smartPick.sourceGodownId
                }
            });

            const responseBody = res.data;
            const suggestedBatches = responseBody?.allocationPlan || responseBody?.data?.allocationPlan || [];

            if (!Array.isArray(suggestedBatches) || suggestedBatches.length === 0) {
                alert("Not enough stock available in this godown to fulfill the request.");
                return;
            }

            const itemsWithDestinations = await Promise.all(suggestedBatches.map(async (batch) => {
                let suggestedBinId = 'DEFAULT-BIN';

                if (destinationGodownId) {
                    try {
                        const binRes = await apiClient.post('/api/warehouse/suggest-bin', {
                            godownId: destinationGodownId,
                            variantId: smartPick.productVariantId,
                            quantity: Number(batch.qtyToPick || batch.quantity)
                        });
                        suggestedBinId = binRes.data?.binId || binRes.data?.data?.binId || 'DEFAULT-BIN';
                    } catch (err) {
                        console.warn("Bin suggestion failed, using default");
                    }
                }

                return {
                    id: crypto.randomUUID(),
                    productVariantId: smartPick.productVariantId,
                    batchId: batch.batchNumber || batch.batchId,
                    sourceGodownId: smartPick.sourceGodownId,
                    sourceBinId: batch.sourceBinId || batch.binId,
                    quantity: Number(batch.qtyToPick || batch.quantity),
                    destinationGodownId: destinationGodownId || '',
                    destinationBinId: suggestedBinId,
                    productName: products.find(p =>
                        p.id === smartPick.productVariantId || p.productVariants?.[0]?.id === smartPick.productVariantId
                    )?.name || 'Unknown Item'
                };
            }));

            setTransferItems(prev => [...prev, ...itemsWithDestinations]);
            setIsSmartPickOpen(false);
            setSmartPick({ productVariantId: '', sourceGodownId: '', qty: 1 });

        } catch (error) {
            console.error("FIFO Suggestion Error:", error);
            alert(error.response?.data?.message || "Failed to generate transfer plan.");
        }
    };

    // --- REMOVE ITEM FROM CART ---
    const handleRemoveItem = (id) => {
        setTransferItems(prev => prev.filter(item => item.id !== id));
    };

    // --- SUBMIT TRANSFER ---
    const submitTransfer = async () => {
        if (transferItems.length === 0) {
            alert("Please add at least one item to transfer.");
            return;
        }

        for (const item of transferItems) {
            if (!item.destinationGodownId) {
                alert(`Validation Error: Missing Destination Godown for ${item.productName}.`);
                return;
            }
            if (!item.destinationBinId || !item.destinationBinId.trim()) {
                alert(`Validation Error: Missing Destination Bin for ${item.productName}.`);
                return;
            }
        }

        setIsSubmitting(true);
        try {
            const payload = {
                transferDate: new Date().toISOString().split('T')[0],
                items: transferItems.map(item => ({
                    productVariantId: String(item.productVariantId),
                    batchId: String(item.batchId),
                    sourceGodownId: String(item.sourceGodownId),
                    sourceBinId: String(item.sourceBinId),
                    destinationGodownId: String(item.destinationGodownId),
                    destinationBinId: String(item.destinationBinId),
                    quantity: parseInt(item.quantity, 10)
                }))
            };

            const response = await apiClient.post('/api/inventory/transfer', payload);

            if (response.data.success) {
                alert("Transfer successful!");
                setTransferItems([]);
                router.refresh(); // Force UI refresh
            } else {
                alert(response.data.message || "Transfer failed.");
            }
        } catch (error) {
            console.error("Transfer Submission Error:", error);
            alert(error.response?.data?.message || "Failed to submit transfer.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) return <div className="p-8 text-center text-slate-500">Loading Transfer Data...</div>;

    return (
        <div className="p-6 max-w-7xl mx-auto">
            {/* HEADER */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                        <ArrowRightLeft className="w-6 h-6 text-blue-600" />
                        Stock Transfer
                    </h1>
                    <p className="text-sm text-slate-500">Move inventory between godowns and bins</p>
                </div>
                <button
                    onClick={submitTransfer}
                    disabled={isSubmitting || transferItems.length === 0}
                    className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white px-5 py-2.5 rounded-lg flex items-center gap-2 font-medium transition-colors"
                >
                    <CheckCircle className="w-4 h-4" />
                    {isSubmitting ? 'Processing...' : 'Confirm Transfer'}
                </button>
            </div>

            {/* MAIN LAYOUT */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* LEFT SIDE: CONFIG & CART */}
                <div className="lg:col-span-2 space-y-6">

                    {/* GLOBAL DESTINATION CONFIG */}
                    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                        <h2 className="text-sm font-semibold text-slate-700 mb-4 uppercase tracking-wider">Default Destination</h2>
                        <select
                            value={destinationGodownId}
                            onChange={(e) => {
                                const selectedGodown = e.target.value;
                                setDestinationGodownId(selectedGodown);
                                setTransferItems(prev => prev.map(item => ({
                                    ...item,
                                    destinationGodownId: item.destinationGodownId || selectedGodown
                                })));
                            }}
                            className="w-full p-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        >
                            <option value="">-- Select Target Godown --</option>
                            {godowns.map(g => (
                                <option key={g.id} value={g.id}>{g.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* CART / TRANSFER LIST */}
                    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm min-h-[400px]">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Transfer List</h2>
                            <button
                                onClick={() => setIsSmartPickOpen(true)}
                                className="bg-slate-800 hover:bg-slate-900 text-white text-xs px-3 py-1.5 rounded flex items-center gap-1.5"
                            >
                                <Search className="w-3 h-3" />
                                Smart Pick (FIFO)
                            </button>
                        </div>

                        {transferItems.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-64 text-slate-400 border-2 border-dashed border-slate-200 rounded-lg">
                                <Package className="w-10 h-10 mb-2 opacity-50" />
                                <p>No items added for transfer.</p>
                                <p className="text-xs mt-1">Use Smart Pick to allocate stock.</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                                        <th className="pb-3 font-medium">Product</th>
                                        <th className="pb-3 font-medium">Source</th>
                                        <th className="pb-3 font-medium">Destination</th>
                                        <th className="pb-3 font-medium text-right">Qty</th>
                                        <th className="pb-3 font-medium text-center">Action</th>
                                    </tr>
                                    </thead>
                                    <tbody className="text-sm">
                                    {transferItems.map((item) => (
                                        <tr key={item.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                                            <td className="py-3 pr-4 font-medium text-slate-700">
                                                {item.productName}
                                                <div className="text-xs text-slate-400 font-mono mt-0.5" title="Batch ID">
                                                    {item.batchId?.substring(0, 12)}...
                                                </div>
                                            </td>
                                            <td className="py-3 pr-4 text-xs">
                                                <span className="block text-slate-600 font-medium">Godown: {godowns.find(g => g.id === item.sourceGodownId)?.name || 'N/A'}</span>
                                                <span className="block text-slate-400">Bin: {item.sourceBinId || 'N/A'}</span>
                                            </td>
                                            <td className="py-3 pr-4 space-y-1">
                                                <select
                                                    value={item.destinationGodownId}
                                                    onChange={(e) => setTransferItems(prev => prev.map(i => i.id === item.id ? { ...i, destinationGodownId: e.target.value } : i))}
                                                    className="w-full p-1.5 text-xs bg-white border border-slate-300 rounded focus:ring-1 focus:ring-blue-500"
                                                >
                                                    <option value="">Select Godown</option>
                                                    {godowns.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                                                </select>

                                                <input
                                                    type="text"
                                                    placeholder="Destination Bin/Rack..."
                                                    value={item.destinationBinId || ''}
                                                    onChange={(e) => setTransferItems(prev => prev.map(i => i.id === item.id ? { ...i, destinationBinId: e.target.value } : i))}
                                                    className="w-full p-1.5 text-xs bg-white border border-slate-300 rounded focus:ring-1 focus:ring-blue-500"
                                                />
                                            </td>
                                            <td className="py-3 pr-4 text-right">
                                                <input
                                                    type="number"
                                                    min="1"
                                                    value={item.quantity}
                                                    onChange={(e) => setTransferItems(prev => prev.map(i => i.id === item.id ? { ...i, quantity: Number(e.target.value) } : i))}
                                                    className="w-20 p-1.5 text-xs text-right bg-white border border-slate-300 rounded"
                                                />
                                            </td>
                                            <td className="py-3 text-center">
                                                <button onClick={() => handleRemoveItem(item.id)} className="text-red-500 hover:text-red-700 p-1 rounded-md hover:bg-red-50 transition-colors">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>

                {/* RIGHT SIDE: CURRENT INVENTORY SUMMARY */}
                <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
                    <h2 className="text-sm font-semibold text-slate-700 mb-4 uppercase tracking-wider">Stock Overview</h2>
                    <div className="space-y-3">
                        {stockLedger.slice(0, 8).map((ledgerItem, idx) => {
                            const pName = products.find(p =>
                                p.productVariants?.[0]?.id === ledgerItem.productVariantId || p.id === ledgerItem.productVariantId
                            )?.name || 'Unknown';
                            return (
                                <div key={idx} className="bg-white p-3 rounded border border-slate-200 flex justify-between items-center text-sm">
                                    <div>
                                        <p className="font-medium text-slate-700 truncate w-32">{pName}</p>
                                        <p className="text-xs text-slate-500">{godowns.find(g => g.id === ledgerItem.godownId)?.name}</p>
                                    </div>
                                    <div className="font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">
                                        {ledgerItem.availableQty}
                                    </div>
                                </div>
                            );
                        })}
                        {stockLedger.length === 0 && (
                            <p className="text-xs text-slate-400 text-center py-4">No active stock available.</p>
                        )}
                    </div>
                </div>
            </div>

            {/* SMART PICK MODAL */}
            {isSmartPickOpen && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
                        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h3 className="font-bold text-slate-700 flex items-center gap-2">
                                <Search className="w-4 h-4 text-blue-500" /> Smart Pick (FIFO)
                            </h3>
                            <button onClick={() => setIsSmartPickOpen(false)} className="text-slate-400 hover:text-slate-700 text-xl font-bold">&times;</button>
                        </div>

                        <div className="p-5 space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Product Variant</label>
                                <select
                                    value={smartPick.productVariantId}
                                    onChange={e => setSmartPick({ ...smartPick, productVariantId: e.target.value })}
                                    className="w-full p-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">Select Product...</option>
                                    {products.map(p => (
                                        <option key={p.id} value={p.productVariants?.[0]?.id || p.id}>
                                            {p.name} {p.sku ? `(${p.sku})` : ''}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Source Godown</label>
                                <select
                                    value={smartPick.sourceGodownId}
                                    onChange={e => setSmartPick({ ...smartPick, sourceGodownId: e.target.value })}
                                    className="w-full p-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">Select Origin...</option>
                                    {godowns.map(g => (
                                        <option key={g.id} value={g.id}>{g.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Quantity to Transfer</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={smartPick.qty}
                                    onChange={e => setSmartPick({ ...smartPick, qty: Number(e.target.value) })}
                                    className="w-full p-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    placeholder="Enter Qty..."
                                />
                            </div>

                            <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 text-xs p-3 rounded flex items-start gap-2 mt-4">
                                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-yellow-600" />
                                <p>System will automatically select the oldest available batches (First-In, First-Out) to fulfill this quantity.</p>
                            </div>
                        </div>

                        <div className="p-4 border-t border-slate-100 flex justify-end gap-2 bg-slate-50">
                            <button
                                onClick={() => setIsSmartPickOpen(false)}
                                className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleRunFIFOPick}
                                className="px-4 py-2 text-sm font-medium text-white bg-slate-800 rounded-lg hover:bg-slate-900 transition-colors flex items-center gap-2"
                            >
                                <Plus className="w-4 h-4" /> Add to List
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}