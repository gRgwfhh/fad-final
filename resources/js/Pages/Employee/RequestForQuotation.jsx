import React, { useState, useEffect } from 'react';
import { Head, router } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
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

export default function RequestForQuotation({ employee, procurementRequest, unreadNotifications = 0, role = 'employee' }) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [hasSubmitted, setHasSubmitted] = useState(false);
    const [notice, setNotice] = useState(null);
    const [selectedItemId, setSelectedItemId] = useState('');

    useEffect(() => {
        setNotice(null);
    }, []);

    useEffect(() => {
        if (!notice) {
            return undefined;
        }

        const timerId = setTimeout(() => {
            setNotice(null);
        }, 5000);

        return () => clearTimeout(timerId);
    }, [notice]);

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
        items: [],
        canvassedBy: {
            loggedInUser: [employee.first_name, employee.middle_name, employee.last_name, employee.suffix].filter(Boolean).join(' '),
            additionalNames: [],
        },
        communicatedBy: [
            {
                name: '',
                position: '',
                date: new Date().toISOString().split('T')[0],
                tinNo: '',
                phone: '',
                email: '',
            },
        ],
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

    const handleNestedArrayChange = (section, index, field, value) => {
        setFormData((prev) => {
            const updatedArray = [...prev[section]];
            updatedArray[index] = { ...updatedArray[index], [field]: value };
            return { ...prev, [section]: updatedArray };
        });
    };

    const showNotice = (type, message) => {
        setNotice({ type, message });
    };

    const handleAddItem = () => {
        if (!selectedItemId) {
            alert('Please select an item');
            return;
        }

        const selectedIndex = parseInt(selectedItemId, 10);
        const selectedItem = prItems[selectedIndex];

        if (!selectedItem) {
            alert('Invalid item selection');
            return;
        }

        // Check if item is already added
        const itemExists = formData.items.some(item => item.stockNo === selectedItem.stockNo);
        if (itemExists) {
            alert('This item is already added');
            return;
        }

        const newItem = {
            seqNo: (formData.items.length + 1).toString(),
            stockNo: selectedItem.stockNo || '',
            qty: selectedItem.quantity || '',
            unit: selectedItem.unit || '',
            description: selectedItem.description || '',
            unitCost: selectedItem.unitCost || '',
            totalCost: selectedItem.totalCost || (selectedItem.quantity * selectedItem.unitCost) || '',
            prItemIndex: selectedIndex,
        };

        setFormData((prev) => ({
            ...prev,
            items: [...prev.items, newItem],
        }));

        setSelectedItemId('');
    };

    const handleRemoveItem = (index) => {
        setFormData((prev) => ({
            ...prev,
            items: prev.items.filter((_, i) => i !== index).map((item, newIndex) => ({
                ...item,
                seqNo: (newIndex + 1).toString(),
            })),
        }));
    };

    const handleItemChange = (index, field, value) => {
        setFormData((prev) => {
            const updatedItems = [...prev.items];
            updatedItems[index] = { ...updatedItems[index], [field]: value };

            // Auto-calculate totalCost if unitCost is changed
            if (field === 'unitCost') {
                const qty = parseFloat(updatedItems[index].qty) || 0;
                const unitCost = parseFloat(value) || 0;
                updatedItems[index].totalCost = (qty * unitCost).toFixed(2);
            }

            return { ...prev, items: updatedItems };
        });
    };

    const handleAddCanvassedName = () => {
        setFormData((prev) => ({
            ...prev,
            canvassedBy: {
                ...prev.canvassedBy,
                additionalNames: [...(prev.canvassedBy.additionalNames || []), ''],
            },
        }));
    };

    const handleCanvassedNameChange = (index, value) => {
        setFormData((prev) => {
            const updatedNames = [...(prev.canvassedBy.additionalNames || [])];
            updatedNames[index] = value;

            return {
                ...prev,
                canvassedBy: {
                    ...prev.canvassedBy,
                    additionalNames: updatedNames,
                },
            };
        });
    };

    const handleRemoveCanvassedName = (index) => {
        setFormData((prev) => ({
            ...prev,
            canvassedBy: {
                ...prev.canvassedBy,
                additionalNames: (prev.canvassedBy.additionalNames || []).filter((_, i) => i !== index),
            },
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (hasSubmitted) {
            showNotice('info', 'This RFQ has already been submitted.');
            return;
        }
        
        // Prevent multiple submissions
        if (isSubmitting) {
            showNotice('info', 'Your RFQ is already being submitted. Please wait...');
            return;
        }
        
        // Validation
        if (!formData.businessName.trim()) {
            showNotice('error', 'Please enter business name.');
            return;
        }

        if (!formData.date) {
            showNotice('error', 'Please select a date.');
            return;
        }

        if (!formData.address.trim()) {
            showNotice('error', 'Please enter address.');
            return;
        }

        if (formData.items.length === 0) {
            showNotice('error', 'Please add at least one item.');
            return;
        }

        if (formData.items.some(item => !item.unitCost || parseFloat(item.unitCost) <= 0)) {
            showNotice('error', 'Please fill in all unit costs for items with valid amounts.');
            return;
        }

        if (!formData.communicatedBy[0].name.trim()) {
            showNotice('error', 'Please enter communicated by name.');
            return;
        }

        if (!formData.communicatedBy[0].position.trim()) {
            showNotice('error', 'Please enter communicated by position.');
            return;
        }

        if (!formData.paymentTerms.trim()) {
            showNotice('error', 'Please enter payment terms.');
            return;
        }

        setIsSubmitting(true);
        showNotice('info', 'Submitting RFQ. Please wait...');

        const cleanedAdditionalNames = (formData.canvassedBy.additionalNames || [])
            .map((name) => name.trim())
            .filter(Boolean);

        const payload = {
            ...formData,
            canvassedBy: {
                ...formData.canvassedBy,
                additionalNames: cleanedAdditionalNames,
                additionalName: cleanedAdditionalNames[0] || '',
            },
        };

        try {
            const response = await fetch('/rfq/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'),
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (result.success) {
                setHasSubmitted(true);
                setIsSubmitting(false);
                showNotice('success', 'RFQ submitted successfully. Redirecting to dashboard...');
                setTimeout(() => router.visit(role === 'head' ? '/head_dashboard' : '/employee_dashboard'), 800);
            } else {
                showNotice('error', result.error || 'An error occurred while submitting the RFQ. Please try again.');
                setIsSubmitting(false);
            }
        } catch (error) {
            console.error('Error submitting RFQ:', error);
            showNotice('error', 'An unexpected error occurred while submitting the form. Please try again or contact support.');
            setIsSubmitting(false);
        }
    };

    const totalAmount = formData.items.reduce((sum, item) => sum + (parseFloat(item.totalCost) || 0), 0);

    return (
        <div className="min-h-screen bg-[#091538]" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            <Head title="Request for Quotation" />

            <Header
                user={employee}
                role={role}
                accountLabel={role === 'head' ? 'Head Account' : 'Employee Account'}
                unreadNotifications={unreadNotifications}
            />

            {notice && (
                <div className={`fixed top-5 left-1/2 transform -translate-x-1/2 px-8 py-3 rounded-full font-black uppercase text-sm italic shadow-lg z-[1000] ${
                    notice.type === 'success'
                        ? 'bg-green-200 text-black'
                        : notice.type === 'error'
                        ? 'bg-red-200 text-black'
                        : 'bg-blue-200 text-black'
                }`}>
                    {notice.message}
                </div>
            )}

            <main className="w-full px-8 py-10">
                <div className="bg-white rounded-3xl shadow-2xl p-8">
                    <button onClick={() => router.visit(role === 'head' ? '/head_dashboard' : '/employee_dashboard')} className="flex items-center gap-1 text-sm text-gray-500 hover:text-blue-600 mb-6 transition-colors">
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back to Dashboard</span>
                    </button>
                    <div className="mb-6">
                        <h2 className="text-3xl font-black italic text-gray-900 mb-1">REQUEST FOR QUOTATION</h2>
                        <p className="text-sm text-gray-600">Based on Approved PR: {procurementRequest.pr_number}</p>
                    </div>

                    <form onSubmit={handleSubmit} noValidate>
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
                            
                            {/* Item Selection Dropdown */}
                            <div className="mb-4 flex gap-2">
                                <div className="flex-1">
                                    <label className="block text-sm font-bold text-gray-900 mb-2">Select Item from Purchase Request</label>
                                    <select
                                        value={selectedItemId}
                                        onChange={(e) => setSelectedItemId(e.target.value)}
                                        className="w-full border border-gray-400 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                    >
                                        <option value="">-- Select an Item --</option>
                                        {prItems.map((item, index) => (
                                            <option key={index} value={index}>
                                                {item.stockNo} - {item.description} (Qty: {item.quantity} {item.unit})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleAddItem}
                                    className="mt-7 px-4 py-2 bg-[#091538] text-white rounded-lg font-bold hover:opacity-90 transition"
                                >
                                    + Add Item
                                </button>
                            </div>

                            {/* Items Table */}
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
                                            <th className="border border-gray-400 p-2 font-bold">ACTION</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {formData.items.length === 0 ? (
                                            <tr>
                                                <td colSpan="8" className="border border-gray-400 p-4 text-center text-gray-500">
                                                    No items added yet. Please select and add items from the dropdown above.
                                                </td>
                                            </tr>
                                        ) : (
                                            formData.items.map((item, index) => (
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
                                                            type="number"
                                                            step="0.01"
                                                            value={item.unitCost}
                                                            onChange={(e) => handleItemChange(index, 'unitCost', e.target.value)}
                                                            className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:border-[#091538]"
                                                            placeholder="Enter unit cost"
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
                                                    <td className="border border-gray-400 p-2 text-center">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRemoveItem(index)}
                                                            className="text-red-500 hover:text-red-700 font-bold"
                                                            title="Delete item"
                                                        >
                                                            ✕
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                        {formData.items.length > 0 && (
                                            <tr className="bg-gray-200 font-bold">
                                                <td colSpan="6" className="border border-gray-400 p-2 text-right">TOTAL:</td>
                                                <td className="border border-gray-400 p-2">₱{totalAmount.toFixed(2)}</td>
                                                <td className="border border-gray-400 p-2"></td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Canvassed By */}
                        <div className="mb-6">
                            <h3 className="text-lg font-bold text-gray-900 mb-3">CANVASSED BY</h3>
                            <div className="space-y-4">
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
                                    <div className="flex items-center justify-between mb-2">
                                        <label className="block text-sm font-bold text-gray-900">Additional Name (Optional)</label>
                                        <button
                                            type="button"
                                            onClick={handleAddCanvassedName}
                                            className="px-4 py-2 bg-[#091538] text-white rounded-lg font-bold hover:opacity-90 transition"
                                        >
                                            + Add Another
                                        </button>
                                    </div>
                                    {(formData.canvassedBy.additionalNames || []).map((name, index) => (
                                        <div key={index} className="flex gap-2 mb-2">
                                            <input
                                                type="text"
                                                value={name}
                                                onChange={(e) => handleCanvassedNameChange(index, e.target.value)}
                                                className="flex-1 border border-gray-400 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                                placeholder="Enter additional name"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveCanvassedName(index)}
                                                className="px-3 py-2 bg-red-500 text-white rounded-lg font-bold hover:opacity-90 transition"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Communicated By Section */}
                        <div className="mb-6">
                            <h3 className="text-lg font-bold text-gray-900 mb-3">COMMUNICATED BY</h3>
                            {formData.communicatedBy.map((entry, index) => (
                                <div key={index} className="grid grid-cols-2 gap-4 mb-4 relative">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-900 mb-2">Name <span className="text-red-500">*</span></label>
                                        <input
                                            type="text"
                                            value={entry.name}
                                            onChange={(e) => handleNestedArrayChange('communicatedBy', index, 'name', e.target.value)}
                                            className="w-full border border-gray-400 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-900 mb-2">Position <span className="text-red-500">*</span></label>
                                        <input
                                            type="text"
                                            value={entry.position}
                                            onChange={(e) => handleNestedArrayChange('communicatedBy', index, 'position', e.target.value)}
                                            className="w-full border border-gray-400 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-900 mb-2">Date</label>
                                        <input
                                            type="date"
                                            value={entry.date}
                                            onChange={(e) => handleNestedArrayChange('communicatedBy', index, 'date', e.target.value)}
                                            className="w-full border border-gray-400 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-900 mb-2">TIN No.</label>
                                        <input
                                            type="text"
                                            value={entry.tinNo}
                                            onChange={(e) => handleNestedArrayChange('communicatedBy', index, 'tinNo', e.target.value)}
                                            className="w-full border border-gray-400 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-900 mb-2">Phone</label>
                                        <input
                                            type="text"
                                            value={entry.phone}
                                            onChange={(e) => handleNestedArrayChange('communicatedBy', index, 'phone', e.target.value)}
                                            className="w-full border border-gray-400 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-900 mb-2">Email</label>
                                        <input
                                            type="email"
                                            value={entry.email}
                                            onChange={(e) => handleNestedArrayChange('communicatedBy', index, 'email', e.target.value)}
                                            className="w-full border border-gray-400 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setFormData((prev) => {
                                            const updatedArray = prev.communicatedBy.filter((_, i) => i !== index);
                                            return { ...prev, communicatedBy: updatedArray };
                                        })}
                                        className="absolute top-0 right-0 px-2 py-1 bg-red-500 text-white rounded-lg font-bold hover:opacity-90 transition"
                                    >
                                        Remove
                                    </button>
                                </div>
                            ))}
                            <button
                                type="button"
                                onClick={() => setFormData((prev) => ({
                                    ...prev,
                                    communicatedBy: [
                                        ...prev.communicatedBy,
                                        {
                                            name: '',
                                            position: '',
                                            date: new Date().toISOString().split('T')[0],
                                            tinNo: '',
                                            phone: '',
                                            email: '',
                                        },
                                    ],
                                }))}
                                className="px-4 py-2 bg-[#091538] text-white rounded-lg font-bold hover:opacity-90 transition"
                            >
                                + Add Another
                            </button>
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
                                onClick={() => router.visit(role === 'head' ? '/head_dashboard' : '/employee_dashboard')}
                                className="px-6 py-2 text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-lg font-bold transition disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={isSubmitting}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className={`px-6 py-2 text-white rounded-lg font-bold transition flex items-center gap-2 ${
                                    isSubmitting || hasSubmitted
                                        ? 'bg-gray-500 cursor-not-allowed opacity-70' 
                                        : 'bg-[#091538] hover:opacity-90 cursor-pointer'
                                }`}
                                disabled={isSubmitting || hasSubmitted}
                            >
                                {isSubmitting ? (
                                    <>
                                        <span className="inline-block animate-spin">...</span>
                                        Submitting...
                                    </>
                                ) : hasSubmitted ? (
                                    'Submitted'
                                ) : (
                                    'Submit RFQ'
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
}
