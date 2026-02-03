import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import Header from '../../Components/Header';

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
    const [formData, setFormData] = useState({
        department: 'DMW-X',
        section: 'FAD',
        prNo: '',
        date: '',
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
        }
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
                    items: formData.items,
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

    const underline = {
        borderBottom: '1px solid #000',
        display: 'inline-block',
        minWidth: '140px',
        paddingBottom: '2px',
    };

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

                <main className="max-w-6xl mx-auto mt-6 px-8 py-10">
                    <Link
                        href="/employee_dashboard"
                        className="fixed left-6 top-32 z-30 bg-white rounded-full p-4 hover:bg-gray-100 transition-all shadow-lg"
                        aria-label="Back to Employee Dashboard"
                    >
                        <span className="text-xl">←</span>
                    </Link>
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
                            <section className="bg-white border-2 border-gray-700">
                                <div className="flex items-center justify-between p-4 border-b-2 border-gray-700">
                                    <img src="/images/tnf.png" alt="DMW Logo" className="h-16 w-16 object-contain" />
                                    <div className="text-center text-xs">
                                        <p className="text-sm font-bold">Republic of the Philippines</p>
                                        <p className="text-lg font-black">Department of Migrant Workers</p>
                                        <p>YMCA Building, #91, J. Pacana St., Brgy. 21, Cagayan de Oro City 9000</p>
                                        <p>Website: www.dmw.gov.ph | Email: cdo@dmw.gov.ph | Hotlines: (088)886044, 09569418162</p>
                                    </div>
                                    <img src="/images/bp.png" alt="Bagong Pilipinas" className="h-16 w-16 object-contain" />
                                </div>

                                <div className="text-center py-2 border-b-2 border-gray-700">
                                    <p className="font-black uppercase">Purchase Request</p>
                                </div>

                                <div className="p-4 text-xs space-y-2">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span>Department:</span>
                                                <input
                                                    type="text"
                                                    value={formData.department}
                                                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                                                    className="flex-1 border-b border-black outline-none"
                                                />
                                            </div>
                                            <div className="flex items-center gap-2 mt-2">
                                                <span>Section:</span>
                                                <input
                                                    type="text"
                                                    value={formData.section}
                                                    onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                                                    className="flex-1 border-b border-black outline-none"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2">
                                                <span>PR No.:</span>
                                                <input
                                                    type="text"
                                                    value={formData.prNo}
                                                    onChange={(e) => setFormData({ ...formData, prNo: e.target.value })}
                                                    className="flex-1 border-b border-black outline-none"
                                                />
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span>Date:</span>
                                                <input
                                                    type="date"
                                                    value={formData.date}
                                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                                    className="flex-1 border-b border-black outline-none"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-4">
                                    <table className="w-full border-2 border-gray-700 text-xs">
                                        <thead>
                                            <tr className="text-center font-bold">
                                                <th className="border border-gray-700 p-2">Stock No.</th>
                                                <th className="border border-gray-700 p-2">Unit</th>
                                                <th className="border border-gray-700 p-2">Item Description</th>
                                                <th className="border border-gray-700 p-2">Quantity</th>
                                                <th className="border border-gray-700 p-2">Unit Cost</th>
                                                <th className="border border-gray-700 p-2">Total Cost</th>
                                                <th className="border border-gray-700 p-2 w-16">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {formData.items.map((item, index) => (
                                                <tr key={index}>
                                                    <td className="border border-gray-700 p-2">
                                                        <input
                                                            type="text"
                                                            value={item.stockNo}
                                                            onChange={(e) => handleItemChange(index, 'stockNo', e.target.value)}
                                                            className="w-full outline-none"
                                                            placeholder="Stock #"
                                                        />
                                                    </td>
                                                    <td className="border border-gray-700 p-2">
                                                        <input
                                                            type="text"
                                                            value={item.unit}
                                                            onChange={(e) => handleItemChange(index, 'unit', e.target.value)}
                                                            className="w-full outline-none"
                                                            placeholder="Unit"
                                                        />
                                                    </td>
                                                    <td className="border border-gray-700 p-2">
                                                        <input
                                                            type="text"
                                                            value={item.description}
                                                            onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                                                            className="w-full outline-none"
                                                            placeholder="Description"
                                                        />
                                                    </td>
                                                    <td className="border border-gray-700 p-2">
                                                        <input
                                                            type="number"
                                                            value={item.quantity}
                                                            onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                                                            className="w-full outline-none"
                                                            placeholder="Qty"
                                                        />
                                                    </td>
                                                    <td className="border border-gray-700 p-2">
                                                        <input
                                                            type="number"
                                                            step="0.01"
                                                            value={item.unitCost}
                                                            onChange={(e) => handleItemChange(index, 'unitCost', e.target.value)}
                                                            className="w-full outline-none"
                                                            placeholder="Cost"
                                                        />
                                                    </td>
                                                    <td className="border border-gray-700 p-2 text-right">
                                                        {item.totalCost}
                                                    </td>
                                                    <td className="border border-gray-700 p-2 text-center">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRemoveRow(index)}
                                                            className="text-red-600 hover:text-red-800 font-bold text-lg"
                                                            disabled={formData.items.length === 1}
                                                            title="Remove row"
                                                        >
                                                            ×
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                            <tr>
                                                <td className="border border-gray-700 p-2 text-center font-bold" colSpan={5}>TOTAL</td>
                                                <td className="border border-gray-700 p-2 text-right font-bold">
                                                    {totalSum ? totalSum.toFixed(2) : ''}
                                                </td>
                                                <td className="border border-gray-700 p-2"></td>
                                            </tr>
                                        </tbody>
                                    </table>
                                    <div className="flex justify-end mt-2">
                                        <button
                                            type="button"
                                            onClick={handleAddRow}
                                            className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg flex items-center gap-2 transition-all"
                                        >
                                            <span className="text-xl">+</span>
                                            <span>Add Row</span>
                                        </button>
                                    </div>
                                </div>

                                <div className="p-4 text-xs">
                                    <div className="flex items-start gap-2">
                                        <span>Purpose:</span>
                                        <span style={{ ...underline, flex: 1 }}></span>
                                    </div>
                                    <textarea
                                        value={formData.purpose}
                                        onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                                        rows={3}
                                        className="mt-2 w-full border border-gray-300 rounded-md p-2 text-xs"
                                    />
                                </div>

                                {/* Signature Section */}
                                <div className="p-4 border-t-2 border-gray-700">
                                    <div className="grid grid-cols-3 gap-4 text-xs">
                                        {/* Left Column - Labels */}
                                        <div className="space-y-10 pt-12">
                                            <div className="font-bold">Signature:</div>
                                            <div className="font-bold">Printed Name:</div>
                                            <div className="font-bold">Designation:</div>
                                        </div>

                                        {/* Middle Column - Requested by */}
                                        <div className="border-l-2 border-r-2 border-gray-700 px-4">
                                            <div className="text-center font-bold mb-6">Requested by:</div>
                                            <div className="space-y-8">
                                                <div className="border-b border-black h-6"></div>
                                                <div className="text-center">
                                                    <input
                                                        type="text"
                                                        value={formData.requestedBy.printedName}
                                                        onChange={(e) => setFormData({
                                                            ...formData,
                                                            requestedBy: { ...formData.requestedBy, printedName: e.target.value }
                                                        })}
                                                        className="w-full text-center font-bold uppercase border-none outline-none bg-transparent"
                                                        placeholder="PARDISE A. MIMBANTAS"
                                                    />
                                                </div>
                                                <div className="text-center">
                                                    <input
                                                        type="text"
                                                        value={formData.requestedBy.designation}
                                                        onChange={(e) => setFormData({
                                                            ...formData,
                                                            requestedBy: { ...formData.requestedBy, designation: e.target.value }
                                                        })}
                                                        className="w-full text-center border-none outline-none bg-transparent"
                                                        placeholder="Supply Officer I"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Right Column - Approved by */}
                                        <div className="px-4">
                                            <div className="text-center font-bold mb-6">Approved by:</div>
                                            <div className="space-y-8">
                                                <div className="border-b border-black h-6"></div>
                                                <div className="text-center">
                                                    <input
                                                        type="text"
                                                        value={formData.approvedBy.printedName}
                                                        onChange={(e) => setFormData({
                                                            ...formData,
                                                            approvedBy: { ...formData.approvedBy, printedName: e.target.value }
                                                        })}
                                                        className="w-full text-center font-bold uppercase border-none outline-none bg-transparent"
                                                        placeholder="EMMANUEL G. TOLEDO"
                                                    />
                                                </div>
                                                <div className="text-center">
                                                    <input
                                                        type="text"
                                                        value={formData.approvedBy.designation}
                                                        onChange={(e) => setFormData({
                                                            ...formData,
                                                            approvedBy: { ...formData.approvedBy, designation: e.target.value }
                                                        })}
                                                        className="w-full text-center border-none outline-none bg-transparent"
                                                        placeholder="OIC-Regional Director"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="p-4 flex justify-end gap-4">
                                    <label
                                        htmlFor="import-file"
                                        className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-6 rounded-lg cursor-pointer transition-all"
                                    >
                                        Import CSV/Excel
                                    </label>
                                    <input
                                        id="import-file"
                                        type="file"
                                        accept=".csv,.xlsx,.xls"
                                        onChange={(e) => handleImportFile(e.target.files[0])}
                                        className="hidden"
                                    />
                                    <button
                                        type="button"
                                        className="bg-[#091538] hover:bg-[#0a1a45] text-white font-bold py-2 px-6 rounded-lg transition-all"
                                        onClick={handleSubmit}
                                    >
                                        Submit Request
                                    </button>
                                </div>
                            </section>
                        )}

                        {activeForm !== 'PR' && (
                            <div className="bg-gray-50 border border-dashed border-gray-300 rounded-xl p-10 text-center text-gray-600">
                                <p className="font-bold">{activeForm}</p>
                                <p className="mt-2">Form layout will be available here.</p>
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
}
