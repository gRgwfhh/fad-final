import React, { useState, useEffect } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import Header from '../Components/Header';

export default function RequestsPage({ head, pendingRequests = [], approvedRequests = [], unreadNotifications = 0 }) {
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [currentTab, setCurrentTab] = useState('pending');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;
    const [actionLoading, setActionLoading] = useState(false);

    const allRequests = currentTab === 'pending' ? pendingRequests : approvedRequests;

    const openModal = (request) => {
        setSelectedRequest(request);
        setModalOpen(true);
    };

    const closeModal = () => {
        setModalOpen(false);
        setSelectedRequest(null);
    };

    // Pagination helper
    const getPaginatedData = (data, page) => {
        const start = (page - 1) * itemsPerPage;
        return data.slice(start, start + itemsPerPage);
    };

    const getTotalPages = (dataLength) => {
        return Math.ceil(dataLength / itemsPerPage);
    };

    // Handle Escape key to close modal
    useEffect(() => {
        const handleEscapeKey = (e) => {
            if (e.key === 'Escape' && modalOpen) {
                closeModal();
            }
        };

        if (modalOpen) {
            window.addEventListener('keydown', handleEscapeKey);
            return () => window.removeEventListener('keydown', handleEscapeKey);
        }
    }, [modalOpen]);

    const handleApprove = () => {
        if (!selectedRequest) return;
        
        setActionLoading(true);
        router.post('/request/approve', { request_id: selectedRequest.id }, {
            onSuccess: () => {
                setActionLoading(false);
                closeModal();
                // Reload page to reflect changes
                window.location.reload();
            },
            onError: () => {
                setActionLoading(false);
                alert('Error approving request');
            }
        });
    };

    const handleReject = () => {
        if (!selectedRequest) return;
        
        setActionLoading(true);
        router.post('/request/reject', { request_id: selectedRequest.id }, {
            onSuccess: () => {
                setActionLoading(false);
                closeModal();
                // Reload page to reflect changes
                window.location.reload();
            },
            onError: () => {
                setActionLoading(false);
                alert('Error rejecting request');
            }
        });
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    };

    return (
        <>
            <Head title="Requests" />
            
            <div className="min-h-screen" style={{ backgroundColor: '#091538' }}>
                {/* Back Arrow Button */}
                <Link
                    href="/head_dashboard"
                    className="fixed left-6 top-32 z-30 bg-white rounded-full p-4 hover:bg-gray-100 transition-all shadow-lg"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-[#091538]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                </Link>

                {/* Header Component */}
                <Header
                    user={head}
                    role="head"
                    accountLabel="Head Account"
                    unreadNotifications={unreadNotifications}
                />

                {/* Main Content Area */}
                <div className="pt-12 px-6 pb-8">
                    <div className="max-w-7xl mx-auto">
                        {/* White Content Box */}
                        <div className="bg-white rounded-3xl p-8">
                            {/* Table Title */}
                            <h2 className="text-3xl font-black italic text-gray-900 mb-8">REQUESTS TABLE</h2>

                            {/* Tab Buttons */}
                            <div className="flex gap-4 mb-8">
                                <button
                                    onClick={() => { setCurrentTab('pending'); setCurrentPage(1); }}
                                    className={`px-6 py-3 rounded-full font-bold uppercase tracking-wide transition-all ${
                                        currentTab === 'pending'
                                            ? 'bg-[#091538] text-white'
                                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                    }`}
                                >
                                    Pending ({pendingRequests.length})
                                </button>
                                <button
                                    onClick={() => { setCurrentTab('approved'); setCurrentPage(1); }}
                                    className={`px-6 py-3 rounded-full font-bold uppercase tracking-wide transition-all ${
                                        currentTab === 'approved'
                                            ? 'bg-[#091538] text-white'
                                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                    }`}
                                >
                                    Approved ({approvedRequests.length})
                                </button>
                            </div>

                            {/* Table Headers */}
                            <div className="mb-8">
                                <div className="grid grid-cols-5 gap-4 mb-6">
                                    <div className="font-black italic text-gray-900">EMPLOYEE</div>
                                    <div className="font-black italic text-gray-900">TYPE</div>
                                    <div className="font-black italic text-gray-900">DEPARTMENT</div>
                                    <div className="font-black italic text-gray-900">DATE SUBMITTED</div>
                                    <div className="font-black italic text-gray-900">ACTION</div>
                                </div>
                            </div>

                            {/* Table Data with Scrollbar */}
                            <div className="space-y-4 max-h-96 overflow-y-auto border-b border-gray-200 mb-4">
                                {getPaginatedData(allRequests, currentPage).length > 0 ? (
                                    getPaginatedData(allRequests, currentPage).map((row) => (
                                        <div key={row.id} className="grid grid-cols-5 gap-4 py-4 border-b border-gray-300">
                                            <div className="text-gray-700 font-medium">{row.first_name} {row.last_name}</div>
                                            <div className="text-gray-700">{row.form_type}</div>
                                            <div className="text-gray-700">{row.department}</div>
                                            <div className="text-gray-700">{formatDate(row.submitted_at)}</div>
                                            <div>
                                                <button 
                                                    onClick={() => openModal(row)}
                                                    className="text-blue-600 hover:text-blue-800 font-medium underline"
                                                >
                                                    View
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center text-gray-500 py-8">
                                        No requests found
                                    </div>
                                )}
                            </div>

                            {/* Pagination Controls */}
                            {getTotalPages(allRequests.length) > 0 && (
                                <div className="flex justify-between items-center py-4 border-t border-gray-200">
                                    <div className="text-sm text-gray-600 font-semibold">
                                        Showing {getPaginatedData(allRequests, currentPage).length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} to {Math.min(currentPage * itemsPerPage, allRequests.length)} of {allRequests.length} items
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                                            disabled={currentPage === 1}
                                            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-400"
                                        >
                                            Previous
                                        </button>
                                        <div className="flex items-center gap-1">
                                            {Array.from({ length: getTotalPages(allRequests.length) }, (_, i) => i + 1).map((page) => (
                                                <button
                                                    key={page}
                                                    onClick={() => setCurrentPage(page)}
                                                    className={`px-3 py-2 rounded-lg font-bold transition-all ${
                                                        currentPage === page
                                                            ? 'bg-[#091538] text-white'
                                                            : 'bg-gray-300 text-gray-700 hover:bg-gray-400'
                                                    }`}
                                                >
                                                    {page}
                                                </button>
                                            ))}
                                        </div>
                                        <button
                                            onClick={() => setCurrentPage(Math.min(getTotalPages(allRequests.length), currentPage + 1))}
                                            disabled={currentPage === getTotalPages(allRequests.length)}
                                            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-400"
                                        >
                                            Next
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Modal Overlay */}
                {modalOpen && (
                    <div 
                        className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
                        onClick={closeModal}
                    >
                        {/* Modal Content */}
                        <div 
                            className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Modal Header */}
                            <div className="bg-[#091538] text-white p-6 flex justify-between items-center sticky top-0 z-10">
                                <h2 className="text-2xl font-black uppercase tracking-widest">Request Details</h2>
                                <button 
                                    onClick={closeModal}
                                    className="text-white hover:text-gray-300 text-2xl font-bold"
                                >
                                    ✕
                                </button>
                            </div>

                            {/* Modal Body */}
                            {selectedRequest && (
                                <div className="p-8">
                                    <div className="space-y-6">
                                        {/* Request ID and Status */}
                                        <div className="grid grid-cols-2 gap-6">
                                            <div>
                                                <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Request ID</label>
                                                <p className="text-lg font-bold text-gray-900 mt-2">#{selectedRequest.id}</p>
                                            </div>
                                            <div>
                                                <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Status</label>
                                                <p className={`text-lg font-bold mt-2 px-4 py-2 rounded-full inline-block ${
                                                    selectedRequest.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                                    selectedRequest.status === 'approved' ? 'bg-green-100 text-green-800' :
                                                    selectedRequest.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                                    'bg-purple-100 text-purple-800'
                                                }`}>
                                                    {selectedRequest.status.charAt(0).toUpperCase() + selectedRequest.status.slice(1)}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Employee and Type */}
                                        <div className="grid grid-cols-2 gap-6">
                                            <div>
                                                <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Employee Name</label>
                                                <p className="text-lg font-bold text-gray-900 mt-2">{selectedRequest.first_name} {selectedRequest.last_name}</p>
                                            </div>
                                            <div>
                                                <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Request Type</label>
                                                <p className="text-lg font-bold text-gray-900 mt-2">{selectedRequest.form_type}</p>
                                            </div>
                                        </div>

                                        {/* Department and Date */}
                                        <div className="grid grid-cols-2 gap-6">
                                            <div>
                                                <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Department</label>
                                                <p className="text-lg font-bold text-gray-900 mt-2">{selectedRequest.department}</p>
                                            </div>
                                            <div>
                                                <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Date Submitted</label>
                                                <p className="text-lg font-bold text-gray-900 mt-2">{formatDate(selectedRequest.submitted_at)}</p>
                                            </div>
                                        </div>

                                        {/* Description */}
                                        <div>
                                            <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Description</label>
                                            <p className="text-base text-gray-700 mt-2 leading-relaxed">{selectedRequest.description || 'HR Document Request'}</p>
                                        </div>

                                        {/* Form Data if available */}
                                        {selectedRequest.form_data && (
                                            <div className="bg-gray-50 p-4 rounded-lg">
                                                <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Form Data</label>
                                                <pre className="text-xs text-gray-700 mt-2 overflow-auto max-h-40">
                                                    {JSON.stringify(JSON.parse(selectedRequest.form_data), null, 2)}
                                                </pre>
                                            </div>
                                        )}

                                        {/* Action Buttons */}
                                        {selectedRequest.status === 'pending' && (
                                            <div className="flex gap-4 pt-6 border-t border-gray-200">
                                                <button 
                                                    onClick={closeModal}
                                                    className="flex-1 bg-gray-500 text-white font-black py-3 rounded-lg hover:bg-gray-600 transition-all uppercase tracking-widest"
                                                    disabled={actionLoading}
                                                >
                                                    Close
                                                </button>
                                                <button 
                                                    onClick={handleReject}
                                                    className="flex-1 bg-red-600 text-white font-black py-3 rounded-lg hover:bg-red-700 transition-all uppercase tracking-widest disabled:opacity-50"
                                                    disabled={actionLoading}
                                                >
                                                    {actionLoading ? 'Processing...' : 'Decline'}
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
                                        {selectedRequest.status !== 'pending' && (
                                            <div className="flex gap-4 pt-6 border-t border-gray-200">
                                                <button 
                                                    onClick={closeModal}
                                                    className="w-full bg-[#091538] text-white font-black py-3 rounded-lg hover:opacity-90 transition-all uppercase tracking-widest"
                                                >
                                                    Close
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
