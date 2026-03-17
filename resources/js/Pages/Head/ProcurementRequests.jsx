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
    const [selectedTypeFilter, setSelectedTypeFilter] = useState('all');
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [rejectReason, setRejectReason] = useState('');
    const [showRejectModal, setShowRejectModal] = useState(false);

    const tabRequests = currentTab === 'pending' ? pendingRequests : currentTab === 'approved' ? approvedRequests : rejectedRequests;

    const getRequestType = (request) => {
        const rawType = (request?.request_type || request?.form_type || '').toString().toUpperCase();
        if (rawType === 'RFQ') return 'RFQ';
        return 'PR';
    };

    const isRequestTypeMatch = (request) => {
        if (selectedTypeFilter === 'all') return true;
        return getRequestType(request) === selectedTypeFilter;
    };

    const filteredRequests = tabRequests.filter(isRequestTypeMatch);

    const countByTypeFilter = (requests) => requests.filter(isRequestTypeMatch).length;

    const pendingCount = countByTypeFilter(pendingRequests);
    const approvedCount = countByTypeFilter(approvedRequests);
    const rejectedCount = countByTypeFilter(rejectedRequests);

    const openModal = (request) => {
        setSelectedRequest(request);
        setModalOpen(true);
    };

    const closeModal = () => {
        setModalOpen(false);
        setSelectedRequest(null);
    };

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const requestedTab = (params.get('tab') || '').toLowerCase();
        const requestedId = params.get('request_id');

        if (requestedTab === 'pending' || requestedTab === 'approved' || requestedTab === 'rejected') {
            setCurrentTab(requestedTab);
        }

        if (!requestedId) return;

        const sourceMap = {
            pending: pendingRequests,
            approved: approvedRequests,
            rejected: rejectedRequests,
        };

        const pool = sourceMap[requestedTab] || [...pendingRequests, ...approvedRequests, ...rejectedRequests];
        const matched = pool.find((row) => String(row?.id) === String(requestedId));
        if (matched) {
            openModal(matched);
        }
    }, [pendingRequests, approvedRequests, rejectedRequests]);

    const parseJson = (value, fallback) => {
        if (!value) return fallback;
        try {
            return typeof value === 'string' ? JSON.parse(value) : value;
        } catch {
            return fallback;
        }
    };

    const getPrFormData = (request) => {
        const formData = parseJson(request.form_data, {});
        const fallbackItems = parseJson(request.items, []);
        const fallbackRequestedBy = parseJson(request.requested_by, {});
        const fallbackApprovedBy = parseJson(request.approved_by, {});

        return {
            department: formData.department || request.department || '',
            section: formData.section || '',
            request_date: formData.request_date || '',
            purpose: formData.purpose || request.purpose || '',
            items: Array.isArray(formData.items) && formData.items.length > 0 ? formData.items : fallbackItems,
            requested_by: formData.requested_by || fallbackRequestedBy,
            approved_by: formData.approved_by || fallbackApprovedBy,
        };
    };

    const getRfqFormData = (request) => {
        const formData = parseJson(request.form_data, {});
        return {
            businessName: formData.businessName || '',
            date: formData.date || '',
            address: formData.address || '',
            items: formData.items || [],
            paymentTerms: formData.paymentTerms || '',
        };
    };

    const getFormData = (request) => {
        if (getRequestType(request) === 'RFQ') {
            return getRfqFormData(request);
        }
        return getPrFormData(request);
    };

    const getDisplayDate = (request, formData) => {
        if (getRequestType(request) === 'RFQ') {
            return formData.date || '';
        }
        return formData.request_date || '';
    };

    const getDisplayDetail = (request, formData) => {
        if (getRequestType(request) === 'RFQ') {
            return formData.businessName || 'N/A';
        }

        const department = formData.department || '';
        const section = formData.section || '';
        if (department && section) return `${department} / ${section}`;
        return department || section || 'N/A';
    };

    const getDisplayNumber = (request) => {
        if (getRequestType(request) === 'RFQ') {
            return request.rfq_number || request.pr_number || 'Pending';
        }

        return request.pr_number || (request.status === 'approved' ? 'Pending' : 'N/A');
    };

    const getRequesterName = (request, formData) => {
        const explicitName = String(request?.requested_by_name || '').trim();
        if (explicitName) return explicitName;

        const fullName = [request?.first_name || '', request?.middle_name || '', request?.last_name || '', request?.suffix || '']
            .filter(Boolean)
            .join(' ');

        if (getRequestType(request) === 'RFQ') {
            return fullName || 'N/A';
        }

        const directRequestedBy = parseJson(request?.requested_by, {});
        const requestedBy = formData?.requested_by && Object.keys(formData.requested_by).length > 0
            ? formData.requested_by
            : directRequestedBy;

        const printedName = String(requestedBy?.printedName || '').trim();
        if (printedName) return printedName;

        return fullName || 'N/A';
    };

    const handleApprove = async (request) => {
        const requestType = getRequestType(request);
        const approveEndpoint = requestType === 'RFQ' ? '/rfq/approve' : '/procurement/approve';

        setActionLoading(true);
        try {
            const response = await fetch(approveEndpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'),
                },
                body: JSON.stringify({ request_id: request.id }),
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

        const requestType = getRequestType(selectedRequest);
        const rejectEndpoint = requestType === 'RFQ' ? '/rfq/reject' : '/procurement/reject';

        setActionLoading(true);
        try {
            const response = await fetch(rejectEndpoint, {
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
                alert(`${requestType} rejected successfully!`);
                closeRejectModal();
                window.location.reload();
            } else {
                alert(data.error || `Failed to reject ${requestType}`);
            }
        } catch (error) {
            console.error(`Error rejecting ${requestType}:`, error);
            alert(`An error occurred while rejecting ${requestType}`);
        } finally {
            setActionLoading(false);
        }
    };

    const closeRejectModal = () => {
        setShowRejectModal(false);
        setRejectReason('');
    };

    const handleCreateRfq = async (request) => {
        if (!request || getRequestType(request) !== 'PR') {
            return;
        }

        setActionLoading(true);
        try {
            const response = await fetch(`/employee/rfq/status/${request.id}`, {
                headers: {
                    Accept: 'application/json',
                },
            });

            const result = await response.json().catch(() => ({}));
            if (!response.ok || result?.success === false) {
                alert(result?.error || 'Unable to verify RFQ status for this request.');
                return;
            }

            if (result?.has_submitted_rfq) {
                const number = result?.rfq_number ? ` (${result.rfq_number})` : '';
                const status = result?.rfq_status ? ` - ${result.rfq_status}` : '';
                alert(`RFQ already submitted${number}${status}.`);
                return;
            }

            window.location.href = `/employee/rfq/create/${request.id}`;
        } catch (error) {
            console.error('Error preparing RFQ:', error);
            alert('An error occurred while preparing the RFQ form.');
        } finally {
            setActionLoading(false);
        }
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

    // Prevent background page from scrolling while any modal is open.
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

                    <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                        <div className="flex gap-4">
                        <button
                            onClick={() => setCurrentTab('pending')}
                            className={`px-6 py-3 rounded-full font-bold uppercase tracking-wide transition-all ${
                                currentTab === 'pending'
                                    ? 'bg-[#091538] text-white'
                                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                        >
                            Pending ({pendingCount})
                        </button>
                        <button
                            onClick={() => setCurrentTab('approved')}
                            className={`px-6 py-3 rounded-full font-bold uppercase tracking-wide transition-all ${
                                currentTab === 'approved'
                                    ? 'bg-[#091538] text-white'
                                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                        >
                            Approved ({approvedCount})
                        </button>
                        <button
                            onClick={() => setCurrentTab('rejected')}
                            className={`px-6 py-3 rounded-full font-bold uppercase tracking-wide transition-all ${
                                currentTab === 'rejected'
                                    ? 'bg-[#091538] text-white'
                                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                        >
                            Rejected ({rejectedCount})
                        </button>
                        </div>

                        <div className="flex items-center gap-2">
                            <label htmlFor="requestTypeFilter" className="text-sm font-bold text-gray-700 uppercase">Type</label>
                            <select
                                id="requestTypeFilter"
                                value={selectedTypeFilter}
                                onChange={(e) => setSelectedTypeFilter(e.target.value)}
                                className="border border-gray-300 rounded-lg px-3 py-2 text-sm font-semibold focus:outline-none focus:border-[#091538]"
                            >
                                <option value="all">All (PR + RFQ)</option>
                                <option value="PR">PR only</option>
                                <option value="RFQ">RFQ only</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-6 gap-4 mb-4 text-sm font-black italic text-gray-900">
                        <div>EMPLOYEE</div>
                        <div>DATE</div>
                        <div>TYPE</div>
                        <div>DETAILS</div>
                        <div>REQUEST NO.</div>
                        <div>ACTION</div>
                    </div>

                    <div className="max-h-96 overflow-y-auto border-b border-gray-200 mb-4 pr-1">
                        <div className="space-y-4">
                            {filteredRequests.length > 0 ? (
                                filteredRequests.map((row) => {
                                    const formData = getFormData(row);
                                    const requestType = getRequestType(row);
                                    return (
                                        <div key={row.row_uid || `${row.request_source || row.form_type || 'request'}-${row.id}`} className="grid grid-cols-6 gap-4 py-4 border-b border-gray-300 text-sm">
                                            <div className="text-gray-700 font-medium">{getRequesterName(row, formData)}</div>
                                            <div className="text-gray-700">{getDisplayDate(row, formData)}</div>
                                            <div className="text-gray-700 font-semibold">{requestType}</div>
                                            <div className="text-gray-700">{getDisplayDetail(row, formData)}</div>
                                            <div className="text-gray-700 font-semibold">
                                                {getDisplayNumber(row)}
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
                                <div className="text-center text-gray-500 py-8">No requests found for the selected filter</div>
                            )}
                        </div>
                    </div>
                </div>
            </main>

            {modalOpen && selectedRequest && (() => {
                const formData = getFormData(selectedRequest);
                const requestType = getRequestType(selectedRequest);
                const canCreateRfq = requestType === 'PR'
                    && selectedRequest.status === 'approved'
                    && selectedRequest.submitted_by_head === true;
                return (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 p-4" onClick={closeModal}>
                        <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
                            <div className="sticky top-0 z-10 flex justify-between items-center border-b border-gray-200 bg-white px-6 py-4">
                                <h3 className="text-xl font-black text-[#091538]">{requestType === 'RFQ' ? 'RFQ Details' : 'Purchase Request Details'}</h3>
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
                                <div><span className="font-bold">Date:</span> {getDisplayDate(selectedRequest, formData)}</div>
                                <div><span className="font-bold">Type:</span> {requestType}</div>
                                <div><span className="font-bold">Details:</span> {getDisplayDetail(selectedRequest, formData)}</div>
                                <div><span className="font-bold">Request No.:</span> {getDisplayNumber(selectedRequest)}</div>
                                <div><span className="font-bold">Status:</span> {selectedRequest.status}</div>
                            </div>

                            {selectedRequest.status === 'rejected' && selectedRequest.rejection_reason && (
                                <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-md">
                                    <div className="font-bold text-red-700 mb-2">Rejection Reason:</div>
                                    <div className="text-sm text-red-600">{selectedRequest.rejection_reason}</div>
                                </div>
                            )}

                            <div className="mb-6">
                                <div className="font-bold mb-2">{requestType === 'RFQ' ? 'Address / Payment Terms' : 'Purpose'}</div>
                                <div className="border border-gray-300 rounded-md p-3 text-sm bg-gray-50">
                                    {requestType === 'RFQ'
                                        ? `${formData.address || ''}${formData.paymentTerms ? ` | Payment Terms: ${formData.paymentTerms}` : ''}`
                                        : (formData.purpose || '')}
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
                                                    <td className="border border-gray-300 p-2 text-sm text-right">{item.quantity || item.qty || ''}</td>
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
                                        onClick={() => handleApprove(selectedRequest)}
                                        className="px-6 py-2 text-white bg-green-600 hover:bg-green-700 rounded-lg font-bold transition"
                                        disabled={actionLoading}
                                    >
                                        {actionLoading ? 'Approving...' : 'Approve'}
                                    </button>
                                </div>
                            )}

                            {selectedRequest.status !== 'pending' && (
                                <div className="flex justify-end gap-3 mt-6">
                                    {canCreateRfq && (
                                        <button
                                            onClick={() => handleCreateRfq(selectedRequest)}
                                            className="px-6 py-2 text-white bg-blue-600 hover:bg-blue-700 rounded-lg font-bold transition"
                                            disabled={actionLoading}
                                        >
                                            {actionLoading ? 'Preparing...' : 'Create RFQ'}
                                        </button>
                                    )}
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
                            <h3 className="text-xl font-black text-[#091538]">Reject {getRequestType(selectedRequest)} Request</h3>
                            <button onClick={closeRejectModal} className="text-gray-500 hover:text-gray-700 text-2xl font-bold">×</button>
                        </div>

                        <p className="text-sm text-gray-700 mb-4">Please provide a reason for rejecting this {getRequestType(selectedRequest)}:</p>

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
