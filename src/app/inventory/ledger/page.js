// src/app/inventory/ledger/page.js
'use client';
import { useState, useEffect, useMemo, useRef } from 'react';
import { apiFetch } from '@/lib/apiFetcher';
import Pagination from '@/components/ui/Pagination';

// ----------------------------------------------------------------------
// HELPER COMPONENTS & FUNCTIONS
// ----------------------------------------------------------------------
const extractData = (response) => {
    if (Array.isArray(response)) return response;
    if (response?.data && Array.isArray(response.data)) return response.data;
    if (response?.data?.data && Array.isArray(response.data.data)) return response.data.data;
    return [];
};

const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const d = new Date(dateString);
    return new Intl.DateTimeFormat('en-GB', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
    }).format(d);
};

const MovementBadge = ({ type }) => {
    const styles = {
        RECEIPT: 'bg-green-50 text-green-700 border-green-200',
        DISPATCH: 'bg-red-50 text-red-700 border-red-200',
        TRANSFER: 'bg-blue-50 text-blue-700 border-blue-200',
        ADJUSTMENT: 'bg-orange-50 text-orange-700 border-orange-200',
    };
    const style = styles[type?.toUpperCase()] || 'bg-gray-50 text-gray-700 border-gray-200';
    return (
        <span className={`px-2 py-0.5 rounded-sm text-[11px] font-bold tracking-wide uppercase border ${style}`}>
            {type}
        </span>
    );
};

