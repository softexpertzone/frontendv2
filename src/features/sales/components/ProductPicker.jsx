'use client';
import React, { useState, useEffect } from 'react';
import { apiFetch } from '@/lib/apiFetcher';

export default function ProductPicker({ onSelect }) {
    const [isOpen, setIsOpen] = useState(false);
    const [products, setProducts] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');

    // Fetch products when modal opens
    useEffect(() => {
        if (isOpen) {
            apiFetch('/products').then(data => setProducts(data || []));
        }
    }, [isOpen]);

    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="w-full text-left p-3 border border-gray-300 rounded-xl bg-white hover:border-blue-500 transition"
            >
                Click to select product...
            </button>

            {isOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-2xl shadow-xl p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold">Select Product</h2>
                            <button onClick={() => setIsOpen(false)} className="text-gray-500">Close</button>
                        </div>

                        <input
                            placeholder="Search by name, brand, or model..."
                            className="w-full border p-3 rounded-xl mb-4"
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />

                        <div className="max-h-96 overflow-y-auto">
                            {filteredProducts.map(product => (
                                <div
                                    key={product.id}
                                    onClick={() => { onSelect(product); setIsOpen(false); }}
                                    className="p-4 border-b hover:bg-blue-50 cursor-pointer flex justify-between"
                                >
                                    <div>
                                        <p className="font-bold">{product.name}</p>
                                        <p className="text-sm text-gray-500">Stock: {product.stock}</p>
                                    </div>
                                    <span className="font-bold text-blue-600">${product.price}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}