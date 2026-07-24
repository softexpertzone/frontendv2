'use client';
import React, { useState, useEffect } from 'react';
import { apiFetch } from '@/lib/apiFetcher';

export default function BuyerSelector({ onSelect }) {
    const [isOpen, setIsOpen] = useState(false);
    const [buyers, setBuyers] = useState([]);
    const [selectedBuyer, setSelectedBuyer] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        if (isOpen) {
            apiFetch('/buyers').then(data => setBuyers(data || []));
        }
    }, [isOpen]);

    const filteredBuyers = buyers.filter(b =>
        b.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div>
            <label className="text-xs font-bold text-gray-500 uppercase block mb-2">Select Buyer</label>
            <button
                onClick={() => setIsOpen(true)}
                className="w-full text-left p-4 border border-gray-300 rounded-xl bg-white hover:border-blue-500 transition shadow-sm"
            >
                {selectedBuyer ? selectedBuyer.name : "Click to select a buyer..."}
            </button>

            {isOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl p-6">
                        <h2 className="text-xl font-bold mb-4">Select Buyer</h2>
                        <input
                            placeholder="Search by name..."
                            className="w-full border p-3 rounded-xl mb-4"
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <div className="max-h-80 overflow-y-auto">
                            {filteredBuyers.map(buyer => (
                                <div
                                    key={buyer.id}
                                    onClick={() => {
                                        setSelectedBuyer(buyer);
                                        onSelect(buyer);
                                        setIsOpen(false);
                                    }}
                                    className="p-4 border-b hover:bg-blue-50 cursor-pointer"
                                >
                                    <p className="font-bold">{buyer.name}</p>
                                    <p className="text-xs text-gray-500">ID: {buyer.id}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}