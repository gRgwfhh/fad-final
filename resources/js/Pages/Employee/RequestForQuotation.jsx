import React, { useState, useEffect } from 'react';
import { Head, router } from '@inertiajs/react';
import Header from '../../Components/Header';

const UNIT_OPTIONS = [
    'pcs', 'pc', 'piece', 'pieces',
    'box', 'boxes', 'ream', 'reams',
    'set', 'sets', 'pair', 'pairs',
    'meter', 'meters', 'm', 'cm', 'mm',
    'kg', 'g', 'gram', 'kilograms', 'liter', 'liters', 'ml',
    'roll', 'rolls', 'bottle', 'bottles', 'can', 'cans',
    'dozen', 'dz', 'gross', 'gro',
    'carton', 'case', 'pack', 'bundle',
    'sheet', 'sheets', 'pad', 'pads',
    'tube', 'tubes', 'cartridge', 'cartridges',
    'hour', 'day', 'month', 'year'
];

export default function RequestForQuotation({ employee, procurementRequest, unreadNotifications = 0 }) {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const parseFormData = () => {
        try {
            const formData = typeof procurementRequest.form_data === 'string' 
                ? JSON.parse(procurementRequest.form_data) 
                : procurementRequest.form_data;
            return formData || {};
        } catch {
            return {};
        }
    };

    const prData = parseFormData();
    const prItems = prData.items || [];

    const [formData, setFormData] = useState({
        procurementRequestId: procurementRequest.id,
        businessName: '',
        date: new Date().toISOString().split('T')[0],
        address: '',
        items: prItems.map((item, index) => ({
            seqNo: (index + 1).toString(),
            stockNo: item.stockNo || '',
            qty: item.quantity || '',
            unit: item.unit || '',
            description: item.description || '',
            unitCost: item.unitCost || '',
            totalCost: item.totalCost || '',
        })),
        canvassedBy: {
            loggedInUser: `${employee.first_name} ${employee.last_name}`,
            additionalName: '',
        },
        communicatedBy: {
            name: '',
            position: '',
            date: new Date().toISOString().split('T')[0],
            tinNo: '',
            phone: '',
            email: '',
        },
        approver: {
            name: '',
            title: '',
        },
        requirements: {
            vat: false,
            businessPermit: false,
            taxClearance: false,
            philReg: false,
        },
        paymentTerms: '',
    });

    const handleChange = (field, value) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleNestedChange = (section, field, value) => {
        setFormData((prev) => ({
            ...prev,
            [section]: {
                ...prev[section],
                [field]: value,
            },
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validation
        if (!formData.businessName.trim()) {
            alert('Please enter business name');
            return;
        }

        if (!formData.date) {
            alert('Please select a date');
            return;
        }

        if (!formData.address.trim()) {
            alert('Please enter address');
            return;
        }

        if (formData.items.some(item => !item.unitCost || parseFloat(item.unitCost) <= 0)) {
            alert('Please fill in all unit costs for items with valid amounts');
            return;
        }

        if (!formData.communicatedBy.name.trim()) {
            alert('Please enter communicated by name');
            return;
        }

        if (!formData.communicatedBy.position.trim()) {
            alert('Please enter communicated by position');
            return;
        }

        if (!formData.paymentTerms.trim()) {
            alert('Please enter payment terms');
            return;
        }

        setIsSubmitting(true);

        try {
            const response = await fetch('/rfq/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'),
                },
                body: JSON.stringify(formData),
            });

            const result = await response.json();

            if (result.success) {
                alert('RFQ submitted successfully!');
                router.visit('/employee_dashboard');
            } else {
                alert(result.error || 'Failed to submit RFQ');
            }
        } catch (error) {
            console.error('Error submitting RFQ:', error);
            alert('An error occurred while submitting the form');
        } finally {
            setIsSubmitting(false);
        }
    };

    const totalAmount = formData.items.reduce((sum, item) => sum + (parseFloat(item.totalCost) || 0), 0);

    return (
        <div className="min-h-screen bg-[#091538]" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            <Head title="Request for Quotation" />

            <Header
                user={employee}
                role="employee"
                accountLabel="Employee Account"
                unreadNotifications={unreadNotifications}
            />

            <main className="w-full px-8 py-10">
                <div className="bg-white rounded-3xl shadow-2xl p-8">
                    <h2 className="text-3xl font-black italic text-gray-900 mb-2">REQUEST FOR QUOTATION</h2>
                    <p className="text-sm text-gray-600 mb-6">Based on Approved PR: {procurementRequest.pr_number}</p>

                    <form onSubmit={handleSubmit}>
                        {/* Business Information */}
                        <div className="grid grid-cols-2 gap-4 mb-6">
                            <div>
                                <label className="block text-sm font-bold text-gray-900 mb-2">Business Name <span className="text-red-500">*</span></label>
                                <input
                                    type="text"
                                    value={formData.businessName}
                                    onChange={(e) => handleChange('businessName', e.target.value)}
                                    className="w-full border border-gray-400 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-900 mb-2">Date <span className="text-red-500">*</span></label>
                                <input
                                    type="date"
                                    value={formData.date}
                                    onChange={(e) => handleChange('date', e.target.value)}
                                    className="w-full border border-gray-400 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                    required
                                />
                            </div>
                        </div>

                        <div className="mb-6">
                            <label className="block text-sm font-bold text-gray-900 mb-2">Address <span className="text-red-500">*</span></label>
                            <textarea
                                value={formData.address}
                                onChange={(e) => handleChange('address', e.target.value)}
                                className="w-full border border-gray-400 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#091538] min-h-[80px]"
                                required
                            />
                        </div>

                        {/* Items Table */}
                        <div className="mb-6">
                            <h3 className="text-lg font-bold text-gray-900 mb-3">ITEMS</h3>
                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse border border-gray-400 text-sm">
                                    <thead>
                                        <tr className="bg-gray-100">
                                            <th className="border border-gray-400 p-2 font-bold">SEQ NO.</th>
                                            <th className="border border-gray-400 p-2 font-bold">STOCK NO.</th>
                                            <th className="border border-gray-400 p-2 font-bold">QTY</th>
                                            <th className="border border-gray-400 p-2 font-bold">UNIT</th>
                                            <th className="border border-gray-400 p-2 font-bold">DESCRIPTION</th>
                                            <th className="border border-gray-400 p-2 font-bold">UNIT COST</th>
                                            <th className="border border-gray-400 p-2 font-bold">TOTAL COST</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {formData.items.map((item, index) => (
                                            <tr key={index}>
                                                <td className="border border-gray-400 p-2 text-center">{item.seqNo}</td>
                                                <td className="border border-gray-400 p-2">
                                                    <input
                                                        type="text"
                                                        value={item.stockNo}
                                                        readOnly
                                                        className="w-full px-2 py-1 text-sm bg-gray-100"
                                                    />
                                                </td>
                                                <td className="border border-gray-400 p-2">
                                                    <input
                                                        type="text"
                                                        value={item.qty}
                                                        readOnly
                                                        className="w-full px-2 py-1 text-sm bg-gray-100"
                                                    />
                                                </td>
                                                <td className="border border-gray-400 p-2">
                                                    <input
                                                        type="text"
                                                        value={item.unit}
                                                        readOnly
                                                        className="w-full px-2 py-1 text-sm bg-gray-100"
                                                    />
                                                </td>
                                                <td className="border border-gray-400 p-2">
                                                    <input
                                                        type="text"
                                                        value={item.description}
                                                        readOnly
                                                        className="w-full px-2 py-1 text-sm bg-gray-100"
                                                    />
                                                </td>
                                                <td className="border border-gray-400 p-2">
                                                    <input
                                                        type="text"
                                                        value={item.unitCost}
                                                        readOnly
                                                        className="w-full px-2 py-1 text-sm bg-gray-100"
                                                    />
                                                </td>
                                                <td className="border border-gray-400 p-2">
                                                    <input
                                                        type="text"
                                                        value={item.totalCost}
                                                        readOnly
                                                        className="w-full px-2 py-1 text-sm bg-gray-100"
                                                    />
                                                </td>
                                            </tr>
                                        ))}
                                        <tr className="bg-gray-200 font-bold">
                                            <td colSpan="6" className="border border-gray-400 p-2 text-right">TOTAL:</td>
                                            <td className="border border-gray-400 p-2">₱{totalAmount.toFixed(2)}</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Canvassed By */}
                        <div className="mb-6">
                            <h3 className="text-lg font-bold text-gray-900 mb-3">CANVASSED BY</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-2">Logged In User</label>
                                    <input
                                        type="text"
                                        value={formData.canvassedBy.loggedInUser}
                                        readOnly
                                        className="w-full border border-gray-400 rounded-md px-3 py-2 text-sm bg-gray-100"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-2">Additional Name (Optional)</label>
                                    <input
                                        type="text"
                                        value={formData.canvassedBy.additionalName}
                                        onChange={(e) => handleNestedChange('canvassedBy', 'additionalName', e.target.value)}
                                        className="w-full border border-gray-400 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                        placeholder="Enter additional name if any"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Communicated By */}
                        <div className="mb-6">
                            <h3 className="text-lg font-bold text-gray-900 mb-3">COMMUNICATED BY</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-2">Name <span className="text-red-500">*</span></label>
                                    <input
                                        type="text"
                                        value={formData.communicatedBy.name}
                                        onChange={(e) => handleNestedChange('communicatedBy', 'name', e.target.value)}
                                        className="w-full border border-gray-400 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-2">Position <span className="text-red-500">*</span></label>
                                    <input
                                        type="text"
                                        value={formData.communicatedBy.position}
                                        onChange={(e) => handleNestedChange('communicatedBy', 'position', e.target.value)}
                                        className="w-full border border-gray-400 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-2">Date</label>
                                    <input
                                        type="date"
                                        value={formData.communicatedBy.date}
                                        onChange={(e) => handleNestedChange('communicatedBy', 'date', e.target.value)}
                                        className="w-full border border-gray-400 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-2">TIN No.</label>
                                    <input
                                        type="text"
                                        value={formData.communicatedBy.tinNo}
                                        onChange={(e) => handleNestedChange('communicatedBy', 'tinNo', e.target.value)}
                                        className="w-full border border-gray-400 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-2">Phone</label>
                                    <input
                                        type="text"
                                        value={formData.communicatedBy.phone}
                                        onChange={(e) => handleNestedChange('communicatedBy', 'phone', e.target.value)}
                                        className="w-full border border-gray-400 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-2">Email</label>
                                    <input
                                        type="email"
                                        value={formData.communicatedBy.email}
                                        onChange={(e) => handleNestedChange('communicatedBy', 'email', e.target.value)}
                                        className="w-full border border-gray-400 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Requirements */}
                        <div className="mb-6">
                            <h3 className="text-lg font-bold text-gray-900 mb-3">REQUIREMENTS</h3>
                            <div className="space-y-2">
                                <label className="flex items-center">
                                    <input
                                        type="checkbox"
                                        checked={formData.requirements.vat}
                                        onChange={(e) => handleNestedChange('requirements', 'vat', e.target.checked)}
                                        className="mr-2"
                                    />
                                    <span className="text-sm">VAT Registration Certificate</span>
                                </label>
                                <label className="flex items-center">
                                    <input
                                        type="checkbox"
                                        checked={formData.requirements.businessPermit}
                                        onChange={(e) => handleNestedChange('requirements', 'businessPermit', e.target.checked)}
                                        className="mr-2"
                                    />
                                    <span className="text-sm">Business Permit</span>
                                </label>
                                <label className="flex items-center">
                                    <input
                                        type="checkbox"
                                        checked={formData.requirements.taxClearance}
                                        onChange={(e) => handleNestedChange('requirements', 'taxClearance', e.target.checked)}
                                        className="mr-2"
                                    />
                                    <span className="text-sm">Tax Clearance</span>
                                </label>
                                <label className="flex items-center">
                                    <input
                                        type="checkbox"
                                        checked={formData.requirements.philReg}
                                        onChange={(e) => handleNestedChange('requirements', 'philReg', e.target.checked)}
                                        className="mr-2"
                                    />
                                    <span className="text-sm">PhilGEPS Registration</span>
                                </label>
                            </div>
                        </div>

                        {/* Payment Terms */}
                        <div className="mb-6">
                            <label className="block text-sm font-bold text-gray-900 mb-2">Payment Terms <span className="text-red-500">*</span></label>
                            <textarea
                                value={formData.paymentTerms}
                                onChange={(e) => handleChange('paymentTerms', e.target.value)}
                                className="w-full border border-gray-400 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#091538] min-h-[80px]"
                                placeholder="Enter payment terms..."
                                required
                            />
                        </div>

                        {/* Submit Button */}
                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => router.visit('/employee_dashboard')}
                                className="px-6 py-2 text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-lg font-bold transition"
                                disabled={isSubmitting}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-6 py-2 text-white bg-[#091538] hover:opacity-90 rounded-lg font-bold transition"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? 'Submitting...' : 'Submit RFQ'}
                            </button>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
}
