import React, { useState, useEffect } from 'react';
import { Head, Link } from '@inertiajs/react';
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

export default function ProcurementRequest({ employee, unreadNotifications = 0 }) {
    const [activeForm, setActiveForm] = useState('PR');
    const [unitSearchOpen, setUnitSearchOpen] = useState({});
    const [unitSearchText, setUnitSearchText] = useState({});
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
        aoqData: {
            date: new Date().toISOString().split('T')[0],
            particulars: '',
            vendors: [
                { name: '', email: '', contact: '' },
                { name: '', email: '', contact: '' },
                { name: '', email: '', contact: '' },
            ],
            items: [
                { qty: '', unit: '', items: '', quotations: ['', '', ''] },
            ],
            approvedBy: {
                printedName: '',
                designation: '',
            },
        },
        rfqData: {
            businessName: '',
            date: '',
            address: '',
            items: [
                { seqNo: '1', qty: '', unit: '', description: '', unitCost: '', totalCost: '' },
            ],
            communicatedBy: {
                name: '',
                position: '',
                date: '',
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
        },
    });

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
        const fullName = [employee.first_name, employee.middle_name, employee.last_name]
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

    const handleAddAoqRow = () => {
        const newRow = { qty: '', unit: '', items: '', quotations: formData.aoqData.vendors.map(() => '') };
        setFormData({
            ...formData,
            aoqData: { ...formData.aoqData, items: [...formData.aoqData.items, newRow] },
        });
    };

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

        if (!formData.purpose) {
            alert('Please fill in the Purpose field.');
            return;
        }

        // Check if at least one item is filled
        const hasItems = formData.items.some(item => 
            item.description || item.quantity || item.unitCost
        );

        if (!hasItems) {
            alert('Please add at least one item to the purchase request.');
            return;
        }

        // Validate that all items have unit, description, quantity, and unit cost
        const invalidItems = formData.items.filter(item => 
            (item.description || item.quantity || item.unitCost) && 
            (!item.unit || !item.description || !item.quantity || !item.unitCost)
        );

        if (invalidItems.length > 0) {
            alert('Please fill in all required fields (Unit, Description, Quantity, Unit Cost) for each item.');
            return;
        }

        // Generate stockNo for each item before submission
        const year = new Date().getFullYear();
        const itemsWithStockNo = formData.items.map((item, index) => ({
            ...item,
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
                    purpose: formData.purpose,
                    items: itemsWithStockNo,
                    requested_by: formData.requestedBy,
                    approved_by: formData.approvedBy,
                }),
            });

            const result = await response.json();
            
            if (result.success) {
                alert('Purchase Request submitted successfully!');
                // Redirect to dashboard
                window.location.href = '/employee_dashboard';
            } else {
                alert('Error submitting request: ' + (result.error || 'Unknown error'));
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Error submitting request. Please try again.');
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
                    role="employee"
                    accountLabel="Employee Account"
                    unreadNotifications={unreadNotifications}
                />

                <main className="w-full px-8 py-10">
                    <button
                        onClick={() => window.history.back()}
                        className="fixed left-6 top-32 z-30 bg-white rounded-full p-4 hover:bg-gray-100 transition-all shadow-lg"
                        aria-label="Back to previous page"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-[#091538]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                    </button>
                    <div className="bg-white rounded-3xl shadow-2xl p-8">
                        <div className="flex flex-wrap gap-4 mb-8">
                            {['PR', 'Abstract of Quotation', 'Request for Quotation'].map((label) => (
                                <button
                                    key={label}
                                    type="button"
                                    onClick={() => setActiveForm(label)}
                                    className={`px-6 py-3 rounded-full font-black uppercase tracking-widest transition-all ${
                                        activeForm === label
                                            ? 'bg-[#091538] text-white'
                                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                    }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>

                        {activeForm === 'PR' && (
                            <>
                                <section className="bg-[#f8fafc] border border-slate-200 rounded-2xl p-6">
                                    <div className="flex items-center justify-between mb-6">
                                        <h2 className="text-2xl font-black text-[#091538]">Purchase Request</h2>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1">Department</label>
                                            <input
                                                type="text"
                                                value={formData.department}
                                                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1">Section</label>
                                            <input
                                                type="text"
                                                value={formData.section}
                                                onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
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
                                            <label className="block text-sm font-bold text-slate-700 mb-1">Date</label>
                                            <input
                                                type="date"
                                                value={formData.date}
                                                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                            />
                                        </div>
                                    </div>

                                    <div className="mt-6">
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
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-sm border border-slate-200">
                                                <thead className="bg-slate-100">
                                                    <tr>
                                                        <th className="border border-slate-200 px-2 py-2 text-left">Stock No.</th>
                                                        <th className="border border-slate-200 px-2 py-2 text-left">Unit</th>
                                                        <th className="border border-slate-200 px-2 py-2 text-left">Item Description</th>
                                                        <th className="border border-slate-200 px-2 py-2 text-right">Quantity</th>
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
                                                            <td className="border border-slate-200 px-2 py-1 relative">
                                                                <div className="relative">
                                                                    <input
                                                                        type="text"
                                                                        value={unitSearchText[index] !== undefined ? unitSearchText[index] : item.unit}
                                                                        onChange={(e) => {
                                                                            const value = e.target.value;
                                                                            setUnitSearchText({ ...unitSearchText, [index]: value });
                                                                            handleItemChange(index, 'unit', value);
                                                                            setUnitSearchOpen({ ...unitSearchOpen, [index]: true });
                                                                        }}
                                                                        onFocus={() => setUnitSearchOpen({ ...unitSearchOpen, [index]: true })}
                                                                        onBlur={() => setTimeout(() => setUnitSearchOpen({ ...unitSearchOpen, [index]: false }), 200)}
                                                                        placeholder="Search unit..."
                                                                        className="w-full bg-transparent outline-none text-sm py-1 px-2 border border-slate-200 rounded"
                                                                    />
                                                                    {unitSearchOpen[index] && (
                                                                        <div className="absolute top-full left-0 right-0 bg-white border border-slate-300 rounded shadow-lg max-h-40 overflow-y-auto z-10 mt-1">
                                                                            {UNIT_OPTIONS.filter(opt => 
                                                                                opt.toLowerCase().includes((unitSearchText[index] || '').toLowerCase())
                                                                            ).map((option) => (
                                                                                <div
                                                                                    key={option}
                                                                                    onClick={() => {
                                                                                        handleItemChange(index, 'unit', option);
                                                                                        setUnitSearchText({ ...unitSearchText, [index]: option });
                                                                                        setUnitSearchOpen({ ...unitSearchOpen, [index]: false });
                                                                                    }}
                                                                                    className="px-3 py-2 hover:bg-blue-100 cursor-pointer text-sm"
                                                                                >
                                                                                    {option}
                                                                                </div>
                                                                            ))}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </td>
                                                            <td className="border border-slate-200 px-2 py-1">
                                                                <input
                                                                    type="text"
                                                                    value={item.description}
                                                                    onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                                                                    className="w-full bg-transparent outline-none text-sm"
                                                                />
                                                            </td>
                                                            <td className="border border-slate-200 px-2 py-1 text-right">
                                                                <input
                                                                    type="number"
                                                                    value={item.quantity}
                                                                    onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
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
                                        <label className="block text-sm font-bold text-slate-700 mb-2">Purpose</label>
                                        <textarea
                                            value={formData.purpose}
                                            onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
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

                        {activeForm === 'Abstract of Quotation' && (
                            <>
                                <section className="bg-[#f8fafc] border border-slate-200 rounded-2xl p-6">
                                    <div className="flex items-center justify-between mb-6">
                                        <h2 className="text-2xl font-black text-[#091538]">Abstract of Quotation</h2>
                                        <div className="flex items-center gap-2">
                                            <label className="text-sm font-bold text-slate-700">Date</label>
                                            <input
                                                type="date"
                                                value={formData.aoqData.date}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    aoqData: { ...formData.aoqData, date: e.target.value }
                                                })}
                                                className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                            />
                                        </div>
                                    </div>

                                    <div className="mb-6">
                                        <div className="flex items-center justify-between mb-3">
                                            <h3 className="text-sm font-bold text-slate-700">Quotation Table</h3>
                                            <button
                                                type="button"
                                                onClick={handleAddAoqRow}
                                                className="bg-[#091538] text-white px-4 py-2 rounded-lg text-xs font-bold"
                                            >
                                                + Add Row
                                            </button>
                                        </div>
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-sm border border-slate-200">
                                                <thead className="bg-slate-100">
                                                    <tr>
                                                        <th className="border border-slate-200 px-2 py-2 text-left">Particulars</th>
                                                        {formData.aoqData.vendors.map((vendor, idx) => (
                                                            <th key={idx} className="border border-slate-200 px-2 py-2 text-center min-w-[160px]">
                                                                <div className="font-bold text-slate-700">{vendor.name || `Vendor ${idx + 1}`}</div>
                                                                <div className="text-xs text-slate-500">{vendor.email}</div>
                                                            </th>
                                                        ))}
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    <tr className="bg-slate-50">
                                                        <td className="border border-slate-200 px-2 py-2">
                                                            <div className="grid grid-cols-[80px_80px_1fr] gap-2 text-xs font-bold text-slate-600">
                                                                <div>Qty</div>
                                                                <div>Unit</div>
                                                                <div>Items</div>
                                                            </div>
                                                        </td>
                                                        {formData.aoqData.vendors.map((_, idx) => (
                                                            <td key={idx} className="border border-slate-200 px-2 py-2 text-center">
                                                                <div className="grid grid-cols-2 gap-2 text-xs font-bold text-slate-600">
                                                                    <div>Unit Price</div>
                                                                    <div>Total Price</div>
                                                                </div>
                                                            </td>
                                                        ))}
                                                    </tr>
                                                    {formData.aoqData.items.map((item, rowIdx) => (
                                                        <tr key={rowIdx} className="odd:bg-white even:bg-slate-50">
                                                            <td className="border border-slate-200 px-2 py-2">
                                                                <div className="grid grid-cols-[80px_80px_1fr] gap-2">
                                                                    <input
                                                                        type="text"
                                                                        value={item.qty}
                                                                        onChange={(e) => {
                                                                            const updated = [...formData.aoqData.items];
                                                                            updated[rowIdx].qty = e.target.value;
                                                                            setFormData({ ...formData, aoqData: { ...formData.aoqData, items: updated } });
                                                                        }}
                                                                        className="border border-slate-200 rounded px-2 py-1 text-sm text-center"
                                                                    />
                                                                    <input
                                                                        type="text"
                                                                        value={item.unit}
                                                                        onChange={(e) => {
                                                                            const updated = [...formData.aoqData.items];
                                                                            updated[rowIdx].unit = e.target.value;
                                                                            setFormData({ ...formData, aoqData: { ...formData.aoqData, items: updated } });
                                                                        }}
                                                                        className="border border-slate-200 rounded px-2 py-1 text-sm text-center"
                                                                    />
                                                                    <input
                                                                        type="text"
                                                                        value={item.items}
                                                                        onChange={(e) => {
                                                                            const updated = [...formData.aoqData.items];
                                                                            updated[rowIdx].items = e.target.value;
                                                                            setFormData({ ...formData, aoqData: { ...formData.aoqData, items: updated } });
                                                                        }}
                                                                        className="border border-slate-200 rounded px-2 py-1 text-sm"
                                                                    />
                                                                </div>
                                                            </td>
                                                            {formData.aoqData.vendors.map((_, colIdx) => (
                                                                <td key={colIdx} className="border border-slate-200 px-2 py-2">
                                                                    <div className="grid grid-cols-2 gap-2">
                                                                        <input
                                                                            type="number"
                                                                            step="0.01"
                                                                            value={item.quotations[colIdx] || ''}
                                                                            onChange={(e) => {
                                                                                const updated = [...formData.aoqData.items];
                                                                                updated[rowIdx].quotations[colIdx] = e.target.value;
                                                                                setFormData({ ...formData, aoqData: { ...formData.aoqData, items: updated } });
                                                                            }}
                                                                            className="border border-slate-200 rounded px-2 py-1 text-sm text-right"
                                                                        />
                                                                        <div className="text-right text-sm text-slate-700 px-2 py-1">
                                                                            {item.quotations[colIdx]
                                                                                ? (parseFloat(item.qty || 0) * parseFloat(item.quotations[colIdx] || 0)).toFixed(2)
                                                                                : ''}
                                                                        </div>
                                                                    </div>
                                                                </td>
                                                            ))}
                                                        </tr>
                                                    ))}
                                                    <tr className="bg-slate-100 font-bold">
                                                        <td className="border border-slate-200 px-2 py-2 text-right">TOTAL</td>
                                                        {formData.aoqData.vendors.map((_, colIdx) => {
                                                            const total = formData.aoqData.items.reduce((sum, item) => {
                                                                const itemTotal = parseFloat(item.qty || 0) * parseFloat(item.quotations[colIdx] || 0);
                                                                return sum + itemTotal;
                                                            }, 0);
                                                            return (
                                                                <td key={colIdx} className="border border-slate-200 px-2 py-2">
                                                                    <div className="grid grid-cols-2 gap-2">
                                                                        <div></div>
                                                                        <div className="text-right">{total ? total.toFixed(2) : ''}</div>
                                                                    </div>
                                                                </td>
                                                            );
                                                        })}
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>

                                    <div className="mb-6">
                                        <h3 className="text-sm font-bold text-slate-700 mb-3">Vendor Details</h3>
                                        <div className="grid md:grid-cols-3 gap-4">
                                            {formData.aoqData.vendors.map((vendor, idx) => (
                                                <div key={idx} className="border border-slate-200 rounded-lg p-3 bg-white">
                                                    <div className="mb-2">
                                                        <label className="block text-xs font-bold text-slate-600 mb-1">Vendor {idx + 1}</label>
                                                        <input
                                                            type="text"
                                                            value={vendor.name}
                                                            onChange={(e) => {
                                                                const updated = [...formData.aoqData.vendors];
                                                                updated[idx].name = e.target.value;
                                                                setFormData({ ...formData, aoqData: { ...formData.aoqData, vendors: updated } });
                                                            }}
                                                            className="w-full border border-slate-200 rounded px-2 py-1 text-sm"
                                                            placeholder="Name"
                                                        />
                                                    </div>
                                                    <div className="mb-2">
                                                        <label className="block text-xs font-bold text-slate-600 mb-1">Email</label>
                                                        <input
                                                            type="email"
                                                            value={vendor.email}
                                                            onChange={(e) => {
                                                                const updated = [...formData.aoqData.vendors];
                                                                updated[idx].email = e.target.value;
                                                                setFormData({ ...formData, aoqData: { ...formData.aoqData, vendors: updated } });
                                                            }}
                                                            className="w-full border border-slate-200 rounded px-2 py-1 text-sm"
                                                            placeholder="Email"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-bold text-slate-600 mb-1">Contact</label>
                                                        <input
                                                            type="text"
                                                            value={vendor.contact}
                                                            onChange={(e) => {
                                                                const updated = [...formData.aoqData.vendors];
                                                                updated[idx].contact = e.target.value;
                                                                setFormData({ ...formData, aoqData: { ...formData.aoqData, vendors: updated } });
                                                            }}
                                                            className="w-full border border-slate-200 rounded px-2 py-1 text-sm"
                                                            placeholder="Contact"
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-1">Approved by</label>
                                        <input
                                            type="text"
                                            value={formData.aoqData.approvedBy.printedName}
                                            readOnly
                                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-gray-100"
                                            placeholder="Will be filled by approver"
                                        />
                                    </div>
                                </section>

                                <div className="mt-6 flex justify-end">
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

                        {activeForm === 'Request for Quotation' && (
                            <>
                                <section className="bg-[#f8fafc] border border-slate-200 rounded-2xl p-6">
                                    <div className="flex items-center justify-between mb-6">
                                        <h2 className="text-2xl font-black text-[#091538]">Request for Quotation</h2>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-4 mb-6">
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1">Business Name</label>
                                            <input
                                                type="text"
                                                value={formData.rfqData.businessName}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    rfqData: { ...formData.rfqData, businessName: e.target.value }
                                                })}
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1">Date</label>
                                            <input
                                                type="date"
                                                value={formData.rfqData.date}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    rfqData: { ...formData.rfqData, date: e.target.value }
                                                })}
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block text-sm font-bold text-slate-700 mb-1">Address</label>
                                            <input
                                                type="text"
                                                value={formData.rfqData.address}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    rfqData: { ...formData.rfqData, address: e.target.value }
                                                })}
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                            />
                                        </div>
                                    </div>

                                    <div className="mb-4 text-sm text-slate-600">
                                        Please furnish us your quotation (Government Price) of articles mentioned hereunder for an immediate purchase.
                                    </div>

                                    <div className="mb-6">
                                        <div className="flex items-center justify-between mb-3">
                                            <h3 className="text-sm font-bold text-slate-700">Items</h3>
                                            <button
                                                type="button"
                                                onClick={handleAddRfqRow}
                                                className="bg-[#091538] text-white px-4 py-2 rounded-lg text-xs font-bold"
                                            >
                                                + Add Row
                                            </button>
                                        </div>
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-sm border border-slate-200">
                                                <thead className="bg-slate-100">
                                                    <tr>
                                                        <th className="border border-slate-200 px-2 py-2 text-left">Seq. No.</th>
                                                        <th className="border border-slate-200 px-2 py-2 text-right">Qty</th>
                                                        <th className="border border-slate-200 px-2 py-2 text-left">Unit</th>
                                                        <th className="border border-slate-200 px-2 py-2 text-left">Item Description</th>
                                                        <th className="border border-slate-200 px-2 py-2 text-right">Unit Cost</th>
                                                        <th className="border border-slate-200 px-2 py-2 text-right">Total Cost</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {formData.rfqData.items.map((item, idx) => (
                                                        <tr key={idx} className="odd:bg-white even:bg-slate-50">
                                                            <td className="border border-slate-200 px-2 py-1">{item.seqNo}</td>
                                                            <td className="border border-slate-200 px-2 py-1 text-right">
                                                                <input
                                                                    type="number"
                                                                    value={item.qty}
                                                                    onChange={(e) => {
                                                                        const updated = [...formData.rfqData.items];
                                                                        updated[idx].qty = e.target.value;
                                                                        const qty = parseFloat(e.target.value || 0);
                                                                        const unitCost = parseFloat(updated[idx].unitCost || 0);
                                                                        updated[idx].totalCost = qty && unitCost ? (qty * unitCost).toFixed(2) : '';
                                                                        setFormData({ ...formData, rfqData: { ...formData.rfqData, items: updated } });
                                                                    }}
                                                                    className="w-full bg-transparent outline-none text-sm text-right"
                                                                />
                                                            </td>
                                                            <td className="border border-slate-200 px-2 py-1">
                                                                <input
                                                                    type="text"
                                                                    value={item.unit}
                                                                    onChange={(e) => {
                                                                        const updated = [...formData.rfqData.items];
                                                                        updated[idx].unit = e.target.value;
                                                                        setFormData({ ...formData, rfqData: { ...formData.rfqData, items: updated } });
                                                                    }}
                                                                    className="w-full bg-transparent outline-none text-sm"
                                                                />
                                                            </td>
                                                            <td className="border border-slate-200 px-2 py-1">
                                                                <input
                                                                    type="text"
                                                                    value={item.description}
                                                                    onChange={(e) => {
                                                                        const updated = [...formData.rfqData.items];
                                                                        updated[idx].description = e.target.value;
                                                                        setFormData({ ...formData, rfqData: { ...formData.rfqData, items: updated } });
                                                                    }}
                                                                    className="w-full bg-transparent outline-none text-sm"
                                                                />
                                                            </td>
                                                            <td className="border border-slate-200 px-2 py-1 text-right">
                                                                <input
                                                                    type="number"
                                                                    step="0.01"
                                                                    value={item.unitCost}
                                                                    onChange={(e) => {
                                                                        const updated = [...formData.rfqData.items];
                                                                        updated[idx].unitCost = e.target.value;
                                                                        const qty = parseFloat(updated[idx].qty || 0);
                                                                        const unitCost = parseFloat(e.target.value || 0);
                                                                        updated[idx].totalCost = qty && unitCost ? (qty * unitCost).toFixed(2) : '';
                                                                        setFormData({ ...formData, rfqData: { ...formData.rfqData, items: updated } });
                                                                    }}
                                                                    className="w-full bg-transparent outline-none text-sm text-right"
                                                                />
                                                            </td>
                                                            <td className="border border-slate-200 px-2 py-1 text-right">
                                                                {item.totalCost ? `₱${parseFloat(item.totalCost).toFixed(2)}` : ''}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-6 mb-6">
                                        <div>
                                            <h3 className="text-sm font-bold text-slate-700 mb-3">Communicated By</h3>
                                            <div className="space-y-3">
                                                <input
                                                    type="text"
                                                    value={formData.rfqData.communicatedBy.name}
                                                    onChange={(e) => setFormData({
                                                        ...formData,
                                                        rfqData: { ...formData.rfqData, communicatedBy: { ...formData.rfqData.communicatedBy, name: e.target.value } }
                                                    })}
                                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                                    placeholder="Name with signature"
                                                />
                                                <input
                                                    type="text"
                                                    value={formData.rfqData.communicatedBy.position}
                                                    onChange={(e) => setFormData({
                                                        ...formData,
                                                        rfqData: { ...formData.rfqData, communicatedBy: { ...formData.rfqData.communicatedBy, position: e.target.value } }
                                                    })}
                                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                                    placeholder="Position"
                                                />
                                                <input
                                                    type="date"
                                                    value={formData.rfqData.communicatedBy.date}
                                                    onChange={(e) => setFormData({
                                                        ...formData,
                                                        rfqData: { ...formData.rfqData, communicatedBy: { ...formData.rfqData.communicatedBy, date: e.target.value } }
                                                    })}
                                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                                />
                                                <input
                                                    type="text"
                                                    value={formData.rfqData.communicatedBy.tinNo}
                                                    onChange={(e) => setFormData({
                                                        ...formData,
                                                        rfqData: { ...formData.rfqData, communicatedBy: { ...formData.rfqData.communicatedBy, tinNo: e.target.value } }
                                                    })}
                                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                                    placeholder="TIN No."
                                                />
                                                <input
                                                    type="text"
                                                    value={formData.rfqData.communicatedBy.phone}
                                                    onChange={(e) => setFormData({
                                                        ...formData,
                                                        rfqData: { ...formData.rfqData, communicatedBy: { ...formData.rfqData.communicatedBy, phone: e.target.value } }
                                                    })}
                                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                                    placeholder="Phone/Mobile"
                                                />
                                                <input
                                                    type="email"
                                                    value={formData.rfqData.communicatedBy.email}
                                                    onChange={(e) => setFormData({
                                                        ...formData,
                                                        rfqData: { ...formData.rfqData, communicatedBy: { ...formData.rfqData.communicatedBy, email: e.target.value } }
                                                    })}
                                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                                    placeholder="Email address"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-bold text-slate-700 mb-3">Approver</h3>
                                            <div className="space-y-3">
                                                <input
                                                    type="text"
                                                    value={formData.rfqData.approver.name}
                                                    onChange={(e) => setFormData({
                                                        ...formData,
                                                        rfqData: { ...formData.rfqData, approver: { ...formData.rfqData.approver, name: e.target.value } }
                                                    })}
                                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                                    placeholder="Name"
                                                />
                                                <input
                                                    type="text"
                                                    value={formData.rfqData.approver.title}
                                                    onChange={(e) => setFormData({
                                                        ...formData,
                                                        rfqData: { ...formData.rfqData, approver: { ...formData.rfqData.approver, title: e.target.value } }
                                                    })}
                                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                                    placeholder="Title/Position"
                                                />
                                            </div>

                                            <div className="mt-4">
                                                <label className="block text-sm font-bold text-slate-700 mb-2">Please answer</label>
                                                <div className="space-y-2 text-sm text-slate-700">
                                                    <label className="flex items-center gap-2">
                                                        <input
                                                            type="checkbox"
                                                            checked={formData.rfqData.requirements.vat}
                                                            onChange={(e) => setFormData({
                                                                ...formData,
                                                                rfqData: { ...formData.rfqData, requirements: { ...formData.rfqData.requirements, vat: e.target.checked } }
                                                            })}
                                                        />
                                                        VAT / Non-VAT
                                                    </label>
                                                    <label className="flex items-center gap-2">
                                                        <input
                                                            type="checkbox"
                                                            checked={formData.rfqData.requirements.businessPermit}
                                                            onChange={(e) => setFormData({
                                                                ...formData,
                                                                rfqData: { ...formData.rfqData, requirements: { ...formData.rfqData.requirements, businessPermit: e.target.checked } }
                                                            })}
                                                        />
                                                        Business Mayor's Permit
                                                    </label>
                                                    <label className="flex items-center gap-2">
                                                        <input
                                                            type="checkbox"
                                                            checked={formData.rfqData.requirements.taxClearance}
                                                            onChange={(e) => setFormData({
                                                                ...formData,
                                                                rfqData: { ...formData.rfqData, requirements: { ...formData.rfqData.requirements, taxClearance: e.target.checked } }
                                                            })}
                                                        />
                                                        Tax Clearance
                                                    </label>
                                                    <label className="flex items-center gap-2">
                                                        <input
                                                            type="checkbox"
                                                            checked={formData.rfqData.requirements.philReg}
                                                            onChange={(e) => setFormData({
                                                                ...formData,
                                                                rfqData: { ...formData.rfqData, requirements: { ...formData.rfqData.requirements, philReg: e.target.checked } }
                                                            })}
                                                        />
                                                        Philippine Registration
                                                    </label>
                                                </div>
                                            </div>

                                            <div className="mt-4">
                                                <label className="block text-sm font-bold text-slate-700 mb-2">Payment Information (Preferably Landbank)</label>
                                                <textarea
                                                    value={formData.rfqData.paymentTerms}
                                                    onChange={(e) => setFormData({
                                                        ...formData,
                                                        rfqData: { ...formData.rfqData, paymentTerms: e.target.value }
                                                    })}
                                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm min-h-[90px]"
                                                    placeholder="Mode of Payment/Terms"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </section>

                                <div className="mt-6 flex justify-end">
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
