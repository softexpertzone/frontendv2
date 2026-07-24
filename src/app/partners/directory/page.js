'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { apiFetch } from '@/lib/apiFetcher';

export default function PartnerDirectory() {
    const [type, setType] = useState('VENDOR');
    const [partners, setPartners] = useState([]);
    const [loading, setLoading] = useState(true);

    // This useEffect is now "Pure" and avoids cascading renders
    useEffect(() => {
        // Use a local variable to track component lifecycle
        let isActive = true;

        const loadPartners = async () => {
            setLoading(true);
            try {
                const result = await apiFetch(`/api/partners?type=${type}`);

                console.log("DEBUG: API raw result:", result);

                if (isActive) {
                    // Based on your logs, the array is inside result.data.data
                    const extractedData = result?.data?.data || [];

                    console.log("DEBUG: Setting partners to:", extractedData);
                    setPartners(extractedData);
                }
            } catch (err) {
                console.error("Fetch error:", err);
            } finally {
                if (isActive) setLoading(false);
            }
        };
        loadPartners();

        // Cleanup: Prevents state updates if the user navigates away before load finishes
        return () => {
            isActive = false;
        };
    }, [type]); // Dependency Array: Only triggers when 'type' changes. This fixes the cascading render error.

    return (
        <div className="p-4 md:p-8 bg-[#f9fafb] min-h-screen text-[#374151]">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight uppercase">Partner Directory</h1>
                <Link
                    href="/partners/register"
                    className="bg-[#017E84] text-white px-6 py-2.5 rounded-sm font-semibold hover:opacity-90 transition shadow-sm text-sm tracking-wide whitespace-nowrap"
                >
                    + Register New
                </Link>
            </div>

            {/* Filter Tabs - Enterprise Style */}
            <div className="flex gap-6 mb-6 border-b border-gray-200">
                <button
                    onClick={() => setType('VENDOR')}
                    className={`pb-3 text-xs font-bold uppercase tracking-wider transition-colors ${
                        type === 'VENDOR'
                            ? 'text-[#017E84] border-b-2 border-[#017E84]'
                            : 'text-gray-500 hover:text-[#374151]'
                    }`}
                >
                    Suppliers (Vendors)
                </button>
                <button
                    onClick={() => setType('BUYER')}
                    className={`pb-3 text-xs font-bold uppercase tracking-wider transition-colors ${
                        type === 'BUYER'
                            ? 'text-[#017E84] border-b-2 border-[#017E84]'
                            : 'text-gray-500 hover:text-[#374151]'
                    }`}
                >
                    Buyers
                </button>
            </div>

            {/* Loading State */}
            {loading ? (
                <div className="p-12 text-center text-gray-500 font-medium bg-white border border-gray-200 rounded-sm shadow-sm relative">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-[#017E84] rounded-t-sm"></div>
                    Loading records...
                </div>
            ) : (
                <>
                    {/* DESKTOP VIEW: Data Table */}
                    <div className="hidden md:block bg-white border border-gray-200 rounded-sm shadow-sm relative">
                        <div className="absolute top-0 left-0 right-0 h-1 bg-[#017E84] rounded-t-sm"></div>
                        <div className="overflow-x-auto mt-1">
                            <table className="w-full text-left border-collapse text-sm">
                                <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Company</th>
                                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Contact</th>
                                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Phone</th>
                                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Email</th>
                                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Tax ID</th>
                                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                                </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                {partners.length > 0 ? (
                                    partners.map((p) => (
                                        <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="p-4 font-semibold text-[#374151] max-w-[200px] truncate">{p.companyName}</td>
                                            <td className="p-4 text-gray-600 truncate max-w-[150px]">{p.name || '-'}</td>
                                            <td className="p-4 text-gray-600 whitespace-nowrap">{p.phone}</td>
                                            <td className="p-4 text-gray-600 truncate max-w-[180px]">{p.email || 'N/A'}</td>
                                            <td className="p-4 text-gray-500 font-mono text-xs whitespace-nowrap">{p.taxId || '-'}</td>
                                            <td className="p-4 text-right">
                                                <button className="text-[#017E84] hover:opacity-80 font-bold text-xs uppercase tracking-wider transition-opacity">Edit</button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="p-12 text-center text-gray-500 italic">
                                            No partners found in this category.
                                        </td>
                                    </tr>
                                )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* MOBILE VIEW: Stacked Cards */}
                    <div className="md:hidden flex flex-col gap-4">
                        {partners.length > 0 ? (
                            partners.map((p) => (
                                <div key={p.id} className="bg-white border border-gray-200 rounded-sm shadow-sm relative p-5">
                                    <div className="absolute top-0 left-0 right-0 h-1 bg-[#017E84] rounded-t-sm"></div>
                                    <div className="flex justify-between items-start mb-3 gap-2">
                                        <h3 className="font-bold text-lg text-[#374151] leading-tight truncate">{p.companyName}</h3>
                                        <button className="text-[#017E84] hover:opacity-80 font-bold text-xs uppercase tracking-wider shrink-0 mt-1">Edit</button>
                                    </div>
                                    <div className="grid grid-cols-1 gap-2 text-sm text-gray-600">
                                        <div className="flex justify-between items-center border-b border-gray-50 pb-1">
                                            <span className="text-xs uppercase tracking-wider font-semibold text-gray-400">Contact</span>
                                            <span className="font-medium truncate ml-4">{p.name || '-'}</span>
                                        </div>
                                        <div className="flex justify-between items-center border-b border-gray-50 pb-1">
                                            <span className="text-xs uppercase tracking-wider font-semibold text-gray-400">Phone</span>
                                            <span className="font-medium">{p.phone}</span>
                                        </div>
                                        <div className="flex justify-between items-center border-b border-gray-50 pb-1">
                                            <span className="text-xs uppercase tracking-wider font-semibold text-gray-400">Email</span>
                                            <span className="font-medium truncate ml-4">{p.email || 'N/A'}</span>
                                        </div>
                                        <div className="flex justify-between items-center pt-1">
                                            <span className="text-xs uppercase tracking-wider font-semibold text-gray-400">Tax ID</span>
                                            <span className="font-mono text-xs">{p.taxId || '-'}</span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="bg-white border border-gray-200 rounded-sm shadow-sm relative p-8 text-center text-gray-500 italic">
                                <div className="absolute top-0 left-0 right-0 h-1 bg-[#017E84] rounded-t-sm"></div>
                                No partners found in this category.
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}