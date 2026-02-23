    // Listen for real-time updates via Laravel Echo
    React.useEffect(() => {
        if (!window.Echo || !head?.id) return;
        const channel = window.Echo.private(`head.${head.id}`);
        const handler = (data) => {
            window.location.reload();
        };
        channel.listen('.RequestUpdated', handler);
        return () => {
            channel.stopListening('.RequestUpdated', handler);
        };
    }, [head?.id]);
import React, { useState, useEffect } from 'react';
import { Head, router } from '@inertiajs/react';
import Header from '../../Components/Header';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export default function SuppliesRequests({ head, suppliesRequests = [], unreadNotifications = 0 }) {
    const [activeTab, setActiveTab] = useState('pending');
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [suppliesDetails, setSuppliesDetails] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);
    const [pdfLoading, setPdfLoading] = useState(false);
    const [approvalNotes, setApprovalNotes] = useState('');
    const [rejectReason, setRejectReason] = useState('');
    const [itemsApprovalData, setItemsApprovalData] = useState([]);
    const [successMessage, setSuccessMessage] = useState('');

    const allRequests = suppliesRequests || [];

    const tabs = [
        { key: 'pending', label: 'Pending', count: allRequests.filter(r => r.status === 'submitted').length },
        { key: 'approved', label: 'Approved', count: allRequests.filter(r => r.status === 'approved').length },
        { key: 'rejected', label: 'Rejected', count: allRequests.filter(r => r.status === 'rejected').length },
    ];

    const displayedRequests = allRequests.filter(r => {
        if (activeTab === 'pending') return r.status === 'submitted';
        if (activeTab === 'approved') return r.status === 'approved';
        if (activeTab === 'rejected') return r.status === 'rejected';
        return false;
    });

    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    };

    const openModal = async (request) => {
        setSelectedRequest(request);
        setShowModal(true);
        setApprovalNotes('');
        setRejectReason('');

        try {
            const response = await fetch(`/supplies/details/${request.id}`);
            const data = await response.json();
            setSuppliesDetails(data);
            
            // Only initialize items approval data for pending requests
            if (request.status === 'submitted' && data.items) {
                setItemsApprovalData(data.items.map(item => ({
                    ...item,
                    stockAvailable: item.stockAvailable || '',
                    issueQty: item.issueQty || '',
                    remarks: item.remarks || '',
                })));
            } else {
                // For approved/rejected, don't populate itemsApprovalData
                setItemsApprovalData([]);
            }
        } catch (error) {
            console.error('Failed to fetch request details:', error);
        }
    };

    const closeModal = () => {
        setShowModal(false);
        setSelectedRequest(null);
        setSuppliesDetails(null);
        setApprovalNotes('');
        setRejectReason('');
        setItemsApprovalData([]);
    };

    // Handle ESC key to close modal
    useEffect(() => {
        const handleEscKey = (e) => {
            if (e.key === 'Escape' && showModal) {
                closeModal();
            }
        };

        document.addEventListener('keydown', handleEscKey);
        return () => document.removeEventListener('keydown', handleEscKey);
    }, [showModal]);

    // Auto-dismiss success message after 2.5 seconds
    useEffect(() => {
        if (!successMessage) return;
        const timer = setTimeout(() => setSuccessMessage(''), 2500);
        return () => clearTimeout(timer);
    }, [successMessage]);

    const handleApprove = async () => {
        if (!selectedRequest) {
            alert('Please select a RIS request to approve');
            return;
        }

        if (!selectedRequest.id) {
            alert('Invalid RIS request ID');
            return;
        }

        // Validate that Stock Available, Issue Qty, and Remarks are filled for all items
        if (itemsApprovalData.length > 0) {
            for (let i = 0; i < itemsApprovalData.length; i++) {
                const item = itemsApprovalData[i];
                if (!item.stockAvailable || (item.stockAvailable !== 'Yes' && item.stockAvailable !== 'No')) {
                    alert(`Item ${i + 1} (${item.description}): Stock Available must be either "Yes" or "No"`);
                    return;
                }
                if (!item.issueQty || item.issueQty.toString().trim() === '') {
                    alert(`Item ${i + 1} (${item.description}): Issue Qty is required`);
                    return;
                }
                if (!item.remarks || item.remarks.toString().trim() === '') {
                    alert(`Item ${i + 1} (${item.description}): Remarks is required`);
                    return;
                }
            }
        }

        setActionLoading(true);
        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
            if (!csrfToken) {
                alert('Security token not found. Please refresh the page.');
                setActionLoading(false);
                return;
            }

            const response = await fetch('/supplies/approve', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                },
                body: JSON.stringify({
                    request_id: selectedRequest.id,
                    notes: approvalNotes.trim(),
                    items: itemsApprovalData,
                }),
                credentials: 'include',
            });

            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                alert('Server returned invalid response. Please try again.');
                console.error('Invalid content type:', contentType);
                return;
            }

            const data = await response.json();
            
            if (response.status === 401) {
                alert(data.error || 'Your session has expired. Please log in again.');
                window.location.href = '/login';
                return;
            }

            if (!response.ok) {
                alert(data.error || `HTTP Error ${response.status}: Failed to approve RIS`);
                return;
            }

            if (data.success && data.ris_no) {
                // Show success notification
                setSuccessMessage(`✓ RIS Approved Successfully! RIS No: ${data.ris_no}`);
                closeModal();
                setTimeout(() => window.location.reload(), 1500);
            } else {
                alert(data.error || 'Failed to approve RIS: Unknown error');
            }
        } catch (error) {
            console.error('Error approving RIS:', error);
            alert(`An error occurred while approving RIS: ${error.message || error}`);
        } finally {
            setActionLoading(false);
        }
    };

    const handleReject = async () => {
        if (!selectedRequest) {
            alert('Please select a RIS request to reject');
            return;
        }

        if (!selectedRequest.id) {
            alert('Invalid RIS request ID');
            return;
        }

        if (!rejectReason.trim()) {
            alert('Please provide a reason for rejection');
            return;
        }

        setActionLoading(true);
        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
            if (!csrfToken) {
                alert('Security token not found. Please refresh the page.');
                setActionLoading(false);
                return;
            }

            const response = await fetch('/supplies/reject', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                },
                body: JSON.stringify({
                    request_id: selectedRequest.id,
                    reason: rejectReason.trim(),
                }),
                credentials: 'include',
            });

            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                alert('Server returned invalid response. Please try again.');
                console.error('Invalid content type:', contentType);
                return;
            }

            const data = await response.json();
            
            if (response.status === 401) {
                alert(data.error || 'Your session has expired. Please log in again.');
                window.location.href = '/login';
                return;
            }

            if (!response.ok) {
                alert(data.error || `HTTP Error ${response.status}: Failed to reject RIS`);
                return;
            }

            if (data.success) {
                // Show success notification
                setSuccessMessage('✓ RIS Rejected Successfully!');
                closeModal();
                setTimeout(() => window.location.reload(), 1500);
            } else {
                alert(data.error || 'Failed to reject RIS: Unknown error');
            }
        } catch (error) {
            console.error('Error rejecting RIS:', error);
            alert(`An error occurred while rejecting RIS: ${error.message || error}`);
        } finally {
            setActionLoading(false);
        }
    };

    const handleGenerateSuppliesPdf = async () => {
        const element = document.getElementById('supplies-print-document');
        if (!element) return;

        setPdfLoading(true);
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
            return pdf;
        } catch (error) {
            console.error('Error generating PDF:', error);
            alert('Failed to generate PDF');
            return null;
        } finally {
            setPdfLoading(false);
        }
    };

    const handlePrintSuppliesPdf = async () => {
        const pdf = await handleGenerateSuppliesPdf();
        if (pdf) {
            const pdfBlob = pdf.output('bloburl');
            window.open(pdfBlob, '_blank');
        }
    };

    const handleDownloadSuppliesPdf = async () => {
        const pdf = await handleGenerateSuppliesPdf();
        if (pdf) {
            pdf.save(`RIS_${suppliesDetails?.ris_no || 'Document'}.pdf`);
        }
    };

    return (
        <>
            <Head title="Supplies Requests Management" />

            <div className="bg-[#091538] min-h-screen" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                <Header
                    user={head}
                    role="head"
                    accountLabel="Head Account"
                    unreadNotifications={unreadNotifications}
                />

                {successMessage && (
                    <div className="fixed top-5 left-1/2 transform -translate-x-1/2 bg-green-200 text-black px-8 py-3 rounded-full font-black uppercase text-sm italic shadow-lg z-[1000]">
                        {successMessage}
                    </div>
                )}

                <main className="w-full px-8 py-12">
                    <div className="bg-white rounded-3xl shadow-2xl p-8">
                        <h1 className="text-4xl font-black text-[#091538] mb-8 tracking-tight">
                            SUPPLIES REQUESTS (RIS)
                        </h1>

                        {/* Tabs */}
                        <div className="flex space-x-2 mb-8 border-b border-gray-300">
                            {tabs.map(tab => (
                                <button
                                    key={tab.key}
                                    onClick={() => setActiveTab(tab.key)}
                                    className={`px-6 py-3 font-bold tracking-widest uppercase transition-all relative ${
                                        activeTab === tab.key
                                            ? 'text-[#091538] border-b-4 border-[#091538]'
                                            : 'text-gray-500 hover:text-gray-700'
                                    }`}
                                >
                                    {tab.label}
                                    <span className={`ml-2 px-2 py-1 rounded-full text-xs ${
                                        activeTab === tab.key ? 'bg-[#091538] text-white' : 'bg-gray-200 text-gray-600'
                                    }`}>
                                        {tab.count}
                                    </span>
                                </button>
                            ))}
                        </div>

                        {/* Requests Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse">
                                <thead>
                                    <tr className="bg-gray-100">
                                        <th className="border border-gray-300 px-4 py-3 text-left font-bold text-sm uppercase tracking-wider">RIS No.</th>
                                        <th className="border border-gray-300 px-4 py-3 text-left font-bold text-sm uppercase tracking-wider">Employee</th>
                                        <th className="border border-gray-300 px-4 py-3 text-left font-bold text-sm uppercase tracking-wider">Entity</th>
                                        <th className="border border-gray-300 px-4 py-3 text-left font-bold text-sm uppercase tracking-wider">Date</th>
                                        <th className="border border-gray-300 px-4 py-3 text-left font-bold text-sm uppercase tracking-wider">Status</th>
                                        <th className="border border-gray-300 px-4 py-3 text-center font-bold text-sm uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {displayedRequests.length === 0 ? (
                                        <tr>
                                            <td colSpan="6" className="border border-gray-300 px-4 py-8 text-center text-gray-500">
                                                No {activeTab} supplies requests found
                                            </td>
                                        </tr>
                                    ) : (
                                        displayedRequests.map(request => (
                                            <tr key={request.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="border border-gray-300 px-4 py-3 font-semibold">{request.ris_no}</td>
                                                <td className="border border-gray-300 px-4 py-3">
                                                    {request.first_name} {request.middle_name ? request.middle_name + ' ' : ''}{request.last_name}
                                                </td>
                                                <td className="border border-gray-300 px-4 py-3 text-sm">{request.entity_name}</td>
                                                <td className="border border-gray-300 px-4 py-3 text-sm">{formatDate(request.created_at)}</td>
                                                <td className="border border-gray-300 px-4 py-3">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                                        request.status === 'submitted' ? 'bg-yellow-100 text-yellow-800' :
                                                        request.status === 'approved' ? 'bg-green-100 text-green-800' :
                                                        'bg-red-100 text-red-800'
                                                    }`}>
                                                        {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                                                    </span>
                                                </td>
                                                <td className="border border-gray-300 px-4 py-3 text-center">
                                                    <button
                                                        onClick={() => openModal(request)}
                                                        className="bg-[#091538] text-white px-4 py-2 rounded-lg font-bold hover:bg-[#0a1d4a] transition-all"
                                                    >
                                                        View
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </main>

                {/* Modal */}
                {showModal && selectedRequest && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                            <div className="p-8">
                                <div className="flex justify-between items-center mb-6">
                                    <h2 className="text-2xl font-black text-[#091538] uppercase tracking-tight">RIS Details</h2>
                                    <button
                                        onClick={closeModal}
                                        className="text-gray-500 hover:text-gray-700 text-3xl font-bold"
                                    >
                                        &times;
                                    </button>
                                </div>

                                {suppliesDetails ? (
                                    <div className="space-y-6">
                                        {/* Request Info */}
                                        <div className="grid grid-cols-2 gap-6">
                                            <div>
                                                <label className="text-xs uppercase font-black text-gray-500 tracking-widest">RIS No.</label>
                                                <p className="text-lg font-bold text-gray-900 mt-2">{suppliesDetails.ris_no}</p>
                                            </div>
                                            <div>
                                                <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Status</label>
                                                <p className={`text-lg font-bold mt-2 px-4 py-2 rounded-full inline-block ${
                                                    selectedRequest.status === 'submitted' ? 'bg-yellow-100 text-yellow-800' :
                                                    selectedRequest.status === 'approved' ? 'bg-green-100 text-green-800' :
                                                    'bg-red-100 text-red-800'
                                                }`}>
                                                    {selectedRequest.status.charAt(0).toUpperCase() + selectedRequest.status.slice(1)}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-6">
                                            <div>
                                                <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Entity Name</label>
                                                <p className="text-base text-gray-700 mt-2">{suppliesDetails.entity_name}</p>
                                            </div>
                                            <div>
                                                <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Fund Cluster</label>
                                                <p className="text-base text-gray-700 mt-2">{suppliesDetails.fund_cluster}</p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-6">
                                            <div>
                                                <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Division</label>
                                                <p className="text-base text-gray-700 mt-2">{suppliesDetails.division}</p>
                                            </div>
                                            <div>
                                                <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Office</label>
                                                <p className="text-base text-gray-700 mt-2">{suppliesDetails.office}</p>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Purpose</label>
                                            <p className="text-base text-gray-700 mt-2">{suppliesDetails.purpose}</p>
                                        </div>

                                        {/* Items Table */}
                                        <div>
                                            <label className="text-xs uppercase font-black text-gray-500 tracking-widest mb-3 block">Items</label>
                                            <div className="overflow-x-auto">
                                                <table className="w-full border border-gray-300 text-sm">
                                                    <thead>
                                                        <tr className="bg-gray-100">
                                                            <th className="border border-gray-300 p-3 text-left">Stock No.</th>
                                                            <th className="border border-gray-300 p-3 text-left">Unit</th>
                                                            <th className="border border-gray-300 p-3 text-left">Description</th>
                                                            <th className="border border-gray-300 p-3 text-left">Req. Qty</th>
                                                            <th className="border border-gray-300 p-3 text-left">Stock Available *</th>
                                                            <th className="border border-gray-300 p-3 text-left">Issue Qty *</th>
                                                            <th className="border border-gray-300 p-3 text-left">Remarks *</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {(itemsApprovalData.length > 0 ? itemsApprovalData : suppliesDetails.items || []).map((item, idx) => (
                                                            <tr key={idx}>
                                                                <td className="border border-gray-300 p-3">{item.stockNo}</td>
                                                                <td className="border border-gray-300 p-3">{item.unit}</td>
                                                                <td className="border border-gray-300 p-3">{item.description}</td>
                                                                <td className="border border-gray-300 p-3">{item.requisitionQty}</td>
                                                                <td className="border border-gray-300 p-3">
                                                                    {selectedRequest?.status === 'submitted' ? (
                                                                        <select
                                                                            value={itemsApprovalData[idx]?.stockAvailable || ''}
                                                                            onChange={(e) => {
                                                                                const newItems = [...itemsApprovalData];
                                                                                newItems[idx] = { ...newItems[idx], stockAvailable: e.target.value };
                                                                                setItemsApprovalData(newItems);
                                                                            }}
                                                                            className="w-full border border-gray-300 rounded px-2 py-1"
                                                                        >
                                                                            <option value="">-- Select --</option>
                                                                            <option value="Yes">Yes</option>
                                                                            <option value="No">No</option>
                                                                        </select>
                                                                    ) : (
                                                                        item.stockAvailable || '-'
                                                                    )}
                                                                </td>
                                                                <td className="border border-gray-300 p-3">
                                                                    {selectedRequest?.status === 'submitted' ? (
                                                                        <input
                                                                            type="text"
                                                                            value={itemsApprovalData[idx]?.issueQty || ''}
                                                                            onChange={(e) => {
                                                                                const newItems = [...itemsApprovalData];
                                                                                newItems[idx] = { ...newItems[idx], issueQty: e.target.value };
                                                                                setItemsApprovalData(newItems);
                                                                            }}
                                                                            className="w-full border border-gray-300 rounded px-2 py-1"
                                                                            placeholder="Enter issue qty"
                                                                        />
                                                                    ) : (
                                                                        item.issueQty || '-'
                                                                    )}
                                                                </td>
                                                                <td className="border border-gray-300 p-3">
                                                                    {selectedRequest?.status === 'submitted' ? (
                                                                        <input
                                                                            type="text"
                                                                            value={itemsApprovalData[idx]?.remarks || ''}
                                                                            onChange={(e) => {
                                                                                const newItems = [...itemsApprovalData];
                                                                                newItems[idx] = { ...newItems[idx], remarks: e.target.value };
                                                                                setItemsApprovalData(newItems);
                                                                            }}
                                                                            className="w-full border border-gray-300 rounded px-2 py-1"
                                                                            placeholder="Enter remarks"
                                                                        />
                                                                    ) : (
                                                                        item.remarks || '-'
                                                                    )}
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>

                                        {/* Approval/Rejection Actions for Pending */}
                                        {selectedRequest.status === 'submitted' && (
                                            <div className="space-y-4 border-t border-gray-200 pt-4">
                                                <div>
                                                    <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Approval Notes</label>
                                                    <textarea
                                                        value={approvalNotes}
                                                        onChange={(e) => setApprovalNotes(e.target.value)}
                                                        className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                                                        rows={2}
                                                    />
                                                </div>
                                                <div>
                                                    <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Rejection Reason</label>
                                                    <textarea
                                                        value={rejectReason}
                                                        onChange={(e) => setRejectReason(e.target.value)}
                                                        className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                                                        rows={2}
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        {/* Hidden PDF Document */}
                                        <div
                                            id="supplies-print-document"
                                            style={{
                                                position: 'absolute',
                                                left: '-9999px',
                                                top: '0',
                                                width: '794px',
                                                minHeight: '1123px',
                                                background: '#ffffff',
                                                color: '#000000',
                                                padding: '40px',
                                                fontSize: '12px',
                                                lineHeight: '1.4',
                                                fontFamily: 'Arial, sans-serif',
                                                boxSizing: 'border-box',
                                            }}
                                        >
                                            <div style={{ border: '2px solid #000', padding: '20px' }}>
                                                <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                                                    <h2 style={{ fontSize: '18px', fontWeight: 'bold', margin: '0' }}>REQUISITION AND ISSUE SLIP</h2>
                                                </div>

                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '15px' }}>
                                                    <div><strong>Entity Name:</strong> {suppliesDetails?.entity_name || ''}</div>
                                                    <div><strong>RIS No.:</strong> {suppliesDetails?.ris_no || ''}</div>
                                                    <div><strong>Division:</strong> {suppliesDetails?.division || ''}</div>
                                                    <div><strong>Fund Cluster:</strong> {suppliesDetails?.fund_cluster || ''}</div>
                                                    <div><strong>Office:</strong> {suppliesDetails?.office || ''}</div>
                                                    <div><strong>Responsibility Center Code:</strong> {suppliesDetails?.responsibility_center_code || ''}</div>
                                                </div>

                                                <div style={{ marginBottom: '15px' }}>
                                                    <strong>Purpose:</strong> {suppliesDetails?.purpose || ''}
                                                </div>

                                                <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '20px' }}>
                                                    <thead>
                                                        <tr style={{ backgroundColor: '#f0f0f0' }}>
                                                            <th style={{ border: '1px solid #000', padding: '8px', textAlign: 'left' }}>Stock No.</th>
                                                            <th style={{ border: '1px solid #000', padding: '8px', textAlign: 'left' }}>Unit</th>
                                                            <th style={{ border: '1px solid #000', padding: '8px', textAlign: 'left' }}>Description</th>
                                                            <th style={{ border: '1px solid #000', padding: '8px', textAlign: 'left' }}>Requisition Qty</th>
                                                            <th style={{ border: '1px solid #000', padding: '8px', textAlign: 'left' }}>Stock Available</th>
                                                            <th style={{ border: '1px solid #000', padding: '8px', textAlign: 'left' }}>Issue Qty</th>
                                                            <th style={{ border: '1px solid #000', padding: '8px', textAlign: 'left' }}>Remarks</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {(suppliesDetails?.items || []).map((item, idx) => (
                                                            <tr key={idx}>
                                                                <td style={{ border: '1px solid #000', padding: '8px' }}>{item.stockNo}</td>
                                                                <td style={{ border: '1px solid #000', padding: '8px' }}>{item.unit}</td>
                                                                <td style={{ border: '1px solid #000', padding: '8px' }}>{item.description}</td>
                                                                <td style={{ border: '1px solid #000', padding: '8px' }}>{item.requisitionQty}</td>
                                                                <td style={{ border: '1px solid #000', padding: '8px' }}>{item.stockAvailable || ''}</td>
                                                                <td style={{ border: '1px solid #000', padding: '8px' }}>{item.issueQty || ''}</td>
                                                                <td style={{ border: '1px solid #000', padding: '8px' }}>{item.remarks || ''}</td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>

                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                                    <div>
                                                        <div style={{ marginBottom: '40px' }}>
                                                            <strong>Requested by:</strong>
                                                            <div style={{ marginTop: '30px', textAlign: 'center' }}>
                                                                <div style={{ fontWeight: 'bold' }}>{suppliesDetails?.requested_by?.printedName || ''}</div>
                                                                <div style={{ borderTop: '1px solid #000', marginTop: '5px', paddingTop: '5px' }}>
                                                                    {suppliesDetails?.requested_by?.designation || ''}
                                                                </div>
                                                                <div>Date: {suppliesDetails?.requested_by?.date || ''}</div>
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <strong>Approved by:</strong>
                                                            <div style={{ marginTop: '30px', textAlign: 'center' }}>
                                                                <div style={{ fontWeight: 'bold' }}>{suppliesDetails?.approved_by?.printedName || ''}</div>
                                                                <div style={{ borderTop: '1px solid #000', marginTop: '5px', paddingTop: '5px' }}>
                                                                    {suppliesDetails?.approved_by?.designation || ''}
                                                                </div>
                                                                <div>Date: {suppliesDetails?.approved_by?.date || ''}</div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <div style={{ marginBottom: '40px' }}>
                                                            <strong>Issued by:</strong>
                                                            <div style={{ marginTop: '30px', textAlign: 'center' }}>
                                                                <div style={{ fontWeight: 'bold' }}>{suppliesDetails?.issued_by?.printedName || ''}</div>
                                                                <div style={{ borderTop: '1px solid #000', marginTop: '5px', paddingTop: '5px' }}>
                                                                    {suppliesDetails?.issued_by?.designation || ''}
                                                                </div>
                                                                <div>Date: {suppliesDetails?.issued_by?.date || ''}</div>
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <strong>Received by:</strong>
                                                            <div style={{ marginTop: '30px', textAlign: 'center' }}>
                                                                <div style={{ fontWeight: 'bold' }}>{suppliesDetails?.received_by?.printedName || ''}</div>
                                                                <div style={{ borderTop: '1px solid #000', marginTop: '5px', paddingTop: '5px' }}>
                                                                    {suppliesDetails?.received_by?.designation || ''}
                                                                </div>
                                                                <div>Date: {suppliesDetails?.received_by?.date || ''}</div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Action Buttons */}
                                        {selectedRequest.status === 'submitted' && (
                                            <div className="flex gap-4 pt-6 border-t border-gray-200">
                                                <button
                                                    onClick={closeModal}
                                                    className="flex-1 bg-gray-500 text-white font-black py-3 rounded-lg hover:bg-gray-600 transition-all uppercase tracking-widest"
                                                    disabled={actionLoading}
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    onClick={handleReject}
                                                    className="flex-1 bg-red-600 text-white font-black py-3 rounded-lg hover:bg-red-700 transition-all uppercase tracking-widest disabled:opacity-50"
                                                    disabled={actionLoading}
                                                >
                                                    {actionLoading ? 'Processing...' : 'Reject'}
                                                </button>
                                                <button
                                                    onClick={handleApprove}
                                                    className="flex-1 bg-green-600 text-white font-black py-3 rounded-lg hover:bg-green-700 transition-all uppercase tracking-widest disabled:opacity-50"
                                                    disabled={actionLoading}
                                                >
                                                    {actionLoading ? 'Processing...' : 'Approve'}
                                                </button>
                                            </div>
                                        )}

                                        {selectedRequest.status !== 'submitted' && (
                                            <div className="flex gap-4 pt-6 border-t border-gray-200">
                                                <button
                                                    onClick={closeModal}
                                                    className="flex-1 bg-gray-600 text-white font-black py-3 rounded-lg hover:bg-gray-700 transition-all uppercase tracking-widest disabled:opacity-50"
                                                    disabled={pdfLoading}
                                                >
                                                    Close
                                                </button>
                                                <button
                                                    onClick={handlePrintSuppliesPdf}
                                                    className="flex-1 bg-blue-600 text-white font-black py-3 rounded-lg hover:bg-blue-700 transition-all uppercase tracking-widest disabled:opacity-50"
                                                    disabled={pdfLoading}
                                                >
                                                    {pdfLoading ? 'Generating...' : 'Print PDF'}
                                                </button>
                                                <button
                                                    onClick={handleDownloadSuppliesPdf}
                                                    className="flex-1 bg-green-600 text-white font-black py-3 rounded-lg hover:bg-green-700 transition-all uppercase tracking-widest disabled:opacity-50"
                                                    disabled={pdfLoading}
                                                >
                                                    {pdfLoading ? 'Generating...' : 'Download PDF'}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="text-center py-8">
                                        <p className="text-gray-500">Loading request details...</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
