import React, { useState, useRef, useEffect } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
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
        responsibilityCenterCode: '',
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
                window.location.reload();
            },
            onError: () => {
                alert('Error submitting RIS. Please try again.');
            },
        });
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

    const handleViewPdf = async () => {
        if (!viewRequestDetails) return;

        const element = document.getElementById('view-request-print-document');
        if (!element) return;

        try {
            const canvas = await html2canvas(element, {
                scale: 2,
                useCORS: true,
                backgroundColor: '#ffffff',
            });

            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'px',
                format: [794, 1123],
            });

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
            const canvas = await html2canvas(element, {
                scale: 2,
                useCORS: true,
                backgroundColor: '#ffffff',
            });

            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'px',
                format: [794, 1123],
            });

            const imgData = canvas.toDataURL('image/png');
            pdf.addImage(imgData, 'PNG', 0, 0, 794, 1123);
            pdf.save(`RIS_${viewRequestDetails?.ris_no || 'Document'}.pdf`);
        } catch (error) {
            console.error('Error downloading PDF:', error);
            alert('Failed to download PDF');
        }
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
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

                    <main className="max-w-6xl mx-auto mt-6 px-8 py-10">
                        <div className="bg-white rounded-3xl shadow-2xl p-8">
                            <button onClick={() => window.history.back()} className="flex items-center gap-1 text-sm text-gray-500 hover:text-blue-600 mb-6 transition-colors">
                                <ArrowLeft className="w-4 h-4" />
                                <span>Back to Dashboard</span>
                            </button>
                            <h1 className="text-3xl font-bold text-[#091538] mb-8">Requisition and Issue Slip (RIS)</h1>

                            <form onSubmit={handleSubmit}>
                                {/* RIS Form */}
                                <section ref={formRef} className="border border-black rounded-lg p-6 bg-white space-y-6 text-black">
                                    <div className="text-center">
                                        <h2 className="text-xl font-bold">Requisition and Issue Slip</h2>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="text-sm font-semibold">Entity Name</label>
                                            <input
                                                type="text"
                                                value={formData.entityName}
                                                onChange={(e) => setFormData({ ...formData, entityName: e.target.value })}
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-sm font-semibold">Fund Cluster</label>
                                            <input
                                                type="text"
                                                value={formData.fundCluster}
                                                onChange={(e) => setFormData({ ...formData, fundCluster: e.target.value })}
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-sm font-semibold">Division</label>
                                            <input
                                                type="text"
                                                value={formData.division}
                                                onChange={(e) => setFormData({ ...formData, division: e.target.value })}
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-sm font-semibold">Responsibility Center Code</label>
                                            <input
                                                type="text"
                                                value={formData.responsibilityCenterCode}
                                                onChange={(e) => setFormData({ ...formData, responsibilityCenterCode: e.target.value })}
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-sm font-semibold">Office</label>
                                            <input
                                                type="text"
                                                value={formData.office}
                                                onChange={(e) => setFormData({ ...formData, office: e.target.value })}
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-sm font-semibold">RIS No. (auto-generated on approval)</label>
                                            <input
                                                type="text"
                                                value={formData.risNo}
                                                onChange={(e) => setFormData({ ...formData, risNo: e.target.value })}
                                                disabled
                                                placeholder="Auto-generated on approval"
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100 cursor-not-allowed"
                                            />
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
                                                    <th className="border border-black p-2">Action</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {formData.items.map((item, idx) => (
                                                    <tr key={idx}>
                                                        <td className="border border-black p-2">
                                                            <input
                                                                type="text"
                                                                value={item.stockNo}
                                                                onChange={(e) => handleItemChange(idx, 'stockNo', e.target.value)}
                                                                className="w-full border-0 bg-transparent focus:outline-none"
                                                            />
                                                        </td>
                                                        <td className="border border-black p-2">
                                                            <input
                                                                type="text"
                                                                value={item.unit}
                                                                onChange={(e) => handleItemChange(idx, 'unit', e.target.value)}
                                                                className="w-full border-0 bg-transparent focus:outline-none"
                                                            />
                                                        </td>
                                                        <td className="border border-black p-2">
                                                            <input
                                                                type="text"
                                                                value={item.description}
                                                                onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                                                                className="w-full border-0 bg-transparent focus:outline-none"
                                                            />
                                                        </td>
                                                        <td className="border border-black p-2">
                                                            <input
                                                                type="number"
                                                                value={item.requisitionQty}
                                                                onChange={(e) => handleItemChange(idx, 'requisitionQty', e.target.value)}
                                                                className="w-full border-0 bg-transparent focus:outline-none text-right"
                                                            />
                                                        </td>
                                                        <td className="border border-black p-2">
                                                            <label className="flex items-center gap-2 text-sm">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={item.stockAvailable === 'Yes'}
                                                                    onChange={(e) => handleItemChange(idx, 'stockAvailable', e.target.checked ? 'Yes' : 'No')}
                                                                    className="h-4 w-4"
                                                                />
                                                                <span>Yes</span>
                                                            </label>
                                                        </td>
                                                        <td className="border border-black p-2">
                                                            <label className="flex items-center gap-2 text-sm">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={item.stockAvailable === 'No'}
                                                                    onChange={(e) => handleItemChange(idx, 'stockAvailable', e.target.checked ? 'No' : 'Yes')}
                                                                    className="h-4 w-4"
                                                                />
                                                                <span>No</span>
                                                            </label>
                                                        </td>
                                                        <td className="border border-black p-2">
                                                            <input
                                                                type="number"
                                                                value={item.issueQty}
                                                                onChange={(e) => handleItemChange(idx, 'issueQty', e.target.value)}
                                                                className="w-full border-0 bg-transparent focus:outline-none text-right"
                                                            />
                                                        </td>
                                                        <td className="border border-black p-2">
                                                            <input
                                                                type="text"
                                                                value={item.remarks}
                                                                onChange={(e) => handleItemChange(idx, 'remarks', e.target.value)}
                                                                className="w-full border-0 bg-transparent focus:outline-none"
                                                            />
                                                        </td>
                                                        <td className="border border-black p-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => handleRemoveItemRow(idx)}
                                                                className="px-3 py-1 text-sm text-white bg-red-600 hover:bg-red-700 rounded"
                                                            >
                                                                Remove
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                        <div className="mt-3">
                                            <button
                                                type="button"
                                                onClick={handleAddItemRow}
                                                className="px-3 py-1 text-sm text-white"
                                                style={{ backgroundColor: '#091538' }}
                                            >
                                                + Add Row
                                            </button>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="text-sm font-semibold">Purpose</label>
                                        <textarea
                                            value={formData.purpose}
                                            onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                                            className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm min-h-[80px]"
                                        />
                                    </div>

                                    <div className="grid md:grid-cols-4 gap-4">
                                        <div>
                                            <label className="text-sm font-semibold">Requested by</label>
                                            <input
                                                type="text"
                                                value={formData.requestedBy.printedName}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    requestedBy: { ...formData.requestedBy, printedName: e.target.value }
                                                })}
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                                                placeholder="Printed Name"
                                            />
                                            <input
                                                type="text"
                                                value={formData.requestedBy.designation}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    requestedBy: { ...formData.requestedBy, designation: e.target.value }
                                                })}
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                                                placeholder="Designation"
                                            />
                                            <input
                                                type="date"
                                                value={formData.requestedBy.date}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    requestedBy: { ...formData.requestedBy, date: e.target.value }
                                                })}
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-sm font-semibold">Approved by</label>
                                            <input
                                                type="text"
                                                value={formData.approvedBy.printedName}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    approvedBy: { ...formData.approvedBy, printedName: e.target.value }
                                                })}
                                                readOnly
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100 cursor-not-allowed"
                                                placeholder="Printed Name"
                                            />
                                            <input
                                                type="text"
                                                value={formData.approvedBy.designation}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    approvedBy: { ...formData.approvedBy, designation: e.target.value }
                                                })}
                                                readOnly
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100 cursor-not-allowed"
                                                placeholder="Designation"
                                            />
                                            <input
                                                type="date"
                                                value={formData.approvedBy.date}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    approvedBy: { ...formData.approvedBy, date: e.target.value }
                                                })}
                                                readOnly
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100 cursor-not-allowed"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-sm font-semibold">Issued by</label>
                                            <input
                                                type="text"
                                                value={formData.issuedBy.printedName}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    issuedBy: { ...formData.issuedBy, printedName: e.target.value }
                                                })}
                                                readOnly
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100 cursor-not-allowed"
                                                placeholder="Printed Name"
                                            />
                                            <input
                                                type="text"
                                                value={formData.issuedBy.designation}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    issuedBy: { ...formData.issuedBy, designation: e.target.value }
                                                })}
                                                readOnly
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100 cursor-not-allowed"
                                                placeholder="Designation"
                                            />
                                            <input
                                                type="date"
                                                value={formData.issuedBy.date}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    issuedBy: { ...formData.issuedBy, date: e.target.value }
                                                })}
                                                readOnly
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100 cursor-not-allowed"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-sm font-semibold">Received by</label>
                                            <input
                                                type="text"
                                                value={formData.receivedBy.printedName}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    receivedBy: { ...formData.receivedBy, printedName: e.target.value }
                                                })}
                                                readOnly
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100 cursor-not-allowed"
                                                placeholder="Printed Name"
                                            />
                                            <input
                                                type="text"
                                                value={formData.receivedBy.designation}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    receivedBy: { ...formData.receivedBy, designation: e.target.value }
                                                })}
                                                readOnly
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100 cursor-not-allowed"
                                                placeholder="Designation"
                                            />
                                            <input
                                                type="date"
                                                value={formData.receivedBy.date}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    receivedBy: { ...formData.receivedBy, date: e.target.value }
                                                })}
                                                readOnly
                                                className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100 cursor-not-allowed"
                                            />
                                        </div>
                                    </div>
                                </section>

                            {/* Print Preview Modal */}
                            {showPdfPreview && (
                                <div style={{
                                    position: 'fixed',
                                    inset: 0,
                                    zIndex: 100,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    backgroundColor: 'rgba(0,0,0,0.75)',
                                    padding: '16px'
                                }}>
                                    <div style={{
                                        backgroundColor: '#fff',
                                        borderRadius: '16px',
                                        boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
                                        maxWidth: '64rem',
                                        width: '100%',
                                        maxHeight: '90vh',
                                        display: 'flex',
                                        flexDirection: 'column'
                                    }}>
                                        <div style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            padding: '24px',
                                            borderBottom: '1px solid #e5e7eb'
                                        }}>
                                            <h3 style={{ fontSize: '20px', fontWeight: '900', color: '#091538' }}>PDF Preview</h3>
                                            <button
                                                onClick={handleClosePdfPreview}
                                                style={{
                                                    color: '#9ca3af',
                                                    cursor: 'pointer',
                                                    fontSize: '28px',
                                                    fontWeight: 'bold',
                                                    border: 'none',
                                                    background: 'none'
                                                }}
                                            >
                                                ×
                                            </button>
                                        </div>
                                        <div style={{
                                            flex: 1,
                                            overflow: 'auto',
                                            padding: '24px'
                                        }}>
                                            {pdfPreviewUrl && (
                                                <iframe
                                                    src={pdfPreviewUrl}
                                                    style={{
                                                        width: '100%',
                                                        height: '100%',
                                                        minHeight: '600px',
                                                        border: '1px solid #e5e7eb',
                                                        borderRadius: '4px'
                                                    }}
                                                    title="PDF Preview"
                                                />
                                            )}
                                        </div>
                                        <div style={{
                                            display: 'flex',
                                            justifyContent: 'flex-end',
                                            gap: '16px',
                                            padding: '24px',
                                            borderTop: '1px solid #e5e7eb'
                                        }}>
                                            <button
                                                type="button"
                                                onClick={handleClosePdfPreview}
                                                style={{
                                                    backgroundColor: '#d1d5db',
                                                    color: '#374151',
                                                    padding: '12px 24px',
                                                    borderRadius: '9999px',
                                                    fontWeight: 'bold',
                                                    cursor: 'pointer',
                                                    border: 'none'
                                                }}
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="button"
                                                onClick={handleDownloadPdf}
                                                style={{
                                                    backgroundColor: '#059669',
                                                    color: '#fff',
                                                    padding: '12px 24px',
                                                    borderRadius: '9999px',
                                                    fontWeight: 'bold',
                                                    cursor: 'pointer',
                                                    border: 'none'
                                                }}
                                            >
                                                ✓ Confirm & Download
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Action Buttons */}
                            <div style={{ padding: '16px', display: 'flex', justifyContent: 'flex-end', gap: '16px', marginTop: '16px' }}>
                                <button
                                    type="submit"
                                    style={{
                                        backgroundColor: '#091538',
                                        color: '#fff',
                                        fontWeight: 'bold',
                                        padding: '12px 24px',
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        border: 'none'
                                    }}
                                    onMouseOver={(e) => e.target.style.opacity = '0.9'}
                                    onMouseOut={(e) => e.target.style.opacity = '1'}
                                >
                                    Submit RIS
                                </button>
                            </div>
                            </form>
                        </div>
                    </main>
                </div>
            </div>
        </>
    );
}
