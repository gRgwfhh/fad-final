import React, { useState, useEffect } from 'react';
import { Head, Link } from '@inertiajs/react';
import Header from '../Components/Header';
import { ChevronDown, Check, X, Clock } from 'lucide-react';

export default function EmployeeDashboard({ employee, status, unreadNotifications = 0, approvedRequests = [], rejectedRequests = [], pendingRequests = [] }) {
    const [showSuccess, setShowSuccess] = useState(status === 'success');
    const [showRequestToggle, setShowRequestToggle] = useState(false);
    const [selectedRequestType, setSelectedRequestType] = useState('pending');
    const [showModal, setShowModal] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState(null);
    
    // Use state for requests to enable real-time updates
    const [approved, setApproved] = useState(approvedRequests);
    const [rejected, setRejected] = useState(rejectedRequests);
    const [pending, setPending] = useState(pendingRequests);

    const requests = {
        approved: approved,
        rejected: rejected,
        pending: pending,
    };

    // Listen for real-time request updates
    useEffect(() => {
        if (!window.Echo || !employee) return;

        const employeeId = employee.id;
        const channelName = `employee.${employeeId}`;

        console.log(`Subscribing to private channel: ${channelName}`);

        const channel = window.Echo.private(channelName)
            .listen('.RequestUpdated', (event) => {
                console.log('Request update received:', event);
                
                const updatedRequest = event.request;
                const action = event.action;

                // Format the request for display
                const formattedRequest = {
                    id: updatedRequest.id,
                    title: updatedRequest.title || 'HR Document Request',
                    form_type: updatedRequest.form_type || 'HR Request',
                    date: new Date(updatedRequest.created_at).toISOString().split('T')[0],
                    status: updatedRequest.status,
                    request_code: updatedRequest.request_code,
                };

                if (action === 'approved') {
                    // Remove from pending, add to approved
                    setPending(prev => prev.filter(req => req.id !== updatedRequest.id));
                    setApproved(prev => {
                        // Check if already exists
                        if (prev.some(req => req.id === updatedRequest.id)) {
                            return prev;
                        }
                        return [formattedRequest, ...prev];
                    });
                } else if (action === 'rejected') {
                    // Remove from pending, add to rejected
                    setPending(prev => prev.filter(req => req.id !== updatedRequest.id));
                    setRejected(prev => {
                        // Check if already exists
                        if (prev.some(req => req.id === updatedRequest.id)) {
                            return prev;
                        }
                        return [formattedRequest, ...prev];
                    });
                }
            });

        return () => {
            console.log(`Unsubscribing from channel: ${channelName}`);
            channel.stopListening('.RequestUpdated');
            window.Echo.leave(channelName);
        };
    }, [employee]);

    // Handle ESC key to close toggle or modal
    useEffect(() => {
        const handleEscKey = (event) => {
            if (event.key === 'Escape') {
                if (showModal) {
                    setShowModal(false);
                    setSelectedRequest(null);
                } else if (showRequestToggle) {
                    setShowRequestToggle(false);
                }
            }
        };

        document.addEventListener('keydown', handleEscKey);
        return () => {
            document.removeEventListener('keydown', handleEscKey);
        };
    }, [showRequestToggle, showModal]);

    const handleRequestClick = (request, requestType) => {
        setSelectedRequest({ ...request, requestType });
        setShowModal(true);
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
                                    href="/employee/budget/request"
                                    className="w-full max-w-[420px] h-[120px] bg-white rounded-[20px] shadow-2xl flex items-center justify-center relative transition-all hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-blue-200"
                                >
                                    <span className="font-black text-[#091538] text-2xl uppercase tracking-tight">Budget</span>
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
                                            {requests.approved.length > 0 ? (
                                                requests.approved.map((req) => (
                                                    <div
                                                        key={req.id}
                                                        onClick={() => handleRequestClick(req, 'approved')}
                                                        className="p-3 bg-gray-50 rounded-lg border-l-4 border-green-500 hover:bg-gray-100 transition-colors cursor-pointer"
                                                    >
                                                        <p className="text-sm font-semibold text-[#091538]">
                                                            {req.title}
                                                        </p>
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
                                            {requests.rejected.length > 0 ? (
                                                requests.rejected.map((req) => (
                                                    <div
                                                        key={req.id}
                                                        onClick={() => handleRequestClick(req, 'rejected')}
                                                        className="p-3 bg-gray-50 rounded-lg border-l-4 border-red-500 hover:bg-gray-100 transition-colors cursor-pointer"
                                                    >
                                                        <p className="text-sm font-semibold text-[#091538]">
                                                            {req.title}
                                                        </p>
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
                                            {requests.pending.length > 0 ? (
                                                requests.pending.map((req) => (
                                                    <div
                                                        key={req.id}
                                                        onClick={() => handleRequestClick(req, 'pending')}
                                                        className="p-3 bg-gray-50 rounded-lg border-l-4 border-yellow-500 hover:bg-gray-100 transition-colors cursor-pointer"
                                                    >
                                                        <p className="text-sm font-semibold text-[#091538]">
                                                            {req.title}
                                                        </p>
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
                    <div 
                        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
                        onClick={() => {
                            setShowModal(false);
                            setSelectedRequest(null);
                        }}
                    >
                        <div 
                            className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {selectedRequest.requestType === 'approved' ? (
                                /* Official Document Format for Approved Requests - Matching Head's View */
                                <div className="bg-white relative">
                                    {/* Close Button */}
                                    <button
                                        onClick={() => {
                                            setShowModal(false);
                                            setSelectedRequest(null);
                                        }}
                                        className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors z-10"
                                    >
                                        <X size={24} className="text-gray-600" />
                                    </button>

                                    {/* Document Content - A4 Size */}
                                    <div className="bg-white p-8 mx-auto" style={{ width: '210mm', minHeight: '297mm', fontSize: '11px', lineHeight: '1.4' }}>
                                        {/* Header with Logos */}
                                        <div className="flex items-center gap-2 mb-3">
                                            <img src="/images/tnf.png" alt="Logo 1" className="h-14 w-14 object-contain" />
                                            <img src="/images/bp.png" alt="Logo 2" className="h-12 w-12 object-contain" />
                                        </div>

                                        {/* Document Reference Number */}
                                        <div className="text-right mb-1" style={{ fontSize: '10px' }}>
                                            <p className="font-semibold">DMW-HRMO-PERSONNEL-A-RQST-26-02-{String(selectedRequest.id).padStart(4, '0')}</p>
                                        </div>

                                        {/* Document Title */}
                                        <div className="text-center mb-1">
                                            <h3 className="font-bold">DOCUMENT REQUEST FORM</h3>
                                        </div>

                                        {/* Date */}
                                        <div className="text-right mb-4" style={{ fontSize: '10px' }}>
                                            <p>Date: <span className="border-b border-black px-2 inline-block min-w-[80px] text-center ml-1">{selectedRequest.date}</span></p>
                                        </div>

                                        {/* Office Address */}
                                        <div className="mb-3" style={{ fontSize: '9px', lineHeight: '1.3' }}>
                                            <p>Human Resource Management Office</p>
                                            <p>Finance and Administrative Division</p>
                                            <p>Department of Migrant Workers</p>
                                            <p>Regional Office 10</p>
                                        </div>

                                        {/* Request Section */}
                                        <div className="mb-3">
                                            <p className="mb-1" style={{ fontSize: '10px' }}>May I request for issuance of:</p>
                                            <div className="ml-4" style={{ fontSize: '9px' }}>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <input type="checkbox" checked={selectedRequest.title === 'Service Record'} readOnly className="w-3 h-3" />
                                                    <span>Service Record</span>
                                                </div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <input type="checkbox" checked={selectedRequest.title === 'Certificate of Employment'} readOnly className="w-3 h-3" />
                                                    <span>Certificate of Employment</span>
                                                </div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <input type="checkbox" checked={selectedRequest.title === 'Certificate of Leave without Pay'} readOnly className="w-3 h-3" />
                                                    <span>Certificate of Leave without Pay</span>
                                                </div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <input type="checkbox" checked={selectedRequest.title === 'Certificate of Leave Credits'} readOnly className="w-3 h-3" />
                                                    <span>Certificate of Leave Credits</span>
                                                </div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <input type="checkbox" checked={selectedRequest.title === 'Duly Accomplished Office Clearance Certificate Form'} readOnly className="w-3 h-3" />
                                                    <span>Duly Accomplished Office Clearance Certificate Form</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <input type="checkbox" checked={!['Service Record', 'Certificate of Employment', 'Certificate of Leave without Pay', 'Certificate of Leave Credits', 'Duly Accomplished Office Clearance Certificate Form'].includes(selectedRequest.title)} readOnly className="w-3 h-3" />
                                                    <span>Others (please specify): <span className="border-b border-black px-2 inline-block min-w-[140px] ml-1">{!['Service Record', 'Certificate of Employment', 'Certificate of Leave without Pay', 'Certificate of Leave Credits', 'Duly Accomplished Office Clearance Certificate Form'].includes(selectedRequest.title) ? selectedRequest.title : ''}</span></span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Purpose */}
                                        <div className="mb-3" style={{ fontSize: '10px' }}>
                                            <p>Purpose: <span className="border-b border-black px-2 inline-block min-w-[300px] ml-1">{selectedRequest.form_type}</span></p>
                                        </div>

                                        {/* Additional Information */}
                                        <div className="mb-3">
                                            <p className="mb-1" style={{ fontSize: '10px' }}>Additional Information (if requested):</p>
                                            <div className="ml-4" style={{ fontSize: '9px' }}>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <input type="checkbox" readOnly className="w-3 h-3" />
                                                    <span>Salary/Cost of Service</span>
                                                </div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <input type="checkbox" readOnly className="w-3 h-3" />
                                                    <span>Service/Contract Gaps (if any)</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <input type="checkbox" readOnly className="w-3 h-3" />
                                                    <span>Others (please specify): <span className="border-b border-black px-2 inline-block min-w-[140px] ml-1"></span></span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Contact and Signature */}
                                        <div className="mb-4" style={{ fontSize: '10px' }}>
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <p>Contact no.: <span className="border-b border-black px-2 inline-block min-w-[80px] ml-1">{selectedRequest.contact || ''}</span></p>
                                                </div>
                                                <div className="text-center" style={{ width: '200px' }}>
                                                    <div className="mb-1" style={{ height: '50px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                        <span className="text-gray-400 italic text-xs">Signature</span>
                                                    </div>
                                                    <p className="border-b border-black px-2 inline-block min-w-[140px] mb-0.5"></p>
                                                    <p style={{ fontSize: '9px' }}>Signature over Printed Name</p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Separator */}
                                        <div className="my-2">
                                            <div className="border-b border-black"></div>
                                        </div>

                                        {/* Validation Section */}
                                        <div className="mb-3">
                                            <p className="font-bold text-center mb-2" style={{ fontSize: '9px' }}>PLEASE FILL-OUT COMPLETELY FOR VALIDATION PURPOSES.</p>
                                            
                                            <div style={{ fontSize: '9px' }}>
                                                <div className="mb-2">
                                                    <p className="mb-1">NAME:</p>
                                                    <div className="flex gap-2">
                                                        <div className="flex-1 text-center">
                                                            <p className="border-b border-black px-2" style={{ fontSize: '8px' }}>{selectedRequest.first_name || ''}</p>
                                                            <p style={{ fontSize: '7px', marginTop: '2px' }}>(FIRST NAME)</p>
                                                        </div>
                                                        <div className="flex-1 text-center">
                                                            <p className="border-b border-black px-2" style={{ fontSize: '8px' }}></p>
                                                            <p style={{ fontSize: '7px', marginTop: '2px' }}>(MIDDLE NAME)</p>
                                                        </div>
                                                        <div className="flex-1 text-center">
                                                            <p className="border-b border-black px-2" style={{ fontSize: '8px' }}>{selectedRequest.last_name || ''}</p>
                                                            <p style={{ fontSize: '7px', marginTop: '2px' }}>(FAMILY NAME)</p>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex gap-3 mb-2">
                                                    <div className="flex-1">
                                                        <p>DATE OF BIRTH: <span className="border-b border-black px-2 inline-block min-w-[100px] ml-1">{selectedRequest.dob || ''}</span></p>
                                                    </div>
                                                    <div className="flex-1">
                                                        <p>PLACE OF BIRTH: <span className="border-b border-black px-2 inline-block min-w-[100px] ml-1"></span></p>
                                                    </div>
                                                </div>

                                                <div className="mb-2">
                                                    <p>EMAIL ADDRESS: <span className="border-b border-black px-2 inline-block min-w-[200px] ml-1">{selectedRequest.email || ''}</span></p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Footer Note */}
                                        <div className="mt-4 text-center">
                                            <p className="text-xs text-gray-500 italic">
                                                This is an official approved document. Please keep this for your records.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                /* Simple Details Format for Rejected/Pending Requests */
                                <div className="p-6">
                                    {/* Header */}
                                    <div className="flex justify-between items-start mb-6">
                                        <h2 className="text-2xl font-bold text-[#091538]">Request Details</h2>
                                        <button
                                            onClick={() => {
                                                setShowModal(false);
                                                setSelectedRequest(null);
                                            }}
                                            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                                        >
                                            <X size={24} className="text-gray-600" />
                                        </button>
                                    </div>

                                    {/* Status Badge */}
                                    <div className={`flex items-center gap-2 p-3 rounded-lg border-l-4 mb-6 ${
                                        selectedRequest.requestType === 'rejected' 
                                            ? 'bg-red-50 border-red-500' 
                                            : 'bg-yellow-50 border-yellow-500'
                                    }`}>
                                        {selectedRequest.requestType === 'rejected' ? (
                                            <>
                                                <X size={24} className="text-red-600" />
                                                <span className="font-bold text-red-700 uppercase">Rejected</span>
                                            </>
                                        ) : (
                                            <>
                                                <Clock size={24} className="text-yellow-600" />
                                                <span className="font-bold text-yellow-700 uppercase">Pending</span>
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
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}