'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function PartnerRegistrationPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        type: 'VENDOR',
        companyName: '',
        name: '',
        phone: '',
        email: '',
        address: '',
        creditLimit: 0,
        bankName: '',
        accountNo: '',
        ifscCode: '',
        taxId: ''
    });

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await fetch('http://localhost:5000/api/partners', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    type: formData.type,
                    companyName: formData.companyName,
                    name: formData.name,
                    phone: formData.phone,
                    email: formData.email,
                    address: formData.address,
                    creditLimit: parseFloat(formData.creditLimit) || 0,
                    // Note: These fields require matching columns in your prisma model
                    taxId: formData.taxId,
                    bankName: formData.bankName,
                    accountNo: formData.accountNo,
                    ifscCode: formData.ifscCode
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Registration failed");
            }

            alert("Partner registered successfully!");
            router.push('/partners'); // Adjust path as per your navigation structure
        } catch (error) {
            alert("Error: " + error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto p-6 bg-slate-50 min-h-screen">
            <h1 className="text-2xl font-bold mb-6 text-slate-900">Partner Management</h1>

            <div className="mb-6">
                <label className="block text-sm font-bold mb-2 text-slate-700">Select Registration Type</label>
                <select
                    name="type"
                    className="w-full border-2 border-slate-300 p-3 rounded-lg bg-white text-slate-900 font-medium"
                    value={formData.type}
                    onChange={handleInputChange}
                >
                    <option value="VENDOR">Supplier (Vendor)</option>
                    <option value="BUYER">Buyer</option>
                </select>
            </div>

            <form onSubmit={handleSubmit} className="p-8 bg-white shadow-md border border-slate-200 rounded-xl space-y-6">
                <h3 className="font-bold text-xl text-slate-900 uppercase border-b pb-4">
                    New {formData.type} Registration
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input required name="companyName" className="border border-slate-400 p-3 rounded-lg w-full text-slate-900 placeholder-slate-500" placeholder="Company Name"
                           value={formData.companyName} onChange={handleInputChange} />
                    <input required name="name" className="border border-slate-400 p-3 rounded-lg w-full text-slate-900 placeholder-slate-500" placeholder="Contact Name"
                           value={formData.name} onChange={handleInputChange} />
                    <input required name="phone" className="border border-slate-400 p-3 rounded-lg w-full text-slate-900 placeholder-slate-500" placeholder="Phone Number"
                           value={formData.phone} onChange={handleInputChange} />
                    <input name="email" className="border border-slate-400 p-3 rounded-lg w-full text-slate-900 placeholder-slate-500" placeholder="Email Address" type="email"
                           value={formData.email} onChange={handleInputChange} />
                </div>

                <div className="pt-4 border-t border-slate-200 space-y-4">
                    <p className="text-xs font-bold text-slate-500 uppercase">Financial & Tax Details</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input name="taxId" className="border border-slate-300 p-3 rounded-lg w-full text-slate-900 placeholder-slate-500" placeholder="Tax ID / GSTIN"
                               value={formData.taxId} onChange={handleInputChange} />
                        <input name="creditLimit" className="border border-slate-300 p-3 rounded-lg w-full text-slate-900 placeholder-slate-500" placeholder="Credit Limit" type="number"
                               value={formData.creditLimit} onChange={handleInputChange} />
                        <input name="bankName" className="border border-slate-300 p-3 rounded-lg w-full text-slate-900 placeholder-slate-500" placeholder="Bank Name"
                               value={formData.bankName} onChange={handleInputChange} />
                        <input name="accountNo" className="border border-slate-300 p-3 rounded-lg w-full text-slate-900 placeholder-slate-500" placeholder="Account Number"
                               value={formData.accountNo} onChange={handleInputChange} />
                        <input name="ifscCode" className="border border-slate-300 p-3 rounded-lg w-full text-slate-900 placeholder-slate-500" placeholder="IFSC Code"
                               value={formData.ifscCode} onChange={handleInputChange} />
                    </div>
                    <textarea name="address" className="w-full border border-slate-300 p-3 rounded-lg text-slate-900 placeholder-slate-500" placeholder="Business Address"
                              value={formData.address} onChange={handleInputChange} />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition shadow-lg"
                >
                    {loading ? 'Processing...' : `Register ${formData.type}`}
                </button>
            </form>
        </div>
    );
}