'use client';

import { useState, useEffect } from 'react';
import LocationCascadeSelector from '@/features/inventory/components/LocationCascadeSelector';
import apiClient from '@/lib/apiClient';

export default function POSCheckoutPage() {
    const [customers, setCustomers] = useState([]);
    const [cart, setCart] = useState([]); // Array of { productVariantId, name, quantityCount, unitPrice, rackId }
    const [selectedCustomer, setSelectedCustomer] = useState("");
    const [receivedAmount, setReceivedAmount] = useState(0);

    // Load initial data
    useEffect(() => {
        apiClient.get('/sales/customers').then(res => setCustomers(res.data.data));
    }, []);

    const handleCheckout = async () => {
        const totalAmount = cart.reduce((acc, item) => acc + (item.quantityCount * item.unitPrice), 0);

        const payload = {
            customerId: selectedCustomer,
            receivedAmount: parseFloat(receivedAmount),
            paymentMethod: 'CASH',
            items: cart.map(item => ({
                productVariantId: item.productVariantId,
                rackId: item.rackId,
                quantityCount: parseInt(item.quantityCount),
                quantityKg: 0,
                unitPrice: parseFloat(item.unitPrice)
            }))
        };

        try {
            await apiClient.post('/sales/checkout', payload);
            alert("Checkout Successful");
            setCart([]);
        } catch (err) {
            alert("Checkout Failed: " + err.response?.data?.error);
        }
    };

    return (
        <div className="p-8 max-w-5xl mx-auto">
            <h1 className="text-2xl font-bold mb-6">Point of Sale (Checkout)</h1>

            {/* Customer Select */}
            <select className="w-full p-2 border mb-4" onChange={(e) => setSelectedCustomer(e.target.value)}>
                <option value="">Select Customer</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>

            {/* Cart Table */}
            <table className="w-full border-collapse border mb-4">
                <thead><tr className="bg-gray-100"><th>Item</th><th>Qty</th><th>Source Rack</th><th>Price</th></tr></thead>
                <tbody>
                {cart.map((item, idx) => (
                    <tr key={idx} className="border-b">
                        <td>{item.name}</td>
                        <td>{item.quantityCount}</td>
                        <td>
                            <LocationCascadeSelector
                                onRackSelect={(id) => {
                                    const newCart = [...cart];
                                    newCart[idx].rackId = id;
                                    setCart(newCart);
                                }}
                            />
                        </td>
                        <td>${item.unitPrice * item.quantityCount}</td>
                    </tr>
                ))}
                </tbody>
            </table>

            <button onClick={handleCheckout} className="bg-blue-600 text-white px-6 py-2 rounded">
                Process Sale
            </button>
        </div>
    );
}