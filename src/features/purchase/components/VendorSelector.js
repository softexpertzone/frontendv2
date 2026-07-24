'use client';
import { useState, useEffect } from 'react';

export default function VendorSelector({ onSelect }) {
    const [vendors, setVendors] = useState([]);

    useEffect(() => {
        // Fetches from your backend (ensure this matches your API route)
        fetch('http://localhost:5000/api/partners?type=VENDOR')
            .then(res => res.json())
            .then(setVendors);
    }, []);

    return (
        <select
            onChange={(e) => onSelect(vendors.find(v => v.id === e.target.value))}
            className="w-full p-2 border rounded-lg"
        >
            <option value="">Select a Vendor...</option>
            {vendors.map(v => (
                <option key={v.id} value={v.id}>{v.companyName}</option>
            ))}
        </select>
    );
}