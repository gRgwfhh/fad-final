import React, { useState, useRef, useEffect } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import Header from '../../Components/Header';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const createEmptyItem = () => ({
    stockNo: '',
    unit: '',
    description: '',
    requisitionQty: '',
    stockAvailable: 'No',
    issueQty: '',
    remarks: '',
});

// Division and Office dropdown options
const DIVISIONS = ['Administrative Division', 'Services Division', 'Operations Division'];
const OFFICES = ['Main Office', 'Regional Office - X', 'Provincial Office'];

export default function SuppliesPage({ employee, mySuppliesRequests = [], unreadNotifications = 0 }) {
    const formRef = useRef(null);
    const [showPdfPreview, setShowPdfPreview] = useState(false);
    const [pdfPreviewUrl, setPdfPreviewUrl] = useState(null);
    const [showRequestsList, setShowRequestsList] = useState(false);
    const [selectedViewRequest, setSelectedViewRequest] = useState(null);
    const [viewRequestDetails, setViewRequestDetails] = useState(null);
    const [formData, setFormData] = useState({
        entityName: 'DEPARTMENT OF MIGRANT WORKERS - REGION X',
        division: '',
        office: '',
        fundCluster: '',
        responsibilityCenterCode: 'RCC-001',
        risNo: '',
        purpose: '',
        items: [createEmptyItem()],
        requestedBy: {
            signature: '',
            printedName: '',
            designation: '',
            date: new Date().toISOString().split('T')[0],
        },
        approvedBy: {
            signature: '',
            printedName: '',
            designation: '',
            date: new Date().toISOString().split('T')[0],
        },
        issuedBy: {
            signature: '',
            printedName: '',
            designation: '',
            date: new Date().toISOString().split('T')[0],
        },
        receivedBy: {
            signature: '',
            printedName: '',
            designation: '',
            date: new Date().toISOString().split('T')[0],
        },
    });

    useEffect(() => {
        if (!employee) return;
        const fullName = [employee.first_name, employee.middle_name, employee.last_name]
            .filter(Boolean)
            .join(' ');
        setFormData((prev) => ({
            ...prev,
            requestedBy: {
                ...prev.requestedBy,
                printedName: fullName,
            },
        }));
    }, [employee]);

    const handleItemChange = (index, key, value) => {
        const updatedItems = [...formData.items];
        updatedItems[index] = { ...updatedItems[index], [key]: value };
        setFormData({ ...formData, items: updatedItems });
    };

    const handleAddItemRow = () => {
        setFormData({
            ...formData,
            items: [...formData.items, createEmptyItem()],
        });
    };

    const handleRemoveItemRow = (index) => {
        if (formData.items.length > 1) {
            const updatedItems = formData.items.filter((_, i) => i !== index);
            setFormData({ ...formData, items: updatedItems });
        } else {
            alert('You must have at least one item in the table.');
        }
    };

    const handleGeneratePdfPreview = async () => {
        try {
            const canvas = await html2canvas(formRef.current, {
                scale: 2,
                useCORS: true,
                backgroundColor: '#fff',
            });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4',
            });
            const imgWidth = 210;
            const imgHeight = (canvas.height / canvas.width) * 210;
            pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
            const pdfDataUrl = pdf.output('dataurlstring');
            setPdfPreviewUrl(pdfDataUrl);
            setShowPdfPreview(true);
        } catch (error) {
            console.error('Error generating PDF:', error);
        }
    };

    const handleClosePdfPreview = () => {
        setShowPdfPreview(false);
        setPdfPreviewUrl(null);
    };

    const handleDownloadPdf = async () => {
        try {
            const canvas = await html2canvas(formRef.current, {
                scale: 2,
                useCORS: true,
                backgroundColor: '#fff',
            });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4',
            });
            const imgWidth = 210;
            const imgHeight = (canvas.height / canvas.width) * 210;
            pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
            pdf.save(`RIS_${formData.risNo || 'Document'}.pdf`);
            handleClosePdfPreview();
        } catch (error) {
            console.error('Error downloading PDF:', error);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        router.post('/supplies/submit', formData, {
            onSuccess: () => {
                alert('RIS submitted successfully!');
                window.location.href = '/employee_dashboard';
            },
            onError: () => {
                alert('Error submitting RIS. Please try again.');
            },
        });
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    };

    const handleViewRequest = async (request) => {
        setSelectedViewRequest(request);
        try {
            const response = await fetch(`/supplies/details/${request.id}`);
            const data = await response.json();
            setViewRequestDetails(data);
        } catch (error) {
            console.error('Failed to fetch request details:', error);
        }
    };

    const handleCloseViewRequest = () => {
        setSelectedViewRequest(null);
        setViewRequestDetails(null);
    };

    // Handle ESC key to close view request modal
    useEffect(() => {
        const handleEscKey = (e) => {
            if (e.key === 'Escape' && selectedViewRequest) {
                handleCloseViewRequest();
            }
        };

        document.addEventListener('keydown', handleEscKey);
        return () => document.removeEventListener('keydown', handleEscKey);
    }, [selectedViewRequest]);

    const handleViewPdf = async () => {
        if (!viewRequestDetails) return;
        const element = document.getElementById('view-request-print-document');
        if (!element) return;
        try {
            const canvas = await html2canvas(element, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
            const pdf = new jsPDF({ orientation: 'portrait', unit: 'px', format: [794, 1123] });
            const imgData = canvas.toDataURL('image/png');
            pdf.addImage(imgData, 'PNG', 0, 0, 794, 1123);
            const pdfUrl = pdf.output('bloburl');
            window.open(pdfUrl, '_blank');
        } catch (error) {
            console.error('Error generating PDF:', error);
            alert('Failed to generate PDF');
        }
    };

    const handleDownloadPdfForRequest = async () => {
        if (!viewRequestDetails) return;
        const element = document.getElementById('view-request-print-document');
        if (!element) return;
        try {
            const canvas = await html2canvas(element, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
            const pdf = new jsPDF({ orientation: 'portrait', unit: 'px', format: [794, 1123] });
            const imgData = canvas.toDataURL('image/png');
            pdf.addImage(imgData, 'PNG', 0, 0, 794, 1123);
            pdf.save(`RIS_${viewRequestDetails?.ris_no || 'Document'}.pdf`);
        } catch (error) {
            console.error('Error downloading PDF:', error);
            alert('Failed to download PDF');
        }
    };

    return (
        <>
            <Head title="Supplies - Requisition and Issue Slip" />

            <div className="bg-white min-h-screen">
                <div className="bg-[#091538] min-h-screen text-gray-900" style={{ fontFamily: "'Montserrat', sans-serif" }}>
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
                            <div className="flex justify-between items-center mb-8">
                                <h1 className="text-3xl font-bold text-[#091538]">Requisition and Issue Slip (RIS)</h1>
                                {mySuppliesRequests && mySuppliesRequests.length > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => setShowRequestsList(!showRequestsList)}
                                        className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700"
                                    >
                                        {showRequestsList ? 'New Request' : `My Requests (${mySuppliesRequests.length})`}
                                    </button>
                                )}
                            </div>

                            {showRequestsList && mySuppliesRequests.length > 0 ? (
                                <div>
                                    <h2 className="text-2xl font-bold text-[#091538] mb-6">My RIS Requests</h2>
                                    <div className="overflow-x-auto">
                                        <table className="w-full border border-gray-300">
                                            <thead className="bg-gray-100">
                                                <tr>
                                                    <th className="border border-gray-300 px-4 py-2 text-left">Date</th>
                                                    <th className="border border-gray-300 px-4 py-2 text-left">RIS No.</th>
                                                    <th className="border border-gray-300 px-4 py-2 text-left">Purpose</th>
                                                    <th className="border border-gray-300 px-4 py-2 text-left">Status</th>
                                                    <th className="border border-gray-300 px-4 py-2 text-center">Action</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {mySuppliesRequests.map((req) => (
                                                    <tr key={req.id} className="hover:bg-gray-50">
                                                        <td className="border border-gray-300 px-4 py-2">{formatDate(req.created_at)}</td>
                                                        <td className="border border-gray-300 px-4 py-2">{req.ris_no || 'Pending'}</td>
                                                        <td className="border border-gray-300 px-4 py-2">{req.purpose || 'N/A'}</td>
                                                        <td className="border border-gray-300 px-4 py-2">
                                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                                                req.status === 'approved' ? 'bg-green-100 text-green-700' :
                                                                req.status === 'rejected' ? 'bg-red-100 text-red-700' :
                                                                'bg-yellow-100 text-yellow-700'
                                                            }`}>
                                                                {req.status === 'submitted' ? 'Pending' : req.status.charAt(0).toUpperCase() + req.status.slice(1)}
                                                            </span>
                                                        </td>
                                                        <td className="border border-gray-300 px-4 py-2 text-center">
                                                            <button
                                                                type="button"
                                                                onClick={() => handleViewRequest(req)}
                                                                className="bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700 text-sm"
                                                            >
                                                                View
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            ) : (
                            <form onSubmit={handleSubmit}>
                                {/* System Form Interface */}
                                <div className="space-y-6">
                                    <div className="grid md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="text-sm font-semibold text-black">Entity Name</label>
                                            <input
                                                type="text"
                                                value={formData.entityName}
                                                readOnly
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100 cursor-not-allowed focus:outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-sm font-semibold text-black">Division <span className="text-red-500">*</span></label>
                                            <select
                                                value={formData.division}
                                                onChange={(e) => setFormData({ ...formData, division: e.target.value })}
                                                required
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                            >
                                                <option value="">-- Select Division --</option>
                                                {DIVISIONS.map((div) => (
                                                    <option key={div} value={div}>{div}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="text-sm font-semibold text-black">Office <span className="text-red-500">*</span></label>
                                            <select
                                                value={formData.office}
                                                onChange={(e) => setFormData({ ...formData, office: e.target.value })}
                                                required
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                            >
                                                <option value="">-- Select Office --</option>
                                                {OFFICES.map((off) => (
                                                    <option key={off} value={off}>{off}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="text-sm font-semibold text-black">Responsibility Center Code</label>
                                            <input
                                                type="text"
                                                value={formData.responsibilityCenterCode}
                                                readOnly
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100 cursor-not-allowed focus:outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-sm font-semibold text-black">RIS No. (auto-generated on approval)</label>
                                            <input
                                                type="text"
                                                value={formData.risNo}
                                                disabled
                                                placeholder="Will be generated upon approval"
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100 cursor-not-allowed focus:outline-none"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="text-sm font-semibold text-black">Purpose <span className="text-red-500">*</span></label>
                                        <textarea
                                            value={formData.purpose}
                                            onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                                            required
                                            placeholder="Enter the purpose of this requisition"
                                            className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm min-h-[80px] focus:outline-none focus:border-[#091538]"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-sm font-semibold text-black mb-2 block">Items / Supplies Requested <span className="text-red-500">*</span></label>
                                        <div className="overflow-x-auto border border-gray-300 rounded-lg">
                                            <table className="w-full text-sm">
                                                <thead className="bg-gray-50">
                                                    <tr>
                                                        <th className="border-b border-gray-300 px-3 py-2 text-left font-semibold text-black">Stock No.</th>
                                                        <th className="border-b border-gray-300 px-3 py-2 text-left font-semibold text-black">Unit</th>
                                                        <th className="border-b border-gray-300 px-3 py-2 text-left font-semibold text-black">Description</th>
                                                        <th className="border-b border-gray-300 px-3 py-2 text-left font-semibold text-black">Req Qty</th>
                                                        <th className="border-b border-gray-300 px-3 py-2 text-left font-semibold text-black">Stock Available</th>
                                                        <th className="border-b border-gray-300 px-3 py-2 text-left font-semibold text-black">Issue Qty</th>
                                                        <th className="border-b border-gray-300 px-3 py-2 text-left font-semibold text-black">Remarks</th>
                                                        <th className="border-b border-gray-300 px-3 py-2 text-center font-semibold text-black">Action</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {formData.items.map((item, idx) => (
                                                        <tr key={idx} className="hover:bg-gray-50">
                                                            <td className="border-b border-gray-200 px-3 py-2">
                                                                <input
                                                                    type="text"
                                                                    value={item.stockNo}
                                                                    onChange={(e) => handleItemChange(idx, 'stockNo', e.target.value)}
                                                                    placeholder="Stock No."
                                                                    className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:border-[#091538]"
                                                                />
                                                            </td>
                                                            <td className="border-b border-gray-200 px-3 py-2">
                                                                <input
                                                                    type="text"
                                                                    value={item.unit}
                                                                    onChange={(e) => handleItemChange(idx, 'unit', e.target.value)}
                                                                    placeholder="Unit"
                                                                    className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:border-[#091538]"
                                                                />
                                                            </td>
                                                            <td className="border-b border-gray-200 px-3 py-2">
                                                                <input
                                                                    type="text"
                                                                    value={item.description}
                                                                    onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                                                                    placeholder="Description"
                                                                    className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:border-[#091538]"
                                                                />
                                                            </td>
                                                            <td className="border-b border-gray-200 px-3 py-2">
                                                                <input
                                                                    type="number"
                                                                    value={item.requisitionQty}
                                                                    onChange={(e) => handleItemChange(idx, 'requisitionQty', e.target.value)}
                                                                    placeholder="Qty"
                                                                    className="w-full border border-gray-300 rounded px-2 py-1 text-sm text-right focus:outline-none focus:border-[#091538]"
                                                                />
                                                            </td>
                                                            <td className="border-b border-gray-200 px-3 py-2">
                                                                <select
                                                                    value={item.stockAvailable}
                                                                    onChange={(e) => handleItemChange(idx, 'stockAvailable', e.target.value)}
                                                                    className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:border-[#091538]"
                                                                >
                                                                    <option value="Yes">Yes</option>
                                                                    <option value="No">No</option>
                                                                </select>
                                                            </td>
                                                            <td className="border-b border-gray-200 px-3 py-2">
                                                                <input
                                                                    type="number"
                                                                    value={item.issueQty}
                                                                    onChange={(e) => handleItemChange(idx, 'issueQty', e.target.value)}
                                                                    placeholder="Qty"
                                                                    className="w-full border border-gray-300 rounded px-2 py-1 text-sm text-right focus:outline-none focus:border-[#091538]"
                                                                />
                                                            </td>
                                                            <td className="border-b border-gray-200 px-3 py-2">
                                                                <input
                                                                    type="text"
                                                                    value={item.remarks}
                                                                    onChange={(e) => handleItemChange(idx, 'remarks', e.target.value)}
                                                                    placeholder="Remarks"
                                                                    className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:border-[#091538]"
                                                                />
                                                            </td>
                                                            <td className="border-b border-gray-200 px-3 py-2 text-center">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleRemoveItemRow(idx)}
                                                                    className="text-red-600 hover:text-red-800 font-bold text-lg"
                                                                    title="Remove row"
                                                                >
                                                                    ✕
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                        <div className="mt-3">
                                            <button
                                                type="button"
                                                onClick={handleAddItemRow}
                                                className="px-4 py-2 text-sm text-white rounded-lg hover:opacity-90 transition-all"
                                                style={{ backgroundColor: '#091538' }}
                                            >
                                                + Add Item Row
                                            </button>
                                        </div>
                                    </div>

                                    <div className="grid md:grid-cols-3 gap-6">
                                        <div>
                                            <label className="text-sm font-semibold text-black">Requested by</label>
                                            <input
                                                type="text"
                                                value={formData.requestedBy.printedName}
                                                readOnly
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100 cursor-not-allowed focus:outline-none"
                                                placeholder="Name"
                                            />
                                            <input
                                                type="text"
                                                value={formData.requestedBy.designation}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    requestedBy: { ...formData.requestedBy, designation: e.target.value }
                                                })}
                                                required
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                                placeholder="Designation *"
                                            />
                                            <input
                                                type="date"
                                                value={formData.requestedBy.date}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    requestedBy: { ...formData.requestedBy, date: e.target.value }
                                                })}
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-sm font-semibold text-black">Approved by (filled upon approval)</label>
                                            <input
                                                type="text"
                                                value={formData.approvedBy.printedName}
                                                readOnly
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100 cursor-not-allowed focus:outline-none"
                                                placeholder="Name"
                                            />
                                            <input
                                                type="text"
                                                value={formData.approvedBy.designation}
                                                readOnly
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100 cursor-not-allowed focus:outline-none"
                                                placeholder="Designation"
                                            />
                                            <input
                                                type="date"
                                                value={formData.approvedBy.date}
                                                readOnly
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100 cursor-not-allowed focus:outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-sm font-semibold text-black">Issued by (filled upon approval)</label>
                                            <input
                                                type="text"
                                                value={formData.issuedBy.printedName}
                                                readOnly
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100 cursor-not-allowed focus:outline-none"
                                                placeholder="Name"
                                            />
                                            <input
                                                type="text"
                                                value={formData.issuedBy.designation}
                                                readOnly
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100 cursor-not-allowed focus:outline-none"
                                                placeholder="Designation"
                                            />
                                            <input
                                                type="date"
                                                value={formData.issuedBy.date}
                                                readOnly
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100 cursor-not-allowed focus:outline-none"
                                            />
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex justify-end gap-4 pt-6 border-t border-gray-200">
                                        <button
                                            type="button"
                                            onClick={() => window.history.back()}
                                            className="bg-gray-300 text-gray-700 px-6 py-3 rounded-lg font-bold hover:bg-gray-400 transition-all"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            className="text-white px-6 py-3 rounded-lg font-bold hover:opacity-90 transition-all"
                                            style={{ backgroundColor: '#091538' }}
                                        >
                                            Submit RIS Request
                                        </button>
                                    </div>
                                </div>
                            </form>
                            )}
                        </div>
                    </main>

                    {/* Hidden Print Document (for PDF generation when viewing approved requests) */}
                    <div ref={formRef} style={{ position: 'absolute', left: '-9999px', top: 0 }}>
                        <section className="border border-black p-6 bg-white space-y-6 text-black" style={{ width: '210mm', minHeight: '297mm' }}>
                            <div className="text-center">
                                <h2 className="text-xl font-bold">Requisition and Issue Slip</h2>
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="text-sm font-semibold">Entity Name</label>
                                    <div className="mt-2 border-b border-black px-3 py-2 text-sm">{formData.entityName}</div>
                                </div>
                                <div>
                                    <label className="text-sm font-semibold">Division</label>
                                    <div className="mt-2 border-b border-black px-3 py-2 text-sm">{formData.division}</div>
                                </div>
                                <div>
                                    <label className="text-sm font-semibold">Office</label>
                                    <div className="mt-2 border-b border-black px-3 py-2 text-sm">{formData.office}</div>
                                </div>
                                <div>
                                    <label className="text-sm font-semibold">Responsibility Center Code</label>
                                    <div className="mt-2 border-b border-black px-3 py-2 text-sm">{formData.responsibilityCenterCode}</div>
                                </div>
                                <div>
                                    <label className="text-sm font-semibold">RIS No.</label>
                                    <div className="mt-2 border-b border-black px-3 py-2 text-sm">{formData.risNo || 'Pending'}</div>
                                </div>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-sm border border-black">
                                    <thead>
                                        <tr className="bg-gray-100">
                                            <th className="border border-black p-2">Stock No.</th>
                                            <th className="border border-black p-2">Unit</th>
                                            <th className="border border-black p-2">Description</th>
                                            <th className="border border-black p-2">Req Qty</th>
                                            <th className="border border-black p-2" colSpan={2}>Stock Available</th>
                                            <th className="border border-black p-2">Issue Qty</th>
                                            <th className="border border-black p-2">Remarks</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {formData.items.map((item, idx) => (
                                            <tr key={idx}>
                                                <td className="border border-black p-2">{item.stockNo}</td>
                                                <td className="border border-black p-2">{item.unit}</td>
                                                <td className="border border-black p-2">{item.description}</td>
                                                <td className="border border-black p-2 text-right">{item.requisitionQty}</td>
                                                <td className="border border-black p-2 text-center">{item.stockAvailable === 'Yes' ? '✓' : ''}</td>
                                                <td className="border border-black p-2 text-center">{item.stockAvailable === 'No' ? '✓' : ''}</td>
                                                <td className="border border-black p-2 text-right">{item.issueQty}</td>
                                                <td className="border border-black p-2">{item.remarks}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div>
                                <label className="text-sm font-semibold">Purpose</label>
                                <div className="mt-2 border border-black px-3 py-2 text-sm min-h-[80px]">{formData.purpose}</div>
                            </div>

                            <div className="grid grid-cols-4 gap-4 text-center text-xs">
                                <div>
                                    <div className="font-semibold mb-2">Requested by</div>
                                    <div className="border-b border-black py-2">{formData.requestedBy.printedName}</div>
                                    <div className="mt-1">{formData.requestedBy.designation}</div>
                                    <div className="mt-1">{formData.requestedBy.date}</div>
                                </div>
                                <div>
                                    <div className="font-semibold mb-2">Approved by</div>
                                    <div className="border-b border-black py-2">{formData.approvedBy.printedName}</div>
                                    <div className="mt-1">{formData.approvedBy.designation}</div>
                                    <div className="mt-1">{formData.approvedBy.date}</div>
                                </div>
                                <div>
                                    <div className="font-semibold mb-2">Issued by</div>
                                    <div className="border-b border-black py-2">{formData.issuedBy.printedName}</div>
                                    <div className="mt-1">{formData.issuedBy.designation}</div>
                                    <div className="mt-1">{formData.issuedBy.date}</div>
                                </div>
                                <div>
                                    <div className="font-semibold mb-2">Received by</div>
                                    <div className="border-b border-black py-2">{formData.receivedBy.printedName}</div>
                                    <div className="mt-1">{formData.receivedBy.designation}</div>
                                    <div className="mt-1">{formData.receivedBy.date}</div>
                                </div>
                            </div>
                        </section>
                    </div>
                </div>
            </div>

            {/* View Request Modal */}
            {selectedViewRequest && viewRequestDetails && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4" onClick={handleCloseViewRequest}>
                    <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-between items-center p-6 border-b">
                            <h3 className="text-xl font-bold text-[#091538]">RIS Details - {viewRequestDetails.ris_no}</h3>
                            <button onClick={handleCloseViewRequest} className="text-gray-500 hover:text-gray-700 text-3xl font-bold">&times;</button>
                        </div>

                        <div className="flex-1 overflow-auto p-6">
                            <div id="view-request-print-document" className="bg-white p-5">
                                <section className="border border-black p-5 bg-white">
                                    <div className="text-center mb-5">
                                        <h2 className="text-lg font-bold mb-1">REQUISITION AND ISSUE SLIP</h2>
                                        <p className="text-xs">RIS No.: {viewRequestDetails.ris_no}</p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 mb-5 text-xs">
                                        <div><strong>Entity Name:</strong><p>{viewRequestDetails.entity_name}</p></div>
                                        <div><strong>Fund Cluster:</strong><p>{viewRequestDetails.fund_cluster}</p></div>
                                        <div><strong>Division:</strong><p>{viewRequestDetails.division}</p></div>
                                        <div><strong>Responsibility Center Code:</strong><p>{viewRequestDetails.responsibility_center_code}</p></div>
                                        <div><strong>Office:</strong><p>{viewRequestDetails.office}</p></div>
                                    </div>

                                    <table className="w-full border border-black text-xs mb-5">
                                        <thead className="bg-gray-100">
                                            <tr>
                                                <th className="border border-black p-2">Stock No.</th>
                                                <th className="border border-black p-2">Unit</th>
                                                <th className="border border-black p-2">Description</th>
                                                <th className="border border-black p-2">Qty</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {viewRequestDetails.items && viewRequestDetails.items.map((item, idx) => (
                                                <tr key={idx}>
                                                    <td className="border border-black p-2">{item.stockNo}</td>
                                                    <td className="border border-black p-2">{item.unit}</td>
                                                    <td className="border border-black p-2">{item.description}</td>
                                                    <td className="border border-black p-2">{item.requisitionQty}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>

                                    <div className="mb-5 text-xs"><strong>Purpose:</strong><p>{viewRequestDetails.purpose}</p></div>

                                    <div className="grid grid-cols-4 gap-4 text-xs">
                                        <div><strong>Requested By:</strong><p>{viewRequestDetails.requested_by?.printedName || 'Requested By'}</p><p className="text-[10px]">{viewRequestDetails.requested_by?.designation}</p><p className="text-[10px]">{viewRequestDetails.requested_by?.date}</p></div>
                                        <div><strong>Approved By:</strong><p>{viewRequestDetails.approved_by?.printedName || 'Approved By'}</p><p className="text-[10px]">{viewRequestDetails.approved_by?.designation}</p><p className="text-[10px]">{viewRequestDetails.approved_by?.date}</p></div>
                                        <div><strong>Issued By:</strong><p>{viewRequestDetails.issued_by?.printedName || 'Issued By'}</p><p className="text-[10px]">{viewRequestDetails.issued_by?.designation}</p><p className="text-[10px]">{viewRequestDetails.issued_by?.date}</p></div>
                                        <div><strong>Received By:</strong><p>{viewRequestDetails.received_by?.printedName || 'Received By'}</p><p className="text-[10px]">{viewRequestDetails.received_by?.designation}</p><p className="text-[10px]">{viewRequestDetails.received_by?.date}</p></div>
                                    </div>
                                </section>
                            </div>
                        </div>

                        <div className="flex justify-end gap-4 p-6 border-t">
                            <button onClick={handleCloseViewRequest} className="bg-gray-300 text-gray-700 px-6 py-2 rounded-full font-bold hover:bg-gray-400">Close</button>
                            {viewRequestDetails.status === 'approved' && (
                                <>
                                    <button onClick={handleViewPdf} className="bg-blue-600 text-white px-6 py-2 rounded-full font-bold hover:bg-blue-700">🖨️ Print PDF</button>
                                    <button onClick={handleDownloadPdfForRequest} className="bg-green-600 text-white px-6 py-2 rounded-full font-bold hover:bg-green-700">⬇️ Download PDF</button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
