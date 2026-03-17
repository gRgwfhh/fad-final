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

const createEmptyItem = () => ({
    stockNo: '',
    unit: '',
    description: '',
    quantity: '',
    unitCost: '',
    totalCost: '',
});

export default function ProcurementRequest({ employee, unreadNotifications = 0, role = 'employee' }) {
    const [activeForm, setActiveForm] = useState('PR');
    const [formData, setFormData] = useState({
        department: 'DMW-X',
        section: 'FAD',
        prNo: '',
        date: new Date().toISOString().split('T')[0],
        purpose: '',
        items: [createEmptyItem()],
        requestedBy: {
            signature: '',
            printedName: '',
            designation: '',
        },
        approvedBy: {
            signature: '',
            printedName: '',
            designation: '',
        },
    });
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    const normalizeValue = (value) => String(value ?? '').trim();

    const handleItemChange = (index, key, value) => {
        const updatedItems = [...formData.items];
        updatedItems[index] = { ...updatedItems[index], [key]: value };

        if (key === 'quantity' || key === 'unitCost') {
            const qty = parseFloat(updatedItems[index].quantity || 0);
            const unitCost = parseFloat(updatedItems[index].unitCost || 0);
            const total = qty && unitCost ? (qty * unitCost).toFixed(2) : '';
            updatedItems[index].totalCost = total;
        }

        setFormData({ ...formData, items: updatedItems });
    };

    const handleAddRow = () => {
        setFormData({ ...formData, items: [...formData.items, createEmptyItem()] });
    };

    const handleRemoveRow = (index) => {
        if (formData.items.length > 1) {
            const updatedItems = formData.items.filter((_, i) => i !== index);
            setFormData({ ...formData, items: updatedItems });
        } else {
            alert('You must have at least one item in the table.');
        }
    };

    useEffect(() => {
        if (!employee) return;
        const fullName = [employee.first_name, employee.middle_name, employee.last_name, employee.suffix]
            .filter(Boolean)
            .join(' ');
        const designation = employee.designation || '';
        
        setFormData((prev) => ({
            ...prev,
            requestedBy: {
                ...prev.requestedBy,
                printedName: fullName,
                designation: designation,
            },
        }));
    }, [employee]);

    useEffect(() => {
        if (successMessage) {
            const timer = setTimeout(() => setSuccessMessage(''), 3000);
            return () => clearTimeout(timer);
        }
    }, [successMessage]);

    useEffect(() => {
        if (errorMessage) {
            const timer = setTimeout(() => setErrorMessage(''), 3000);
            return () => clearTimeout(timer);
        }
    }, [errorMessage]);

    const handleAddRfqRow = () => {
        const nextSeq = formData.rfqData.items.length + 1;
        const newRow = { seqNo: String(nextSeq), qty: '', unit: '', description: '', unitCost: '', totalCost: '' };
        setFormData({
            ...formData,
            rfqData: { ...formData.rfqData, items: [...formData.rfqData.items, newRow] },
        });
    };


    const handleImportFile = (file) => {
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const text = e.target.result;
            
            // Parse CSV
            if (file.name.endsWith('.csv')) {
                const lines = text.split('\n');
                const headers = lines[0].split(',');
                
                // Skip header row, parse data rows
                const newItems = [];
                for (let i = 1; i < Math.min(lines.length, 9); i++) {
                    if (!lines[i].trim()) continue;
                    
                    const values = lines[i].split(',');
                    const qty = parseFloat(values[3] || 0);
                    const unitCost = parseFloat(values[4] || 0);
                    
                    newItems.push({
                        stockNo: values[0] || '',
                        unit: values[1] || '',
                        description: values[2] || '',
                        quantity: values[3] || '',
                        unitCost: values[4] || '',
                        totalCost: qty && unitCost ? (qty * unitCost).toFixed(2) : '',
                    });
                }
                
                // Fill remaining rows with empty items
                while (newItems.length < 8) {
                    newItems.push({
                        stockNo: '',
                        unit: '',
                        description: '',
                        quantity: '',
                        unitCost: '',
                        totalCost: '',
                    });
                }
                
                setFormData({ ...formData, items: newItems });
                alert('Items imported successfully!');
            } else {
                alert('Please upload a CSV file. Excel support coming soon.');
            }
        };
        
        reader.readAsText(file);
    };

    const handleSubmit = async () => {
        // Validate required fields
        if (!formData.date) {
            alert('Please fill in the Date field.');
            return;
        }

        if (!normalizeValue(formData.purpose)) {
            alert('Please fill in the Purpose field.');
            return;
        }

        if (!Array.isArray(formData.items) || formData.items.length === 0) {
            alert('Please add at least one item to the purchase request.');
            return;
        }

        const invalidRequiredItemIndex = formData.items.findIndex((item) =>
            !normalizeValue(item.unit) ||
            !normalizeValue(item.description) ||
            !normalizeValue(item.quantity)
        );

        if (invalidRequiredItemIndex !== -1) {
            alert(`Please fill in all required item fields (Unit, Item Description, Quantity) in row ${invalidRequiredItemIndex + 1}.`);
            return;
        }

        const invalidQuantityIndex = formData.items.findIndex((item) => {
            const quantity = Number(item.quantity);
            return !Number.isFinite(quantity) || quantity <= 0;
        });

        if (invalidQuantityIndex !== -1) {
            alert(`Quantity must be greater than 0 in row ${invalidQuantityIndex + 1}.`);
            return;
        }

        // Generate stockNo for each item before submission
        const year = new Date().getFullYear();
        const itemsWithStockNo = formData.items.map((item, index) => ({
            ...item,
            unit: normalizeValue(item.unit),
            description: normalizeValue(item.description),
            quantity: normalizeValue(item.quantity),
            stockNo: `PR-${year}-${String(index + 1).padStart(4, '0')}`
        }));

        // Submit to backend
        try {
            const response = await fetch('/procurement/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'),
                },
                body: JSON.stringify({
                    department: formData.department,
                    section: formData.section,
                    request_date: formData.date,
                    purpose: normalizeValue(formData.purpose),
                    items: itemsWithStockNo,
                    requested_by: formData.requestedBy,
                    approved_by: formData.approvedBy,
                }),
            });

            const result = await response.json();
            
            if (result.success) {
                setSuccessMessage('Purchase Request submitted successfully!');
                setErrorMessage('');
                // Redirect to dashboard
                setTimeout(() => {
                    window.location.href = role === 'head' ? '/head_dashboard' : '/employee_dashboard';
                }, 2000);
            } else {
                setErrorMessage('Error submitting request: ' + (result.error || 'Unknown error'));
                setSuccessMessage('');
            }
        } catch (error) {
            console.error('Error:', error);
            setErrorMessage('Error submitting request. Please try again.');
            setSuccessMessage('');
        }
    };

    const totalSum = formData.items.reduce((sum, item) => {
        const value = parseFloat(item.totalCost || 0);
        return sum + (Number.isNaN(value) ? 0 : value);
    }, 0);

    return (
        <div className="bg-white min-h-screen">
            <div className="bg-[#091538] min-h-screen" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                <Head title="Procurement Forms" />

                <Header
                    user={employee}
                    role={role}
                    accountLabel={role === 'head' ? 'Head Account' : 'Employee Account'}
                    unreadNotifications={unreadNotifications}
                />

                {successMessage && (
                    <div className="fixed top-5 left-1/2 transform -translate-x-1/2 bg-green-200 text-black px-8 py-3 rounded-full font-black uppercase text-sm italic shadow-lg z-[1000]">
                        {successMessage}
                    </div>
                )}

                {errorMessage && (
                    <div className="fixed top-5 left-1/2 transform -translate-x-1/2 bg-red-200 text-black px-8 py-3 rounded-full font-black uppercase text-sm italic shadow-lg z-[1000]">
                        {errorMessage}
                    </div>
                )}

                <main className="w-full px-8 py-10 overflow-visible">
                    <div className="bg-white rounded-3xl shadow-2xl p-8 overflow-visible">
                        <button onClick={() => router.visit(role === 'head' ? '/head_dashboard' : '/employee_dashboard')} className="flex items-center gap-1 text-sm text-gray-500 hover:text-blue-600 mb-6 transition-colors">
                            <ArrowLeft className="w-4 h-4" />
                            <span>Back to Dashboard</span>
                        </button>
                        <div className="flex flex-wrap gap-4 mb-8">
                            <div className="mb-6">
                        <h2 className="text-3xl font-black italic text-gray-900 mb-1">PURCHASE REQUEST</h2>
                    </div>
                        </div>

                        {activeForm === 'PR' && (
                            <>
                                <section className="bg-[#f8fafc] border border-slate-200 rounded-2xl p-6 overflow-visible">
                                    <div className="flex items-center justify-between mb-6">
                                        <h2 className="text-2xl font-black text-[#091538]">Purchase Request</h2>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1">Department <span className="text-red-600">*</span></label>
                                            <input
                                                type="text"
                                                value={formData.department}
                                                disabled
                                                required
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-gray-100 cursor-not-allowed"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1">Section <span className="text-red-600">*</span></label>
                                            <input
                                                type="text"
                                                value={formData.section}
                                                disabled
                                                required
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-gray-100 cursor-not-allowed"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1">PR No. (auto-generated on approval)</label>
                                            <input
                                                type="text"
                                                value={formData.prNo}
                                                readOnly
                                                placeholder="Will be generated upon approval"
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-gray-100 cursor-not-allowed"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1">Date <span className="text-red-600">*</span></label>
                                            <input
                                                type="date"
                                                value={formData.date}
                                                disabled
                                                required
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-gray-100 cursor-not-allowed"
                                            />
                                        </div>
                                    </div>

                                    <div className="mt-6 overflow-visible">
                                        <div className="flex items-center justify-between mb-3">
                                            <h3 className="text-sm font-bold text-slate-700">Items</h3>
                                            <button
                                                type="button"
                                                onClick={handleAddRow}
                                                className="bg-[#091538] text-white px-4 py-2 rounded-lg text-xs font-bold"
                                            >
                                                + Add Row
                                            </button>
                                        </div>
                                        <div className="overflow-visible">
                                            <table className="w-full text-sm border border-slate-200">
                                                <thead className="bg-slate-100">
                                                    <tr>
                                                        <th className="border border-slate-200 px-2 py-2 text-left">Stock No.</th>
                                                        <th className="border border-slate-200 px-2 py-2 text-left">Unit <span className="text-red-600">*</span></th>
                                                        <th className="border border-slate-200 px-2 py-2 text-left">Item Description <span className="text-red-600">*</span></th>
                                                        <th className="border border-slate-200 px-2 py-2 text-right">Quantity <span className="text-red-600">*</span></th>
                                                        <th className="border border-slate-200 px-2 py-2 text-right">Unit Cost</th>
                                                        <th className="border border-slate-200 px-2 py-2 text-right">Total Cost</th>
                                                        <th className="border border-slate-200 px-2 py-2 text-center">Action</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {formData.items.map((item, index) => (
                                                        <tr key={index} className="odd:bg-white even:bg-slate-50">
                                                            <td className="border border-slate-200 px-2 py-1">
                                                                <input
                                                                    type="text"
                                                                    value={`PR-${new Date().getFullYear()}-${String(index + 1).padStart(4, '0')}`}
                                                                    readOnly
                                                                    className="w-full bg-gray-50 text-slate-700 font-semibold outline-none text-sm cursor-not-allowed"
                                                                />
                                                            </td>
                                                            <td className="border border-slate-200 px-2 py-1">
                                                                <select
                                                                    value={item.unit}
                                                                    onChange={(e) => handleItemChange(index, 'unit', e.target.value)}
                                                                    required
                                                                    className="w-full bg-transparent outline-none text-sm py-1 px-2 border border-slate-200 rounded"
                                                                >
                                                                    <option value="" disabled>Select unit</option>
                                                                    {UNIT_OPTIONS.map((option) => (
                                                                        <option key={option} value={option}>
                                                                            {option}
                                                                        </option>
                                                                    ))}
                                                                </select>
                                                            </td>
                                                            <td className="border border-slate-200 px-2 py-1">
                                                                <input
                                                                    type="text"
                                                                    value={item.description}
                                                                    onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                                                                    required
                                                                    className="w-full bg-transparent outline-none text-sm"
                                                                />
                                                            </td>
                                                            <td className="border border-slate-200 px-2 py-1 text-right">
                                                                <input
                                                                    type="number"
                                                                    value={item.quantity}
                                                                    onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                                                                    min="0.01"
                                                                    step="any"
                                                                    required
                                                                    className="w-full bg-transparent outline-none text-sm text-right"
                                                                />
                                                            </td>
                                                            <td className="border border-slate-200 px-2 py-1 text-right">
                                                                <input
                                                                    type="number"
                                                                    step="0.01"
                                                                    value={item.unitCost}
                                                                    onChange={(e) => handleItemChange(index, 'unitCost', e.target.value)}
                                                                    className="w-full bg-transparent outline-none text-sm text-right"
                                                                />
                                                            </td>
                                                            <td className="border border-slate-200 px-2 py-1 text-right">
                                                                {item.totalCost ? `₱${parseFloat(item.totalCost || 0).toFixed(2)}` : ''}
                                                            </td>
                                                            <td className="border border-slate-200 px-2 py-1 text-center">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleRemoveRow(index)}
                                                                    className="text-red-600 hover:text-red-800 font-bold text-lg"
                                                                    title="Remove row"
                                                                >
                                                                    ✕
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                    <tr className="bg-slate-100 font-bold">
                                                        <td className="border border-slate-200 px-2 py-2 text-right" colSpan="5">TOTAL</td>
                                                        <td className="border border-slate-200 px-2 py-2 text-right">
                                                            {totalSum ? `₱${totalSum.toFixed(2)}` : ''}
                                                        </td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>

                                    <div className="mt-6">
                                        <label className="block text-sm font-bold text-slate-700 mb-2">Purpose <span className="text-red-600">*</span></label>
                                        <textarea
                                            value={formData.purpose}
                                            onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                                            required
                                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm min-h-[90px]"
                                        />
                                    </div>

                                    <div className="mt-6 grid md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1">Requested by</label>
                                            <input
                                                type="text"
                                                value={formData.requestedBy.printedName}
                                                readOnly
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-gray-100"
                                                placeholder="Full name"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1">Approved by</label>
                                            <input
                                                type="text"
                                                value={formData.approvedBy.printedName}
                                                readOnly
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-gray-100"
                                                placeholder="Will be filled by approver"
                                            />
                                        </div>
                                    </div>
                                </section>

                                <div className="mt-6 flex items-center justify-end">
                                    <button
                                        type="button"
                                        onClick={handleSubmit}
                                        className="bg-[#091538] text-white font-bold px-5 py-2 rounded-lg"
                                    >
                                        Submit Request
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </main>

            </div>
        </div>
    );
}