// ----------------------------------------------------------------------
// MAIN COMPONENT
// ----------------------------------------------------------------------
export default function StockLedgerPage() {
    const [movements, setMovements] = useState([]);
    const [totalStock, setTotalStock] = useState(0);
    const [godowns, setGodowns] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingGodowns, setLoadingGodowns] = useState(true);
    const [error, setError] = useState(null);

    // Filters & Pagination
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedType, setSelectedType] = useState('ALL');
    const [selectedGodown, setSelectedGodown] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    // Dropdown States & Refs
    const [isTypeDropdownOpen, setIsTypeDropdownOpen] = useState(false);
    const [isGodownDropdownOpen, setIsGodownDropdownOpen] = useState(false);
    const typeDropdownRef = useRef(null);
    const godownDropdownRef = useRef(null);

    const movementTypes = ['RECEIPT', 'DISPATCH', 'TRANSFER', 'ADJUSTMENT'];

    // 1. Fetch Godowns
    useEffect(() => {
        const fetchGodowns = async () => {
            try {
                const res = await apiFetch('/inventory/godowns');
                const data = extractData(res);
                setGodowns(data);
            } catch (err) {
                console.error("Failed to fetch godowns:", err);
                setGodowns([]);
            } finally {
                setLoadingGodowns(false);
            }
        };
        fetchGodowns();
    }, []);

    // 2. Fetch Ledger Movements
    useEffect(() => {
        let isMounted = true;
        const fetchData = async () => {
            try {
                setLoading(true);
                const url = selectedGodown
                    ? `/inventory/ledger-data?godownId=${selectedGodown}`
                    : '/inventory/ledger-data';

                const response = await apiFetch(url);

                if (isMounted) {
                    setMovements(extractData(response));

                    let qty = 0;
                    if (response?.totalQuantity !== undefined) {
                        qty = Number(response.totalQuantity);
                    } else if (response?.data?.totalQuantity !== undefined) {
                        qty = Number(response.data.totalQuantity);
                    }
                    setTotalStock(qty || 0);
                }
            } catch (err) {
                if (isMounted) setError('Failed to load ledger history.');
            } finally {
                if (isMounted) setLoading(false);
            }
        };
        fetchData();
        return () => { isMounted = false; };
    }, [selectedGodown]);

    // Handle Dropdown Click Outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (typeDropdownRef.current && !typeDropdownRef.current.contains(event.target)) {
                setIsTypeDropdownOpen(false);
            }
            if (godownDropdownRef.current && !godownDropdownRef.current.contains(event.target)) {
                setIsGodownDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // 3. Filter the movements based on search
    const filteredMovements = useMemo(() => {
        return movements.filter(move => {
            const searchLower = searchQuery.toLowerCase();
            const matchesSearch =
                (move.sku || '').toLowerCase().includes(searchLower) ||
                (move.productName || '').toLowerCase().includes(searchLower) ||
                (move.reference || '').toLowerCase().includes(searchLower);

            const matchesType = selectedType === 'ALL' || (move.type || '').toUpperCase() === selectedType;

            return matchesSearch && matchesType;
        });
    }, [movements, searchQuery, selectedType]);

    // Paginated items
    const paginatedMovements = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        return filteredMovements.slice(startIndex, startIndex + itemsPerPage);
    }, [filteredMovements, currentPage]);

    const totalPages = Math.ceil(filteredMovements.length / itemsPerPage);

    // 4. REAL-TIME CALCULATION: Calculate stock of only the searched items
    const searchedBalance = useMemo(() => {
        return filteredMovements.reduce((sum, move) => sum + Number(move.quantity || 0), 0);
    }, [filteredMovements]);

    const handleReset = () => {
        setSearchQuery('');
        setSelectedType('ALL');
        setSelectedGodown('');
        setCurrentPage(1);
        setIsTypeDropdownOpen(false);
        setIsGodownDropdownOpen(false);
    };

    return (
        <div className="max-w-7xl mx-auto p-4 md:p-8 bg-[#f9fafb] min-h-screen text-[#374151]">

            {/* HEADER & SUMMARY CARDS */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-6 gap-6">
                <div>
                    <h2 className="text-2xl font-bold text-[#374151] tracking-tight">STOCK LEDGER</h2>
                    <p className="text-sm text-gray-500 mt-1 uppercase tracking-wider text-[11px] font-semibold">
                        Immutable history of all inventory movements
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                    {/* Search Result Summary Card */}
                    {searchQuery && (
                        <div className="bg-white border border-gray-200 rounded-sm shadow-sm relative pt-1 w-full sm:w-48 overflow-hidden">
                            <div className="absolute top-0 left-0 right-0 h-1 bg-orange-500"></div>
                            <div className="p-4 text-right">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                                    Search Result Stock
                                </p>
                                <p className="text-2xl font-bold text-[#374151]">
                                    {searchedBalance.toLocaleString()}
                                    <span className="text-xs font-medium ml-1 text-gray-400">UNITS</span>
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Total Stock Summary Card */}
                    <div className="bg-white border border-gray-200 rounded-sm shadow-sm relative pt-1 w-full sm:w-48 overflow-hidden">
                        <div className="absolute top-0 left-0 right-0 h-1 bg-[#017E84]"></div>
                        <div className="p-4 text-right">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                                {selectedGodown ? 'Warehouse Stock' : 'Total System Stock'}
                            </p>
                            <p className="text-2xl font-bold text-[#374151]">
                                {totalStock.toLocaleString()}
                                <span className="text-xs font-medium ml-1 text-gray-400">UNITS</span>
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {error && (
                <div className="mb-4 p-4 text-red-700 bg-red-50 rounded-sm border border-red-200 text-sm font-medium">
                    {error}
                </div>
            )}

            {/* FILTERS SECTION */}
            <div className="mb-6 bg-white rounded-sm border border-gray-200 shadow-sm relative z-20">
                <div className="absolute top-0 left-0 right-0 h-1 bg-[#017E84] rounded-t-sm"></div>
                <div className="p-4 flex flex-col md:flex-row gap-4 items-center">

                    {/* Search Input */}
                    <input
                        type="text"
                        placeholder="Search SKU, Product, or Ref..."
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setCurrentPage(1);
                        }}
                        className="flex-1 w-full px-3 py-2 border border-gray-300 rounded-sm text-sm outline-none focus:border-[#017E84] focus:ring-1 focus:ring-[#017E84] transition-colors"
                    />

                    {/* Custom Warehouse Dropdown */}
                    <div className="relative w-full md:w-56" ref={godownDropdownRef}>
                        <button
                            type="button"
                            onClick={() => setIsGodownDropdownOpen(!isGodownDropdownOpen)}
                            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-sm text-sm text-left flex justify-between items-center focus:border-[#017E84] focus:ring-1 focus:ring-[#017E84] transition-colors"
                        >
                            <span className="truncate">
                                {selectedGodown
                                    ? godowns.find(g => g.id === selectedGodown)?.name || 'Unknown Warehouse'
                                    : 'All Warehouses'}
                            </span>
                            <svg className={`w-4 h-4 text-gray-500 transition-transform ${isGodownDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                        </button>

                        {isGodownDropdownOpen && (
                            <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-sm shadow-lg">
                                <ul className="max-h-60 overflow-y-auto py-1 text-sm">
                                    <li
                                        onClick={() => { setSelectedGodown(''); setCurrentPage(1); setIsGodownDropdownOpen(false); }}
                                        className="px-4 py-2 cursor-pointer hover:bg-gray-50 text-[#374151]"
                                    >
                                        All Warehouses
                                    </li>
                                    {godowns.map(g => (
                                        <li
                                            key={g.id}
                                            onClick={() => { setSelectedGodown(g.id); setCurrentPage(1); setIsGodownDropdownOpen(false); }}
                                            className="px-4 py-2 cursor-pointer hover:bg-gray-50 text-[#374151]"
                                        >
                                            {g.name}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>

                    {/* Custom Movement Type Dropdown */}
                    <div className="relative w-full md:w-48" ref={typeDropdownRef}>
                        <button
                            type="button"
                            onClick={() => setIsTypeDropdownOpen(!isTypeDropdownOpen)}
                            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-sm text-sm text-left flex justify-between items-center focus:border-[#017E84] focus:ring-1 focus:ring-[#017E84] transition-colors"
                        >
                            <span className="truncate">{selectedType === 'ALL' ? 'All Movements' : selectedType}</span>
                            <svg className={`w-4 h-4 text-gray-500 transition-transform ${isTypeDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                        </button>

                        {isTypeDropdownOpen && (
                            <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-sm shadow-lg">
                                <ul className="max-h-60 overflow-y-auto py-1 text-sm">
                                    <li onClick={() => { setSelectedType('ALL'); setCurrentPage(1); setIsTypeDropdownOpen(false); }} className="px-4 py-2 cursor-pointer hover:bg-gray-50 text-[#374151]">All Movements</li>
                                    {movementTypes.map(type => (
                                        <li key={type} onClick={() => { setSelectedType(type); setCurrentPage(1); setIsTypeDropdownOpen(false); }} className="px-4 py-2 cursor-pointer hover:bg-gray-50 text-[#374151]">
                                            {type}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>

                    <button
                        onClick={handleReset}
                        className="w-full md:w-auto px-4 py-2 bg-gray-100 text-[#374151] font-medium rounded-sm text-sm hover:bg-gray-200 transition whitespace-nowrap"
                    >
                        CLEAR FILTERS
                    </button>
                </div>
            </div>

            {/* LEDGER TABLE */}
            <div className="bg-white rounded-sm border border-gray-200 shadow-sm relative overflow-hidden z-10">
                <div className="absolute top-0 left-0 right-0 h-1 bg-[#017E84] z-10"></div>

                {loading ? (
                    <div className="p-12 text-center text-sm font-medium text-gray-500 uppercase tracking-widest">
                        Loading ledger history...
                    </div>
                ) : (
                    <div className="p-4 sm:p-6 pt-6 sm:pt-8">
                        <div className="overflow-x-auto w-full">
                            <table className="w-full text-left text-sm whitespace-nowrap">
                                <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="p-3 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Date</th>
                                    <th className="p-3 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Reference</th>
                                    <th className="p-3 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Type</th>
                                    <th className="p-3 text-[11px] font-bold text-gray-500 uppercase tracking-wider">SKU & Product</th>
                                    <th className="p-3 text-[11px] font-bold text-gray-500 uppercase tracking-wider">From</th>
                                    <th className="p-3 text-[11px] font-bold text-gray-500 uppercase tracking-wider">To</th>
                                    <th className="p-3 text-[11px] font-bold text-gray-500 uppercase tracking-wider text-right">Qty</th>
                                </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                {paginatedMovements.length > 0 ? (
                                    paginatedMovements.map((move, idx) => (
                                        <tr key={idx} className="hover:bg-[#f9fafb] transition-colors">
                                            <td className="p-3 text-gray-600">{formatDate(move.createdAt)}</td>
                                            <td className="p-3 text-[#017E84] font-medium">{move.reference}</td>
                                            <td className="p-3"><MovementBadge type={move.type} /></td>
                                            <td className="p-3 max-w-[250px] truncate">
                                                <div className="font-mono text-[11px] text-gray-500">{move.sku}</div>
                                                <div className="font-medium text-[#374151] truncate" title={move.productName}>{move.productName}</div>
                                            </td>
                                            <td className="p-3 text-gray-600">{move.fromLocation || '-'}</td>
                                            <td className="p-3 text-gray-600">{move.toLocation || '-'}</td>
                                            <td className={`p-3 text-right font-bold ${Number(move.quantity) > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                {Number(move.quantity) > 0 ? '+' : ''}{move.quantity}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="7" className="p-12 text-center text-gray-500 text-sm">
                                            No movements found.
                                        </td>
                                    </tr>
                                )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination Component */}
                        <Pagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={(page) => setCurrentPage(page)}
                            totalItems={filteredMovements.length}
                            itemsPerPage={itemsPerPage}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}