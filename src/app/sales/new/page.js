'use client';
import { useState } from 'react';

export default function CreateSalesOrderPage() {
    // In production, this comes from GET /api/inventory/available
    const mockCatalog = [
        { variantId: "a54b5ba3-b2ff-4f44-a12b-9f63b34319ce", name: "Premium Widget A", totalStock: 150, price: 25.00 },
        { variantId: "88bc4a61-de8a-4b10-ad44-4affd3072882", name: "Standard Bolt B", totalStock: 80, price: 5.50 }
    ];

    const [cart, setCart] = useState([]);
    const [buyerName, setBuyerName] = useState('');

    const addToCart = (product) => {
        if (cart.find(item => item.variantId === product.variantId)) return;
        setCart([...cart, { ...product, orderQty: 1 }]);
    };

    const updateQty = (variantId, qty, maxStock) => {
        let cleanQty = parseInt(qty, 10) || 0;
        if (cleanQty > maxStock) cleanQty = maxStock; // Guardrail: Prevent overselling
        if (cleanQty < 1) cleanQty = 1;

        setCart(cart.map(item => item.variantId === variantId ? { ...item, orderQty: cleanQty } : item));
    };

    const submitOrder = async () => {
        if (!buyerName || cart.length === 0) return alert("Please enter a buyer and add items.");

        const payload = {
            buyerName,
            items: cart.map(item => ({ variantId: item.variantId, qty: item.orderQty }))
        };

        try {
            // Future API Call: POST /api/sales/create
            console.log("Submitting Order Payload:", payload);
            alert("Sales Order successfully generated! Sent to warehouse for picking.");
            setCart([]);
            setBuyerName('');
        } catch (err) {
            alert("Error creating order.");
        }
    };

    return (
        <div className="p-8 max-w-6xl mx-auto min-h-screen">
            <h1 className="text-2xl font-bold mb-6 text-gray-800 border-b pb-4">Create Sales Order</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Product Catalog */}
                <div className="bg-white p-6 border rounded-lg shadow-sm">
                    <h2 className="text-lg font-bold text-gray-700 mb-4">Available Catalog</h2>
                    <div className="space-y-3">
                        {mockCatalog.map(prod => (
                            <div key={prod.variantId} className="flex justify-between items-center p-3 border rounded hover:bg-gray-50">
                                <div>
                                    <p className="font-bold">{prod.name}</p>
                                    <p className="text-xs text-gray-500">In Stock: {prod.totalStock} | ${prod.price.toFixed(2)}</p>
                                </div>
                                <button
                                    onClick={() => addToCart(prod)}
                                    className="bg-blue-600 text-white px-3 py-1 text-sm rounded hover:bg-blue-700"
                                >
                                    Add
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Shopping Cart / Order Summary */}
                <div className="bg-white p-6 border rounded-lg shadow-md border-t-4 border-t-green-500">
                    <h2 className="text-lg font-bold text-gray-700 mb-4">Order Summary</h2>

                    <input
                        type="text"
                        placeholder="Buyer / Company Name *"
                        className="w-full p-2 mb-4 border rounded outline-none focus:border-green-500"
                        value={buyerName}
                        onChange={e => setBuyerName(e.target.value)}
                    />

                    {cart.length === 0 ? (
                        <p className="text-gray-400 text-sm italic">Cart is empty.</p>
                    ) : (
                        <div className="space-y-3 mb-6">
                            {cart.map(item => (
                                <div key={item.variantId} className="flex justify-between items-center bg-gray-50 p-3 border rounded">
                                    <div className="text-sm font-semibold">{item.name}</div>
                                    <div className="flex items-center gap-2">
                                        <label className="text-xs text-gray-500">Qty:</label>
                                        <input
                                            type="number"
                                            className="w-20 p-1 border rounded text-center"
                                            value={item.orderQty}
                                            onChange={e => updateQty(item.variantId, e.target.value, item.totalStock)}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    <button
                        onClick={submitOrder}
                        disabled={cart.length === 0}
                        className="w-full py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white font-bold rounded shadow transition"
                    >
                        Confirm & Push to Warehouse
                    </button>
                </div>
            </div>
        </div>
    );
}