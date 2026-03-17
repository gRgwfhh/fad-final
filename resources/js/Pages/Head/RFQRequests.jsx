import React, { useState, useEffect } from 'react';
import { Head } from '@inertiajs/react';
import Header from '../../Components/Header';

export default function RFQRequests({ head, pendingRequests = [], approvedRequests = [], rejectedRequests = [], unreadNotifications = 0 }) {
        // Listen for real-time updates via Laravel Echo
        useEffect(() => {
            if (!window.Echo || !head?.id) return;
            const channel = window.Echo.private(`head.${head.id}`);
            const handler = (data) => {
                // Optionally, you can update state instead of reload
                window.location.reload();
            };
            channel.listen('.RequestUpdated', handler);
            return () => {
                channel.stopListening('.RequestUpdated', handler);
            };
        }, [head?.id]);
    const [currentTab, setCurrentTab] = useState('pending');
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [rejectReason, setRejectReason] = useState('');
    const [showRejectModal, setShowRejectModal] = useState(false);

    const allRequests = currentTab === 'pending' ? pendingRequests : currentTab === 'approved' ? approvedRequests : rejectedRequests;

    const openModal = (request) => {
        setSelectedRequest(request);
        setModalOpen(true);
    };

    const closeModal = () => {
        setModalOpen(false);
        setSelectedRequest(null);
    };

    // Handle ESC key to close modals
    useEffect(() => {
        const handleEscKey = (e) => {
            if (e.key === 'Escape') {
                if (showRejectModal) {
                    setShowRejectModal(false);
                    setRejectReason('');
                } else if (modalOpen) {
                    closeModal();
                }
            }
        };

        document.addEventListener('keydown', handleEscKey);
        return () => document.removeEventListener('keydown', handleEscKey);
    }, [modalOpen, showRejectModal]);

    // Prevent background page scroll while modals are open.
    useEffect(() => {
        if (!modalOpen && !showRejectModal) {
            return undefined;
        }

        const originalOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = originalOverflow;
        };
    }, [modalOpen, showRejectModal]);

    const parseJson = (value, fallback) => {
        if (!value) return fallback;
        try {
            return typeof value === 'string' ? JSON.parse(value) : value;
        } catch {
            return fallback;
        }
    };

    const getFormData = (request) => {
        const formData = parseJson(request.form_data, {});
        return {
            businessName: formData.businessName || '',
            date: formData.date || '',
            address: formData.address || '',
            items: formData.items || [],
            requested_by: formData.requested_by || {},
            canvassedBy: formData.canvassedBy || {},
            communicatedBy: formData.communicatedBy || {},
            approver: formData.approver || {},
            requirements: formData.requirements || {},
            paymentTerms: formData.paymentTerms || '',
        };
    };

    const getRequesterName = (request, formData) => {
        const explicitName = String(request?.requested_by_name || '').trim();
        if (explicitName) return explicitName;

        const directRequestedBy = parseJson(request?.requested_by, {});
        const requestedBy = formData?.requested_by && Object.keys(formData.requested_by).length > 0
            ? formData.requested_by
            : directRequestedBy;

        const printedName = String(requestedBy?.printedName || '').trim();
        if (printedName) return printedName;

        const fallback = [request?.first_name || '', request?.middle_name || '', request?.last_name || '', request?.suffix || '']
            .filter(Boolean)
            .join(' ');
        return fallback || 'N/A';
    };

    const handleApprove = async (requestId) => {
        setActionLoading(true);
        try {
            const response = await fetch('/rfq/approve', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'),
                },
                body: JSON.stringify({ request_id: requestId }),
            });

            const result = await response.json();
            if (result.success) {
                window.location.reload();
            } else {
                alert(result.error || 'Error approving request.');
            }
        } catch (error) {
            console.error(error);
            alert('Error approving request.');
        } finally {
            setActionLoading(false);
        }
    };

    const handleReject = async () => {
        if (!selectedRequest || !rejectReason.trim()) {
            alert('Please provide a reason for rejection');
            return;
        }

        setActionLoading(true);
        try {
            const response = await fetch('/rfq/reject', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify({
                    request_id: selectedRequest.id,
                    reason: rejectReason,
                }),
            });

            const data = await response.json();
            if (data.success) {
                alert('RFQ rejected successfully!');
                closeRejectModal();
                window.location.reload();
            } else {
                alert(data.error || 'Failed to reject RFQ');
            }
        } catch (error) {
            console.error('Error rejecting RFQ:', error);
            alert('An error occurred while rejecting RFQ');
        } finally {
            setActionLoading(false);
        }
    };

    const closeRejectModal = () => {
        setShowRejectModal(false);
        setRejectReason('');
    };

    return (
        <div className="min-h-screen bg-[#091538]" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            <Head title="RFQ Requests" />

            <Header
                user={head}
                role="head"
                accountLabel="Head Account"
                unreadNotifications={unreadNotifications}
            />

            <main className="w-full px-8 py-10">
                <div className="bg-white rounded-3xl shadow-2xl p-8">
                    <h2 className="text-3xl font-black italic text-gray-900 mb-8">REQUEST FOR QUOTATION (RFQ)</h2>

                    <div className="flex gap-4 mb-8">
                        <button
                            onClick={() => setCurrentTab('pending')}
                            className={`px-6 py-3 rounded-full font-bold uppercase tracking-wide transition-all ${
                                currentTab === 'pending'
                                    ? 'bg-[#091538] text-white'
                                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                        >
                            Pending ({pendingRequests.length})
                        </button>
                        <button
                            onClick={() => setCurrentTab('approved')}
                            className={`px-6 py-3 rounded-full font-bold uppercase tracking-wide transition-all ${
                                currentTab === 'approved'
                                    ? 'bg-[#091538] text-white'
                                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                        >
                            Approved ({approvedRequests.length})
                        </button>
                        <button
                            onClick={() => setCurrentTab('rejected')}
                            className={`px-6 py-3 rounded-full font-bold uppercase tracking-wide transition-all ${
                                currentTab === 'rejected'
                                    ? 'bg-[#091538] text-white'
                                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                        >
                            Rejected ({rejectedRequests.length})
                        </button>
                    </div>

                    <div className="grid grid-cols-6 gap-4 mb-4 text-sm font-black italic text-gray-900">
                        <div>EMPLOYEE</div>
                        <div>DATE</div>
                        <div>BUSINESS NAME</div>
                        <div>PR NO.</div>
                        <div>RFQ NO.</div>
                        <div>ACTION</div>
                    </div>

                    <div className="space-y-4 max-h-96 overflow-y-auto border-b border-gray-200 mb-4">
                        {allRequests.length > 0 ? (
                            allRequests.map((row) => {
                                const formData = getFormData(row);
                                return (
                                    <div key={row.id} className="grid grid-cols-6 gap-4 py-4 border-b border-gray-300 text-sm">
                                        <div className="text-gray-700 font-medium">{getRequesterName(row, formData)}</div>
                                        <div className="text-gray-700">{formData.date || ''}</div>
                                        <div className="text-gray-700">{formData.businessName}</div>
                                        <div className="text-gray-700 font-semibold">{row.pr_number || 'N/A'}</div>
                                        <div className="text-gray-700 font-semibold">{row.rfq_number || 'Pending'}</div>
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => openModal(row)}
                                                className="bg-[#091538] text-white font-bold px-4 py-1 rounded-lg hover:opacity-90 transition"
                                            >
                                                View
                                            </button>
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="text-center text-gray-500 py-8">No requests found</div>
                        )}
                    </div>
                </div>
            </main>

            {modalOpen && selectedRequest && (() => {
                const formData = getFormData(selectedRequest);
                const totalAmount = formData.items.reduce((sum, item) => sum + (parseFloat(item.totalCost) || 0), 0);
                return (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 p-4" onClick={closeModal}>
                        <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
                            <div className="sticky top-0 z-10 flex justify-between items-center border-b border-gray-200 bg-white px-6 py-4">
                                <h3 className="text-xl font-black text-[#091538]">RFQ Details</h3>
                                <button
                                    onClick={closeModal}
                                    className="h-9 w-9 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-700 text-2xl font-bold leading-none"
                                    aria-label="Close request details"
                                >
                                    ×
                                </button>
                            </div>

                            <div className="max-h-[calc(90vh-74px)] overflow-y-auto p-6">

                            <div className="grid grid-cols-2 gap-4 text-sm mb-6">
                                <div><span className="font-bold">Employee:</span> {getRequesterName(selectedRequest, formData)}</div>
                                <div><span className="font-bold">Date:</span> {formData.date || ''}</div>
                                <div><span className="font-bold">Business Name:</span> {formData.businessName}</div>
                                <div><span className="font-bold">PR No.:</span> {selectedRequest.pr_number}</div>
                                <div><span className="font-bold">RFQ No.:</span> {selectedRequest.rfq_number || 'Pending'}</div>
                                <div><span className="font-bold">Status:</span> {selectedRequest.status}</div>
                            </div>

                            <div className="mb-6">
                                <div className="font-bold mb-2">Address</div>
                                <div className="border border-gray-300 rounded-md p-3 text-sm bg-gray-50">
                                    {formData.address || ''}
                                </div>
                            </div>

                            {selectedRequest.status === 'rejected' && selectedRequest.rejection_reason && (
                                <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-md">
                                    <div className="font-bold text-red-700 mb-2">Rejection Reason:</div>
                                    <div className="text-sm text-red-600">{selectedRequest.rejection_reason}</div>
                                </div>
                            )}

                            <div className="mb-6">
                                <div className="font-bold mb-2">Items</div>
                                <table className="w-full border border-gray-300 text-sm">
                                    <thead>
                                        <tr className="bg-gray-100">
                                            <th className="border border-gray-300 p-2">SEQ NO.</th>
                                            <th className="border border-gray-300 p-2">Stock No.</th>
                                            <th className="border border-gray-300 p-2">QTY</th>
                                            <th className="border border-gray-300 p-2">Unit</th>
                                            <th className="border border-gray-300 p-2">Description</th>
                                            <th className="border border-gray-300 p-2">Unit Cost</th>
                                            <th className="border border-gray-300 p-2">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {formData.items && formData.items.length > 0 ? (
                                            formData.items.map((item, idx) => (
                                                <tr key={idx}>
                                                    <td className="border border-gray-300 p-2 text-center">{item.seqNo || (idx + 1)}</td>
                                                    <td className="border border-gray-300 p-2">{item.stockNo || 'N/A'}</td>
                                                    <td className="border border-gray-300 p-2 text-right">{item.qty || ''}</td>
                                                    <td className="border border-gray-300 p-2">{item.unit || ''}</td>
                                                    <td className="border border-gray-300 p-2">{item.description || ''}</td>
                                                    <td className="border border-gray-300 p-2 text-right">{item.unitCost ? `₱${parseFloat(item.unitCost).toFixed(2)}` : ''}</td>
                                                    <td className="border border-gray-300 p-2 text-right">{item.totalCost ? `₱${parseFloat(item.totalCost).toFixed(2)}` : ''}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="7" className="border border-gray-300 p-2 text-center text-gray-500">No items found</td>
                                            </tr>
                                        )}
                                        {formData.items && formData.items.length > 0 && (
                                            <tr className="bg-gray-200 font-bold">
                                                <td colSpan="6" className="border border-gray-300 p-2 text-right">TOTAL:</td>
                                                <td className="border border-gray-300 p-2 text-right">
                                                    ₱{totalAmount.toFixed(2)}
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {formData.canvassedBy && (
                                <div className="mb-6">
                                    <div className="font-bold mb-2">Canvassed By</div>
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div><span className="font-semibold">Logged In User:</span> {formData.canvassedBy.loggedInUser || 'N/A'}</div>
                                        {(() => {
                                            const additionalNames = Array.isArray(formData.canvassedBy.additionalNames)
                                                ? formData.canvassedBy.additionalNames.filter((name) => String(name || '').trim())
                                                : formData.canvassedBy.additionalName
                                                    ? [formData.canvassedBy.additionalName]
                                                    : [];

                                            if (additionalNames.length === 0) {
                                                return null;
                                            }

                                            return (
                                                <div>
                                                    <span className="font-semibold">Additional Name{additionalNames.length > 1 ? 's' : ''}:</span> {additionalNames.join(', ')}
                                                </div>
                                            );
                                        })()}
                                    </div>
                                </div>
                            )}

                            {formData.communicatedBy && (
                                <div className="mb-6">
                                    <div className="font-bold mb-2">Communicated By</div>
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div><span className="font-semibold">Name:</span> {formData.communicatedBy.name || 'N/A'}</div>
                                        <div><span className="font-semibold">Position:</span> {formData.communicatedBy.position || 'N/A'}</div>
                                        <div><span className="font-semibold">TIN No.:</span> {formData.communicatedBy.tinNo || 'N/A'}</div>
                                        <div><span className="font-semibold">Phone:</span> {formData.communicatedBy.phone || 'N/A'}</div>
                                        <div><span className="font-semibold">Email:</span> {formData.communicatedBy.email || 'N/A'}</div>
                                        <div><span className="font-semibold">Date:</span> {formData.communicatedBy.date || 'N/A'}</div>
                                    </div>
                                </div>
                            )}

                            {formData.requirements && (
                                <div className="mb-6">
                                    <div className="font-bold mb-2">Requirements</div>
                                    <div className="space-y-1 text-sm">
                                        <div>✓ VAT Registration Certificate: {formData.requirements.vat ? 'Yes' : 'No'}</div>
                                        <div>✓ Business Permit: {formData.requirements.businessPermit ? 'Yes' : 'No'}</div>
                                        <div>✓ Tax Clearance: {formData.requirements.taxClearance ? 'Yes' : 'No'}</div>
                                        <div>✓ PhilGEPS Registration: {formData.requirements.philReg ? 'Yes' : 'No'}</div>
                                    </div>
                                </div>
                            )}

                            {formData.paymentTerms && (
                                <div className="mb-6">
                                    <div className="font-bold mb-2">Payment Terms</div>
                                    <div className="border border-gray-300 rounded-md p-3 text-sm bg-gray-50">
                                        {formData.paymentTerms}
                                    </div>
                                </div>
                            )}

                            {selectedRequest.status === 'pending' && (
                                <div className="flex gap-3 justify-end mt-6">
                                    <button
                                        onClick={closeModal}
                                        className="px-6 py-2 text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-lg font-bold transition"
                                        disabled={actionLoading}
                                    >
                                        Close
                                    </button>
                                    <button
                                        onClick={() => {
                                            setShowRejectModal(true);
                                        }}
                                        className="px-6 py-2 text-white bg-red-600 hover:bg-red-700 rounded-lg font-bold transition"
                                        disabled={actionLoading}
                                    >
                                        Reject
                                    </button>
                                    <button
                                        onClick={() => handleApprove(selectedRequest.id)}
                                        className="px-6 py-2 text-white bg-green-600 hover:bg-green-700 rounded-lg font-bold transition"
                                        disabled={actionLoading}
                                    >
                                        {actionLoading ? 'Approving...' : 'Approve'}
                                    </button>
                                </div>
                            )}

                            {selectedRequest.status !== 'pending' && (
                                <div className="flex justify-end mt-6">
                                    <button
                                        onClick={closeModal}
                                        className="px-6 py-2 text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-lg font-bold transition"
                                    >
                                        Close
                                    </button>
                                </div>
                            )}
                            </div>
                        </div>
                    </div>
                );
            })()}

            {showRejectModal && selectedRequest && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-black text-[#091538]">Reject RFQ</h3>
                            <button onClick={closeRejectModal} className="text-gray-500 hover:text-gray-700 text-2xl font-bold">×</button>
                        </div>

                        <p className="text-sm text-gray-700 mb-4">Please provide a reason for rejecting this RFQ:</p>

                        <textarea
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            placeholder="Enter rejection reason..."
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#091538] mb-4 min-h-[100px]"
                        />

                        <div className="flex gap-2 justify-end">
                            <button
                                onClick={closeRejectModal}
                                className="px-4 py-2 text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-lg font-bold transition"
                                disabled={actionLoading}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleReject}
                                className="px-4 py-2 text-white bg-red-600 hover:bg-red-700 rounded-lg font-bold transition"
                                disabled={actionLoading || !rejectReason.trim()}
                            >
                                {actionLoading ? 'Rejecting...' : 'Reject'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
