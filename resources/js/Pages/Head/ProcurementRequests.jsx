import React, { useState, useEffect } from 'react';
import { Head } from '@inertiajs/react';
import Header from '../../Components/Header';

export default function ProcurementRequests({ head, pendingRequests = [], approvedRequests = [], rejectedRequests = [], unreadNotifications = 0 }) {
        // Listen for real-time updates via Laravel Echo
        useEffect(() => {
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
            department: formData.department || request.department || '',
            section: formData.section || '',
            request_date: formData.request_date || '',
            purpose: formData.purpose || request.purpose || '',
            items: formData.items || [],
            requested_by: formData.requested_by || {},
            approved_by: formData.approved_by || {},
        };
    };

    const handleApprove = async (requestId) => {
        setActionLoading(true);
        try {
            const response = await fetch('/procurement/approve', {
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
            const response = await fetch('/procurement/reject', {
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
                alert('PR rejected successfully!');
                closeRejectModal();
                window.location.reload();
            } else {
                alert(data.error || 'Failed to reject PR');
            }
        } catch (error) {
            console.error('Error rejecting PR:', error);
            alert('An error occurred while rejecting PR');
        } finally {
            setActionLoading(false);
        }
    };

    const closeRejectModal = () => {
        setShowRejectModal(false);
        setRejectReason('');
    };

    // Handle ESC key to close modals
    useEffect(() => {
        const handleEscKey = (e) => {
            if (e.key === 'Escape') {
                if (showRejectModal) {
                    closeRejectModal();
                } else if (modalOpen) {
                    closeModal();
                }
            }
        };

        document.addEventListener('keydown', handleEscKey);
        return () => document.removeEventListener('keydown', handleEscKey);
    }, [modalOpen, showRejectModal]);

    return (
        <div className="min-h-screen bg-[#091538]" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            <Head title="Procurement Requests" />

            <Header
                user={head}
                role="head"
                accountLabel="Head Account"
                unreadNotifications={unreadNotifications}
            />

            <main className="w-full px-8 py-10">
                <div className="bg-white rounded-3xl shadow-2xl p-8">
                    <h2 className="text-3xl font-black italic text-gray-900 mb-8">PROCUREMENT REQUESTS</h2>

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
                        <div>DEPARTMENT</div>
                        <div>SECTION</div>
                        <div>PR NO.</div>
                        <div>ACTION</div>
                    </div>

                    <div className="space-y-4 max-h-96 overflow-y-auto border-b border-gray-200 mb-4">
                        {allRequests.length > 0 ? (
                            allRequests.map((row) => {
                                const formData = getFormData(row);
                                return (
                                    <div key={row.id} className="grid grid-cols-6 gap-4 py-4 border-b border-gray-300 text-sm">
                                        <div className="text-gray-700 font-medium">{row.first_name} {row.last_name}</div>
                                        <div className="text-gray-700">{formData.request_date || ''}</div>
                                        <div className="text-gray-700">{formData.department}</div>
                                        <div className="text-gray-700">{formData.section}</div>
                                        <div className="text-gray-700 font-semibold">
                                            {row.pr_number || (row.status === 'approved' ? 'Pending' : 'N/A')}
                                        </div>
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
                return (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 p-4">
                        <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-xl font-black text-[#091538]">Purchase Request Details</h3>
                                <button onClick={closeModal} className="text-gray-500 hover:text-gray-700 text-2xl font-bold">×</button>
                            </div>

                            <div className="grid grid-cols-2 gap-4 text-sm mb-6">
                                <div><span className="font-bold">Employee:</span> {selectedRequest.first_name} {selectedRequest.last_name}</div>
                                <div><span className="font-bold">Date:</span> {formData.request_date || ''}</div>
                                <div><span className="font-bold">Department:</span> {formData.department}</div>
                                <div><span className="font-bold">Section:</span> {formData.section}</div>
                                <div><span className="font-bold">PR No.:</span> {selectedRequest.pr_number || 'Pending'}</div>
                                <div><span className="font-bold">Status:</span> {selectedRequest.status}</div>
                            </div>

                            {selectedRequest.status === 'rejected' && selectedRequest.rejection_reason && (
                                <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-md">
                                    <div className="font-bold text-red-700 mb-2">Rejection Reason:</div>
                                    <div className="text-sm text-red-600">{selectedRequest.rejection_reason}</div>
                                </div>
                            )}

                            <div className="mb-6">
                                <div className="font-bold mb-2">Purpose</div>
                                <div className="border border-gray-300 rounded-md p-3 text-sm bg-gray-50">
                                    {formData.purpose || ''}
                                </div>
                            </div>

                            <div>
                                <div className="font-bold mb-2">Items</div>
                                <table className="w-full border border-gray-300 text-sm">
                                    <thead>
                                        <tr className="bg-gray-100">
                                            <th className="border border-gray-300 p-2">Stock No.</th>
                                            <th className="border border-gray-300 p-2">Unit</th>
                                            <th className="border border-gray-300 p-2">Description</th>
                                            <th className="border border-gray-300 p-2">Qty</th>
                                            <th className="border border-gray-300 p-2">Unit Cost</th>
                                            <th className="border border-gray-300 p-2">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {formData.items && formData.items.length > 0 ? (
                                            formData.items.map((item, idx) => (
                                                <tr key={idx}>
                                                    <td className="border border-gray-300 p-2 text-sm">{item.stockNo || 'N/A'}</td>
                                                    <td className="border border-gray-300 p-2 text-sm">{item.unit || 'N/A'}</td>
                                                    <td className="border border-gray-300 p-2 text-sm">{item.description || ''}</td>
                                                    <td className="border border-gray-300 p-2 text-sm text-right">{item.quantity || ''}</td>
                                                    <td className="border border-gray-300 p-2 text-sm text-right">{item.unitCost ? `₱${parseFloat(item.unitCost).toFixed(2)}` : ''}</td>
                                                    <td className="border border-gray-300 p-2 text-sm text-right">{item.totalCost ? `₱${parseFloat(item.totalCost).toFixed(2)}` : ''}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="6" className="border border-gray-300 p-2 text-center text-gray-500">No items found</td>
                                            </tr>
                                        )}
                                        {formData.items && formData.items.length > 0 && (
                                            <tr className="bg-gray-200 font-bold">
                                                <td colSpan="5" className="border border-gray-300 p-2 text-right">TOTAL:</td>
                                                <td className="border border-gray-300 p-2 text-right">
                                                    ₱{formData.items.reduce((sum, item) => sum + (parseFloat(item.totalCost || 0)), 0).toFixed(2)}
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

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
                );
            })()}

            {showRejectModal && selectedRequest && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-black text-[#091538]">Reject Procurement Request</h3>
                            <button onClick={closeRejectModal} className="text-gray-500 hover:text-gray-700 text-2xl font-bold">×</button>
                        </div>

                        <p className="text-sm text-gray-700 mb-4">Please provide a reason for rejecting this PR:</p>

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
