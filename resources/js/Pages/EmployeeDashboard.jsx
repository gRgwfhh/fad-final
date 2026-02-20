// --- BEGIN NEW FILE CONTENT FROM UNTITLED-2 ---

import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { X, Clock, Check } from 'react-feather';
import Header from '../Components/Header';


// Remove dummy employee, unreadNotifications, and requests

function isPcvRequest(req) {
    return req.form_type === 'PCV';
}
function isRisRequest(req) {
    return req.form_type === 'RIS';
}

const EmployeeDashboard = ({ employee, unreadNotifications = 0, approvedRequests = [], rejectedRequests = [], pendingRequests = [] }) => {
    const [showRequestToggle, setShowRequestToggle] = useState(false);
    const [selectedRequestType, setSelectedRequestType] = useState('pending');
    const [showModal, setShowModal] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState(null);

    const handleRequestClick = (req, requestType) => {
        setSelectedRequest({ ...req, requestType });
        setShowModal(true);
    };

    // Map request type to correct array
    const requestMap = {
        approved: approvedRequests,
        rejected: rejectedRequests,
        pending: pendingRequests,
    };

    return (
        <div className="bg-white min-h-screen">
            <div className="bg-[#091538] min-h-screen text-gray-900" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                <Head title="Employee Dashboard" />
                <Header
                    user={employee}
                    role="employee"
                    accountLabel="Employee Account"
                    unreadNotifications={unreadNotifications}
                />
                <main className="w-full mt-20 px-8 pt-0 pb-2">
                    {/* VIEW Button - Hidden when toggle is open */}
                    {!showRequestToggle && (
                        <div className="flex justify-end mb-8 -mt-12">
                            <button
                                onClick={() => setShowRequestToggle(true)}
                                className="flex items-center justify-center gap-2 bg-white text-[#091538] px-10 py-2.5 rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-105 font-bold text-base italic"
                            >
                                <span>VIEW</span>
                            </button>
                        </div>
                    )}
                    <div className="flex gap-6 transition-all duration-500 -mt-12">
                        {/* Left Side - Main Grid */}
                        <div className={`transition-all duration-500 ${showRequestToggle ? 'flex-1' : 'flex-1'}`}> 
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-24 gap-y-16 place-items-center mt-20 px-8 py-12">
                                <Link
                                    href="/employee/human-resources/request"
                                    className="w-full max-w-[420px] h-[120px] bg-white rounded-[20px] shadow-2xl flex items-center justify-center relative transition-all hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-blue-200"
                                >
                                    <span className="font-black text-[#091538] text-2xl uppercase tracking-tight">Human Resources</span>
                                </Link>
                                <Link
                                    href="/employee/supplies/request"
                                    className="w-full max-w-[420px] h-[120px] bg-white rounded-[20px] shadow-2xl flex items-center justify-center relative transition-all hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-blue-200"
                                >
                                    <span className="font-black text-[#091538] text-2xl uppercase tracking-tight">Supplies</span>
                                </Link>
                                <Link
                                    href="/employee/accounting/request"
                                    className="w-full max-w-[420px] h-[120px] bg-white rounded-[20px] shadow-2xl flex items-center justify-center relative transition-all hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-blue-200"
                                >
                                    <span className="font-black text-[#091538] text-2xl uppercase tracking-tight">Accounting</span>
                                </Link>
                                <Link
                                    href="/employee/review-log"
                                    className="w-full max-w-[420px] h-[120px] bg-white rounded-[20px] shadow-2xl flex items-center justify-center relative transition-all hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-blue-200"
                                >
                                    <span className="font-black text-[#091538] text-2xl uppercase tracking-tight">Records</span>
                                </Link>
                                <Link
                                    href="/employee/procurement/request"
                                    className="w-full max-w-[420px] h-[120px] bg-white rounded-[20px] shadow-2xl flex items-center justify-center relative transition-all hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-blue-200"
                                >
                                    <span className="font-black text-[#091538] text-2xl uppercase tracking-tight">Procurement</span>
                                </Link>
                                {/* Budget Request Button */}
                                <Link
                                    href="/employee/budget/request"
                                    className="w-full max-w-[420px] h-[120px] bg-white rounded-[20px] shadow-2xl flex items-center justify-center relative transition-all hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-blue-200"
                                >
                                    <span className="font-black text-[#091538] text-2xl uppercase tracking-tight">Budgeting</span>
                                </Link>
                            </div>
                        </div>
                        {/* Right Side - Sliding Request Panel */}
                        <div className={`overflow-hidden transition-all duration-500 ease-out ${
                            showRequestToggle ? 'w-96 opacity-100' : 'w-0 opacity-0'
                        }`}>
                            <div className="w-96">
                                {/* Close Button and Dropdown at the top */}
                                <div className="bg-white rounded-[20px] shadow-xl p-5 mb-4">
                                    <div className="flex justify-between items-center mb-3">
                                        <label htmlFor="request-type" className="text-sm font-semibold text-[#091538]">
                                            Select Request Status
                                        </label>
                                        <button
                                            onClick={() => setShowRequestToggle(false)}
                                            className="p-1.5 hover:bg-gray-100 rounded-full transition-colors group"
                                            title="Close (ESC)"
                                        >
                                            <X size={20} className="text-gray-600 group-hover:text-red-500" />
                                        </button>
                                    </div>
                                    <select
                                        id="request-type"
                                        value={selectedRequestType}
                                        onChange={(e) => setSelectedRequestType(e.target.value)}
                                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-[#091538] font-medium focus:ring-2 focus:ring-[#091538] focus:border-transparent transition-all"
                                    >
                                        <option value="pending">⏳ Pending</option>
                                        <option value="approved">✓ Approved</option>
                                        <option value="rejected">✗ Rejected</option>
                                    </select>
                                </div>
                                {/* Display selected request type */}
                                {selectedRequestType === 'approved' && (
                                    <div className="bg-white rounded-[20px] shadow-xl overflow-hidden">
                                        <div className="bg-green-500 px-5 py-3">
                                            <div className="flex items-center gap-2">
                                                <Check size={20} className="text-white font-bold" />
                                                <h3 className="font-bold text-white text-lg">Approved Requests</h3>
                                            </div>
                                        </div>
                                        <div className="p-4 space-y-2 h-[480px] overflow-y-auto">
                                            {requestMap.approved.length > 0 ? (
                                                requestMap.approved.map((req) => (
                                                    <div
                                                        key={req.id}
                                                        onClick={() => handleRequestClick(req, 'approved')}
                                                        className="p-3 bg-gray-50 rounded-lg border-l-4 border-green-500 hover:bg-gray-100 transition-colors cursor-pointer"
                                                    >
                                                        <div className="flex items-center justify-between mb-1">
                                                            <p className="text-sm font-semibold text-[#091538]">
                                                                {req.title}
                                                            </p>
                                                            <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                                                                req.requestType === 'pcv'
                                                                    ? 'bg-blue-100 text-blue-700'
                                                                    : req.requestType === 'ris'
                                                                        ? 'bg-orange-100 text-orange-700'
                                                                        : 'bg-purple-100 text-purple-700'
                                                            }`}>
                                                                {req.requestType === 'pcv' ? 'PCV' : req.requestType === 'ris' ? 'RIS' : 'HR'}
                                                            </span>
                                                        </div>
                                                        <p className="text-xs text-gray-500 mt-0.5">
                                                            {req.form_type}
                                                        </p>
                                                        <p className="text-xs text-gray-600 mt-1">
                                                            {req.date}
                                                        </p>
                                                    </div>
                                                ))
                                            ) : (
                                                <p className="text-sm text-gray-500 italic text-center py-3">
                                                    No approved requests
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                )}
                                {selectedRequestType === 'rejected' && (
                                    <div className="bg-white rounded-[20px] shadow-xl overflow-hidden">
                                        <div className="bg-red-500 px-5 py-3">
                                            <div className="flex items-center gap-2">
                                                <X size={20} className="text-white font-bold" />
                                                <h3 className="font-bold text-white text-lg">Rejected Requests</h3>
                                            </div>
                                        </div>
                                        <div className="p-4 space-y-2 h-[480px] overflow-y-auto">
                                            {requestMap.rejected.length > 0 ? (
                                                requestMap.rejected.map((req) => (
                                                    <div
                                                        key={req.id}
                                                        onClick={() => handleRequestClick(req, 'rejected')}
                                                        className="p-3 bg-gray-50 rounded-lg border-l-4 border-red-500 hover:bg-gray-100 transition-colors cursor-pointer"
                                                    >
                                                        <div className="flex items-center justify-between mb-1">
                                                            <p className="text-sm font-semibold text-[#091538]">
                                                                {req.title}
                                                            </p>
                                                            <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                                                                req.requestType === 'pcv'
                                                                    ? 'bg-blue-100 text-blue-700'
                                                                    : req.requestType === 'ris'
                                                                        ? 'bg-orange-100 text-orange-700'
                                                                        : 'bg-purple-100 text-purple-700'
                                                            }`}>
                                                                {req.requestType === 'pcv' ? 'PCV' : req.requestType === 'ris' ? 'RIS' : 'HR'}
                                                            </span>
                                                        </div>
                                                        <p className="text-xs text-gray-500 mt-0.5">
                                                            {req.form_type}
                                                        </p>
                                                        <p className="text-xs text-gray-600 mt-1">
                                                            {req.date}
                                                        </p>
                                                    </div>
                                                ))
                                            ) : (
                                                <p className="text-sm text-gray-500 italic text-center py-3">
                                                    No rejected requests
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                )}
                                {selectedRequestType === 'pending' && (
                                    <div className="bg-white rounded-[20px] shadow-xl overflow-hidden">
                                        <div className="bg-yellow-500 px-5 py-3">
                                            <div className="flex items-center gap-2">
                                                <Clock size={20} className="text-white font-bold" />
                                                <h3 className="font-bold text-white text-lg">Pending Requests</h3>
                                            </div>
                                        </div>
                                        <div className="p-4 space-y-2 h-[480px] overflow-y-auto">
                                            {requestMap.pending.length > 0 ? (
                                                requestMap.pending.map((req) => (
                                                    <div
                                                        key={req.id}
                                                        onClick={() => handleRequestClick(req, 'pending')}
                                                        className="p-3 bg-gray-50 rounded-lg border-l-4 border-yellow-500 hover:bg-gray-100 transition-colors cursor-pointer"
                                                    >
                                                        <div className="flex items-center justify-between mb-1">
                                                            <p className="text-sm font-semibold text-[#091538]">
                                                                {req.title}
                                                            </p>
                                                            <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                                                                req.requestType === 'pcv'
                                                                    ? 'bg-blue-100 text-blue-700'
                                                                    : req.requestType === 'ris'
                                                                        ? 'bg-orange-100 text-orange-700'
                                                                        : 'bg-purple-100 text-purple-700'
                                                            }`}>
                                                                {req.requestType === 'pcv' ? 'PCV' : req.requestType === 'ris' ? 'RIS' : 'HR'}
                                                            </span>
                                                        </div>
                                                        <p className="text-xs text-gray-500 mt-0.5">
                                                            {req.form_type}
                                                        </p>
                                                        <p className="text-xs text-gray-600 mt-1">
                                                            {req.date}
                                                        </p>
                                                    </div>
                                                ))
                                            ) : (
                                                <p className="text-sm text-gray-500 italic text-center py-3">
                                                    No pending requests
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </main>
                {/* Modal for Request Details */}
                {showModal && selectedRequest && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => {
                        setShowModal(false);
                        setSelectedRequest(null);
                    }}>
                        <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                            {/* Modal Header and Content */}
                            <React.Fragment>
                                <div className="flex justify-between items-center bg-[#091538] px-6 py-4">
                                    <h2 className="text-xl font-black uppercase tracking-widest text-white">REQUEST DETAILS</h2>
                                    <button
                                        onClick={() => {
                                            setShowModal(false);
                                            setSelectedRequest(null);
                                        }}
                                        className="p-2 hover:bg-[#0d1f47] rounded-full transition-colors"
                                    >
                                        <X size={24} className="text-white" />
                                    </button>
                                </div>
                                <div className="overflow-y-auto flex-1 p-6">
                                    {/* Status Badge */}
                                    <div className={`flex items-center gap-2 p-3 rounded-lg border-l-4 mb-6 ${
                                        selectedRequest.requestType === 'rejected'
                                            ? 'bg-red-50 border-red-500'
                                            : selectedRequest.requestType === 'pending'
                                                ? 'bg-yellow-50 border-yellow-500'
                                                : 'bg-green-50 border-green-500'
                                    }`}>
                                        {selectedRequest.requestType === 'rejected' ? (
                                            <>
                                                <X size={24} className="text-red-600" />
                                                <span className="font-bold text-red-700 uppercase">Rejected</span>
                                            </>
                                        ) : selectedRequest.requestType === 'pending' ? (
                                            <>
                                                <Clock size={24} className="text-yellow-600" />
                                                <span className="font-bold text-yellow-700 uppercase">Pending</span>
                                            </>
                                        ) : (
                                            <>
                                                <Check size={24} className="text-green-600" />
                                                <span className="font-bold text-green-700 uppercase">Approved</span>
                                            </>
                                        )}
                                    </div>
                                    {/* Details */}
                                    <div className="space-y-4">
                                        <div className="bg-gray-50 p-4 rounded-lg">
                                            <p className="text-sm font-semibold text-gray-600 mb-1">Title</p>
                                            <p className="text-lg text-gray-900">{selectedRequest.title}</p>
                                        </div>
                                        <div className="bg-gray-50 p-4 rounded-lg">
                                            <p className="text-sm font-semibold text-gray-600 mb-1">Form Type</p>
                                            <p className="text-lg text-gray-900">{selectedRequest.form_type}</p>
                                        </div>
                                        <div className="bg-gray-50 p-4 rounded-lg">
                                            <p className="text-sm font-semibold text-gray-600 mb-1">Date Submitted</p>
                                            <p className="text-lg text-gray-900">{selectedRequest.date}</p>
                                        </div>
                                        <div className="bg-gray-50 p-4 rounded-lg">
                                            <p className="text-sm font-semibold text-gray-600 mb-1">Status</p>
                                            <p className="text-lg text-gray-900 capitalize">{selectedRequest.requestType}</p>
                                        </div>
                                        {selectedRequest.requestType === 'rejected' && selectedRequest.rejection_reason && (
                                            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
                                                <p className="text-sm font-semibold text-red-600 mb-1">Reason for Rejection</p>
                                                <p className="text-base text-red-900">{selectedRequest.rejection_reason}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </React.Fragment>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default EmployeeDashboard;