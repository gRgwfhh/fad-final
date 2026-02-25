import React, { useState, useEffect } from 'react';
import { Head, Link, router } from '@inertiajs/react';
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
                    role={role}
                    accountLabel={role === 'head' ? 'Head Account' : 'Employee Account'}
                    unreadNotifications={unreadNotifications}
                />

                <main className="w-full px-8 py-10">
                    <div className="bg-white rounded-3xl shadow-2xl p-8">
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
                    </div>
                </main>
            </div>
        </div>
    );
}
