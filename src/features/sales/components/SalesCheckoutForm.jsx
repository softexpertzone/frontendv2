'use client';
import React, { useState, useEffect } from 'react';
import ProductSearch from './ProductSearch';
import { apiFetch } from '../../lib/apiFetcher'; // Using your professional utility

export default function SalesCheckoutForm() {
    const [partners, setPartners] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        customerId: '',
        items: [],
        receivedAmount: 0,
        paymentMethod: 'CASH'
    });

    useEffect(() => {
        // Fetch partners using your utility
        apiFetch('/partners').then(setPartners).catch(console.error);
    }, []);

    const addProductToCart = (product) => {
        const variant = product.variants[0];
        const inventory = variant.inventoryBalances[0]; // Ensure this matches your schema

        setFormData(prev => {
            const existing = prev.items.findIndex(i => i.productVariantId === variant.id);
            if (existing !== -1) {
                const newItems = [...prev.items];
                newItems[existing].quantityCount += 1;
                return { ...prev, items: newItems };
            }
            return {
                ...prev,
                items: [...prev.items, {
                    productVariantId: variant.id,
                    rackId: inventory.rackId,
                    quantityCount: 1,
                    unitPrice: parseFloat(variant.price),
                    name: product.name
                }]
            };
        });
    };

    const calculateTotal = () => formData.items.reduce((sum, item) => sum + (item.quantityCount * item.unitPrice), 0);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        // TRANSFORM: Mapping flat items to the required nested Prisma 'create' structure
        const payload = {
            ...formData,
            items: {
                create: formData.items.map(item => ({
                    productVariantId: item.productVariantId,
                    rackId: item.rackId,
                    quantityCount: item.quantityCount,
                    unitPrice: item.unitPrice
                }))
            }
        };

        try {
            await apiFetch('/sales/checkout', {
                method: 'POST',
                body: JSON.stringify(payload)
            });

            alert("Sale processed successfully!");
            setFormData({ customerId: '', items: [], receivedAmount: 0, paymentMethod: 'CASH' });
        } catch (error) {
            alert("Checkout Error: " + error.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto p-8 bg-white border border-slate-200 rounded-2xl shadow-sm">
            <h2 className="text-2xl font-bold mb-6">Sales Checkout</h2>
            <ProductSearch onAddProduct={addProductToCart} />

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <select
                    className="w-full p-3 border rounded-lg"
                    onChange={(e) => setFormData({...formData, customerId: e.target.value})}
                    required
                >
                    <option value="">Select Customer...</option>
                    {partners.map(p => <option key={p.id} value={p.id}>{p.companyName}</option>)}
                </select>

                <div className="bg-slate-50 p-4 rounded-lg">
                    {formData.items.length === 0 && <p className="text-slate-400 text-sm">No items added.</p>}
                    {formData.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between py-2 border-b">
                            <span>{item.name}</span>
                            <span>{item.quantityCount} x ${item.unitPrice}</span>
                        </div>
                    ))}
                    <div className="text-right font-bold mt-2 text-lg">Total: ${calculateTotal().toFixed(2)}</div>
                </div>

                <input
                    type="number"
                    placeholder="Received Amount"
                    className="w-full p-3 border rounded-lg"
                    onChange={(e) => setFormData({...formData, receivedAmount: parseFloat(e.target.value)})}
                />

                <button
                    type="submit"
                    disabled={isLoading || formData.items.length === 0}
                    className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition disabled:bg-slate-400"
                >
                    {isLoading ? "Processing Transaction..." : "Complete Sale"}
                </button>
            </form>
        </div>
    );
}