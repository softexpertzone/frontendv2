'use client';
import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { API_BASE, API_ENDPOINTS } from '@/config/apiEndpoints';

export default function SalesOrderDetailPage({ params }) {
    const resolvedParams = use(params);
    const orderId = resolvedParams.id;

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!orderId) return;
        fetch(`${API_BASE}${API_ENDPOINTS.SALES.DETAIL(orderId)}`)
            .then((res) => res.json())
            .then((data) => {
                if (data.success) {
                    setOrder(data.data);
                } else {
                    setError(data.error || 'Order not found');
                }
            })
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, [orderId]);

    const handlePrint = () => {
        window.print();
    };

    if (loading) return (
        <div className="min-h-screen bg-[#f9fafb] p-6 flex items-center justify-center">
            <p className="text-gray-500 font-medium animate-pulse">Loading order details...</p>
        </div>
    );

    if (error) return (
        <div className="min-h-screen bg-[#f9fafb] p-6 flex items-center justify-center">
            <p className="text-red-500 font-bold bg-red-50 p-4 border border-red-200 rounded-sm">Error: {error}</p>
        </div>
    );

    if (!order) return (
        <div className="min-h-screen bg-[#f9fafb] p-6 flex items-center justify-center">
            <p className="text-gray-500 font-medium">Order not found.</p>
        </div>
    );

    // Calculate Subtotals safely based on line items
    const subtotal = order.items?.reduce((sum, item) => sum + Number(item.totalPrice), 0) || 0;
    const totalAmount = Number(order.totalAmount) || 0;

    // Safely pull Tax amount and details from DB (with fallback calculations for older orders)
    const taxAmount = order.taxAmount !== undefined && order.taxAmount !== null
        ? Number(order.taxAmount)
        : Math.max(0, totalAmount - subtotal);

    // Use the actual name saved (e.g. "VAT", "GST") or default to "Tax/VAT"
    const taxLabel = order.taxName ? `${order.taxName} (${order.taxRate}%)` : (taxAmount > 0 ? 'Tax/VAT' : 'Tax');

    return (
        <div className="min-h-screen bg-[#f9fafb] text-[#374151] font-sans">

            {/* Robust Print Styles for A4 Paper */}
            <style dangerouslySetInnerHTML={{__html: `
                @media print {
                    @page { 
                        size: A4 portrait;
                        margin: 15mm; 
                    }
                    body * { visibility: hidden; }
                    body {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                        background-color: white !important;
                    }
                    #printable-invoice, #printable-invoice * { visibility: visible; }
                    #printable-invoice {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100vw;
                        margin: 0;
                        padding: 0;
                        background: white;
                    }
                    .print-clean {
                        box-shadow: none !important;
                        border: none !important;
                    }
                }
            `}} />

            {/* Top Action Bar */}
            <div className="bg-white border-b border-gray-300 px-6 py-3 flex justify-between items-center sticky top-0 z-10 print:hidden">
                <div className="flex items-center gap-4">
                    <Link href="/sales/orders" className="text-sm font-semibold text-gray-500 hover:text-[#017E84] flex items-center gap-2 transition-colors">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                        Back to Orders
                    </Link>
                </div>
                <button
                    onClick={handlePrint}
                    className="px-6 py-1.5 bg-[#017E84] hover:bg-[#01696e] text-white rounded-sm text-sm font-medium transition-colors shadow-sm flex items-center gap-2"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                    Print / PDF
                </button>
            </div>

            {/* Main Sheet */}
            <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 lg:px-8 print:p-0">
                <div id="printable-invoice" className="bg-white shadow-sm border border-gray-200 rounded-sm overflow-hidden print-clean">
                    {/* Top Ribbon */}
                    <div className="h-1 bg-[#017E84] w-full print:bg-gray-800"></div>

                    {/* Invoice Header */}
                    <div className="p-8 md:p-10 border-b border-gray-200">
                        <div className="flex justify-between items-start">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 tracking-tight uppercase">Invoice</h1>
                                <p className="text-sm text-gray-500 mt-1 flex items-center gap-2">
                                    Status:
                                    <span className="inline-block px-2 py-0.5 text-xs font-bold uppercase rounded-sm bg-[#e6f2f3] text-[#017E84] border border-[#b3d8da] print:border-gray-300 print:text-gray-800 print:bg-transparent">
                                        {order.status}
                                    </span>
                                </p>
                            </div>
                            <div className="text-right">
                                <h2 className="text-xl font-bold text-gray-900">{order.invoiceNumber}</h2>
                                <p className="text-sm text-gray-500 mt-1">Ref: {order.orderRef}</p>
                                <p className="text-sm text-gray-500 mt-1">Date: <span className="font-medium text-gray-900">{new Date(order.createdAt).toLocaleDateString()}</span></p>
                            </div>
                        </div>
                    </div>

                    {/* Customer & Order Meta */}
                    <div className="p-8 md:p-10 grid grid-cols-2 gap-12 border-b border-gray-200 bg-gray-50/50 print:bg-transparent">
                        <div>
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Billed To</h3>
                            <p className="font-bold text-gray-900 text-lg">{order.customer?.name || order.partner?.name || 'Walk-in Customer'}</p>
                            <p className="text-sm text-gray-600 mt-1">{order.customer?.phone || order.partner?.phone || 'No phone provided'}</p>
                        </div>
                        <div>
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Order Information</h3>
                            <div className="grid grid-cols-3 gap-y-2 text-sm">
                                <span className="text-gray-500">Salesperson:</span>
                                <span className="col-span-2 font-medium text-gray-900">{order.createdBy?.name || 'System User'}</span>
                                <span className="text-gray-500">Payment:</span>
                                <span className="col-span-2 font-medium text-gray-900 uppercase">{order.paymentMethod}</span>
                            </div>
                        </div>
                    </div>

                    {/* Line Items Table */}
                    <div className="p-8 md:p-10">
                        <table className="w-full text-left border-collapse">
                            <thead>
                            <tr className="border-b-2 border-gray-300 bg-gray-50 text-gray-700 text-xs uppercase print:bg-transparent print:border-gray-800">
                                <th className="p-3 font-bold w-[45%]">Item / Description</th>
                                <th className="p-3 font-bold w-[15%] text-right">Quantity</th>
                                <th className="p-3 font-bold w-[20%] text-right">Unit Price</th>
                                <th className="p-3 font-bold w-[20%] text-right">Total</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 text-sm">
                            {order.items?.map((item) => (
                                <tr key={item.id} className="hover:bg-gray-50 print:hover:bg-transparent">
                                    <td className="p-3 text-gray-900">
                                        <p className="font-semibold">{item.productVariant?.sku || 'Product Variant'}</p>
                                    </td>
                                    <td className="p-3 text-right font-medium text-gray-700">{item.orderedQuantity}</td>
                                    <td className="p-3 text-right text-gray-700">${Number(item.unitPrice).toFixed(2)}</td>
                                    <td className="p-3 text-right font-bold text-gray-900">${Number(item.totalPrice).toFixed(2)}</td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>

                    {/* NEW BREAKDOWN FOOTER (Subtotal, VAT/Tax, Total) */}
                    <div className="px-8 md:px-10 pb-10 flex justify-end">
                        <div className="w-full md:w-80 space-y-3 pt-4">

                            {/* Subtotal */}
                            <div className="flex justify-between text-sm text-gray-600">
                                <span>Subtotal (Untaxed)</span>
                                <span>${subtotal.toFixed(2)}</span>
                            </div>

                            {/* VAT/Tax */}
                            {taxAmount > 0 && (
                                <div className="flex justify-between text-sm text-gray-600 border-b border-gray-100 pb-3">
                                    <span>{taxLabel}</span>
                                    <span>${taxAmount.toFixed(2)}</span>
                                </div>
                            )}

                            {/* Grand Total */}
                            <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t-2 border-gray-300 print:border-gray-800">
                                <span>Total Amount</span>
                                <span className="text-[#017E84] print:text-gray-900">${totalAmount.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Print Footer Text */}
                    <div className="px-8 md:px-10 pb-6 text-center text-xs text-gray-400 hidden print:block border-t border-gray-100 pt-6 mt-10">
                        <p>Thank you for your business.</p>
                        <p>Generated by StockInventory System</p>
                    </div>

                </div>
            </div>
        </div>
    );
}