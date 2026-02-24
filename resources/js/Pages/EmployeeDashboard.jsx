import React, { useState, useEffect } from 'react'; // Added useEffect import
import { Head, Link } from '@inertiajs/react';
import Header from '../Components/Header';
import axios from 'axios';

export default function EmployeeDashboard({ employee, status, unreadNotifications = 0 }) {
    const [coafRequests, setCoafRequests] = useState([]);
    const [filter, setFilter] = useState('pending');

    useEffect(() => {
        const fetchCoafRequests = async () => {
            try {
                // Ensure this route exists in your web.php/api.php
                const response = await axios.get(`/api/accounting/coaf-requests?status=${filter}`);
                setCoafRequests(response.data);
            } catch (error) {
                console.error('Error fetching COAF requests:', error);
            }
        };
        fetchCoafRequests();
    }, [filter]);
import React, { useState, useEffect, useRef } from 'react';
import { Head, Link } from '@inertiajs/react';
import Header from '../Components/Header';
import { ChevronDown, Check, X, Clock } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function EmployeeDashboard({ employee, status, unreadNotifications = 0, approvedRequests = [], rejectedRequests = [], pendingRequests = [] }) {
    const [showSuccess, setShowSuccess] = useState(status === 'success');
    const [showRequestToggle, setShowRequestToggle] = useState(false);
    const [selectedRequestType, setSelectedRequestType] = useState('pending');
    const [showModal, setShowModal] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [pdfPreviewUrl, setPdfPreviewUrl] = useState(null);
    const [pdfLoading, setPdfLoading] = useState(false);
    const documentRef = useRef(null);
    
    // Helper to determine if request is PCV
    const isPcvRequest = (req) => req?.form_type === 'Budget PCV' || req?.requestType === 'pcv';

    // Helper to determine if request is RIS
    const isRisRequest = (req) => req?.form_type === 'Supplies Request' || req?.title?.toLowerCase().includes('ris') || req?.requestType === 'ris';
    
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
                    form_data: updatedRequest.form_data, // Ensure data is passed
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

    // Add fetch function for real-time approved HR request
    async function fetchApprovedRequest(id) {
        try {
            const response = await fetch(`/api/employee/approved-request/${id}`);
            if (!response.ok) throw new Error('Failed to fetch request');
            const data = await response.json();
            return data.request;
        } catch (error) {
            console.error('Error fetching approved request:', error);
            return null;
        }
    }

    const [modalLoading, setModalLoading] = useState(false);
    const handleViewApprovedRequest = async (request) => {
        setModalLoading(true);
        setShowModal(true);
        setPdfPreviewUrl(null);
        const realData = await fetchApprovedRequest(request.id);
        if (realData) {
            setSelectedRequest({ ...realData, requestType: 'approved' });
        } else {
            setSelectedRequest({ ...request, requestType: 'approved' });
        }
        setModalLoading(false);
    };

    const handleRequestClick = (request, requestType) => {
        setSelectedRequest({ ...request, requestType });
        setShowModal(true);
        setPdfPreviewUrl(null); // Reset PDF preview when opening modal
    };

    const generatePdfPreview = async () => {
        if (!documentRef.current) {
            console.error('Document ref is not available');
            return null;
        }
        setPdfLoading(true);

        try {
            // Wait for all images to load
            const images = documentRef.current.querySelectorAll('img');
            const imageLoadPromises = Array.from(images).map(img => {
                return new Promise((resolve) => {
                    if (img.complete) {
                        resolve();
                    } else {
                        img.addEventListener('load', resolve, { once: true });
                        img.addEventListener('error', resolve, { once: true });
                    }
                });
            });

            await Promise.all(imageLoadPromises);

            // Wait for DOM/data to render (short delay)
            await new Promise(res => setTimeout(res, 200));

            // Store original styles
            const originalBackground = documentRef.current.style.background;
            const originalBackgroundColor = documentRef.current.style.backgroundColor;
            const parentElement = documentRef.current.parentElement;
            const originalParentBackground = parentElement?.style.background;
            const originalParentBackgroundColor = parentElement?.style.backgroundColor;

            // Apply clean styles for PDF capture
            documentRef.current.style.background = 'white';
            documentRef.current.style.backgroundColor = 'white';
            if (parentElement) {
                parentElement.style.background = 'white';
                parentElement.style.backgroundColor = 'white';
            }

            const canvas = await html2canvas(documentRef.current, {
                scale: 2,
                useCORS: true,
                allowTaint: true,
                backgroundColor: '#ffffff',
                imageTimeout: 10000,
                logging: false,
                removeContainer: true,
            });

            // Restore original styles
            documentRef.current.style.background = originalBackground;
            documentRef.current.style.backgroundColor = originalBackgroundColor;
            if (parentElement) {
                parentElement.style.background = originalParentBackground || '';
                parentElement.style.backgroundColor = originalParentBackgroundColor || '';
            }

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();

            const imgWidth = canvas.width;
            const imgHeight = canvas.height;
            const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
            const imgX = (pdfWidth - imgWidth * ratio) / 2;
            const imgY = 10;

            pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
            const pdfBlob = pdf.output('blob');

            if (pdfPreviewUrl) {
                URL.revokeObjectURL(pdfPreviewUrl);
            }

            const url = URL.createObjectURL(pdfBlob);
            setPdfPreviewUrl(url);
            return url;
        } catch (error) {
            console.error('Error generating PDF preview:', error);
            alert('Error generating PDF. Please try again.');
            return null;
        } finally {
            setPdfLoading(false);
        }
    };

    const handlePrintPdf = async () => {
        const printWindow = window.open('about:blank', '_blank');
        if (!printWindow) {
            alert('Popup blocked. Please allow popups for printing.');
            return;
        }
        printWindow.document.write('<p style="font-family: Arial, sans-serif; padding: 16px;">Preparing PDF, please wait...</p>');
        printWindow.document.close();

        const url = pdfPreviewUrl || await generatePdfPreview();
        if (!url) {
            printWindow.close();
            return;
        }

        printWindow.location.href = url;
        printWindow.onload = () => {
            printWindow.focus();
            printWindow.print();
        };
    };

    // Helper to sort requests DESC by date
    function sortRequestsDesc(requests) {
        return [...requests].sort((a, b) => {
            const dateA = new Date(a.date || a.form_data?.date || 0);
            const dateB = new Date(b.date || b.form_data?.date || 0);
            return dateB - dateA;
        });
    }

    // Sort requests for display
    const sortedApproved = sortRequestsDesc(requests.approved);
    const sortedRejected = sortRequestsDesc(requests.rejected);
    const sortedPending = sortRequestsDesc(requests.pending);

    return (
        <div className="bg-[#091538] min-h-screen" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            <Head title="Employee Dashboard" />

            <Header
                user={employee}
                role="employee"
                accountLabel="Employee Account"
                unreadNotifications={unreadNotifications}
            />

            <main className="w-full pt-32 pb-12 px-8">
                {/* 6-Grid Menu - Following your image layout identically */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-24 gap-y-12 place-items-center max-w-7xl mx-auto">
                    {[
                        { label: 'Human Resources', href: '/employee/human-resources/request' },
                        { label: 'Budget', href: '/employee/budget/request' },
                        { label: 'Supplies', href: '/employee/supplies/request' },
                        { label: 'Accounting', href: '/employee/accounting/request' },
                        { label: 'Records', href: '/employee/review-log' },
                        { label: 'Procurement', href: '/employee/procurement/request' },
                    ].map((item, idx) => (
                        <Link
                            key={idx}
                            href={item.href}
                            className="w-full max-w-[450px] h-[130px] bg-white rounded-[25px] shadow-2xl flex items-center justify-center transition-all hover:scale-[1.02] active:scale-95 border-none"
                        >
                            <span className="font-black text-[#091538] text-2xl uppercase tracking-tighter">
                                {item.label}
                            </span>
                        </Link>
                    ))}
                </div>

                {/* Removed COAF Requests Section */}
                {/* Removed the dynamic data table and filter buttons */}
            </main>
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
                                            {sortedApproved.length > 0 ? (
                                                sortedApproved.map((req) => (
                                                    <div
                                                        key={req.id}
                                                        onClick={() => handleViewApprovedRequest(req)}
                                                        className="p-3 bg-gray-50 rounded-lg border-l-4 border-green-500 hover:bg-gray-100 transition-colors cursor-pointer"
                                                    >
                                                        <div className="flex items-center justify-between mb-1">
                                                            <p className="text-sm font-semibold text-[#091538]">
                                                                {req.title}
                                                            </p>
                                                            <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                                                                isPcvRequest(req)
                                                                    ? 'bg-green-100 text-green-700'
                                                                    : req.form_type === 'HR Request'
                                                                        ? 'bg-purple-100 text-purple-700'
                                                                        : req.form_type === 'RIS Request'
                                                                            ? 'bg-orange-100 text-orange-700'
                                                                            : 'bg-gray-200 text-gray-500'
                                                            }`}>
                                                                {isPcvRequest(req) ? 'PCV' : req.form_type === 'HR Request' ? 'HR' : req.form_type === 'RIS Request' ? 'RIS' : req.form_type}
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
                                            {sortedRejected.length > 0 ? (
                                                sortedRejected.map((req) => (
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
                                                                isPcvRequest(req)
                                                                    ? 'bg-blue-100 text-blue-700'
                                                                    : req.form_type === 'HR Request'
                                                                        ? 'bg-purple-100 text-purple-700'
                                                                        : req.form_type === 'RIS Request'
                                                                            ? 'bg-orange-100 text-orange-700'
                                                                            : 'bg-gray-200 text-gray-500'
                                                            }`}>
                                                                {isPcvRequest(req) ? 'PCV' : req.form_type === 'HR Request' ? 'HR' : req.form_type === 'RIS Request' ? 'RIS' : req.form_type}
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
                                            {sortedPending.length > 0 ? (
                                                sortedPending.map((req) => (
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
                                                                isPcvRequest(req)
                                                                    ? 'bg-blue-100 text-blue-700'
                                                                    : req.form_type === 'HR Request'
                                                                        ? 'bg-purple-100 text-purple-700'
                                                                        : req.form_type === 'RIS Request'
                                                                            ? 'bg-orange-100 text-orange-700'
                                                                            : 'bg-gray-200 text-gray-500'
                                                            }`}>
                                                                {isPcvRequest(req) ? 'PCV' : req.form_type === 'HR Request' ? 'HR' : req.form_type === 'RIS Request' ? 'RIS' : req.form_type}
                                                            </span>
                                                        </div>
                                                        <p className="text-xs text-gray-500 mt-0.5">
                                                            {req.form_type}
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
                {showModal && (
                    <div 
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60"
                        onClick={() => {
                            setShowModal(false);
                            setSelectedRequest(null);
                        }}
                    >
                        <div 
                            className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full overflow-y-auto max-h-[95vh]"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {modalLoading || !selectedRequest ? (
                                <div className="flex flex-col items-center justify-center h-[400px]">
                                    <span className="text-lg font-bold text-gray-600 mb-2">Loading request data...</span>
                                    <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-gray-700"></div>
                                </div>
                            ) : selectedRequest.requestType === 'approved' && (
                                <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full overflow-y-auto max-h-[95vh]">
                                    {/* Header Bar */}
                                    <div className="bg-[#091538] text-white px-8 py-4 flex justify-between items-center rounded-t-2xl">
                                        <h2 className="text-xl font-black uppercase tracking-widest">REQUEST DETAILS</h2>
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
                                    <div className="p-8 bg-gray-50" ref={documentRef}>
                                        <div className="flex justify-between items-start mb-2">
                                            <div className="flex gap-2">
                                                <img src="/images/tnf.png" alt="Logo 1" className="h-14 w-14 object-contain" />
                                                <img src="/images/bp.png" alt="Logo 2" className="h-12 w-12 object-contain" />
                                            </div>
                                            <div className="text-right" style={{ fontSize: '12px' }}>
                                                <div className="font-bold">{selectedRequest.request_code}</div>
                                                <div>Date: <span style={{ borderBottom: '1px solid #000', minWidth: '80px', paddingLeft: 8, paddingRight: 8 }}>{selectedRequest.form_data?.date || selectedRequest.date}</span></div>
                                            </div>
                                        </div>
                                        <div className="text-center mb-2">
                                            <h3 className="font-bold text-lg">DOCUMENT REQUEST FORM</h3>
                                        </div>
                                        <div className="mb-2" style={{ fontSize: '12px', lineHeight: '1.3' }}>
                                            <div>Human Resource Management Office</div>
                                            <div>Finance and Administrative Division</div>
                                            <div>Department of Migrant Workers</div>
                                            <div>Regional Office 10</div>
                                        </div>
                                        <div className="mb-2">
                                            <div className="font-bold text-xs mb-1">May I request for issuance of:</div>
                                            <div className="ml-6 space-y-1">
                                                {[{key:'serviceRecord',label:'Service Record'},{key:'certificateOfEmployment',label:'Certificate of Employment'},{key:'certificateOfLeaveWithoutPay',label:'Certificate of Leave without Pay'},{key:'certificateOfLeaveCredits',label:'Certificate of Leave Credits'},{key:'clearanceCertificate',label:'Duly Accomplished Office Clearance Certificate Form'}].map(item => (
                                                    <label key={item.key} className="flex items-center gap-2 text-xs">
                                                        <input type="checkbox" checked={!!selectedRequest.form_data?.documents?.[item.key]} readOnly className="accent-blue-600 w-4 h-4" />
                                                        <span>{item.label}</span>
                                                    </label>
                                                ))}
                                                <label className="flex items-center gap-2 text-xs">
                                                    <input type="checkbox" checked={!!selectedRequest.form_data?.documents?.othersSpecify} readOnly className="accent-blue-600 w-4 h-4" />
                                                    <span>Others (please specify): <span className="underline ml-2">{selectedRequest.form_data?.documents?.othersSpecify || ''}</span></span>
                                                </label>
                                            </div>
                                        </div>
                                        <div className="mb-2 flex items-center text-xs">
                                            <span className="font-bold mr-2">Purpose:</span>
                                            <span className="flex-1 border-b border-black ml-2">{selectedRequest.form_data?.purpose || ''}</span>
                                        </div>
                                        <div className="mb-2">
                                            <div className="font-bold text-xs mb-1">Additional Information (if requested):</div>
                                            <div className="ml-6 space-y-1">
                                                <label className="flex items-center gap-2 text-xs">
                                                    <input type="checkbox" checked={!!selectedRequest.form_data?.additionalInfo?.salaryCost} readOnly className="accent-blue-600 w-4 h-4" />
                                                    <span>Salary/Cost of Service</span>
                                                </label>
                                                <label className="flex items-center gap-2 text-xs">
                                                    <input type="checkbox" checked={!!selectedRequest.form_data?.additionalInfo?.serviceGaps} readOnly className="accent-blue-600 w-4 h-4" />
                                                    <span>Service/Contract Gaps (if any)</span>
                                                </label>
                                                <label className="flex items-center gap-2 text-xs">
                                                    <input type="checkbox" checked={!!selectedRequest.form_data?.additionalInfo?.othersSpecify} readOnly className="accent-blue-600 w-4 h-4" />
                                                    <span>Others (please specify): <span className="underline ml-2">{selectedRequest.form_data?.additionalInfo?.othersSpecify || ''}</span></span>
                                                </label>
                                            </div>
                                        </div>
                                        <div className="mb-2 flex items-center text-xs">
                                            <span className="font-bold mr-2">Contact no.:</span>
                                            <span className="border-b border-black px-2 inline-block min-w-[120px] ml-1">{selectedRequest.form_data?.contactNo || ''}</span>
                                            <span className="flex-1"></span>
                                            <span className="font-bold ml-8">
                                                {selectedRequest.form_data?.signatureName
                                                    || [selectedRequest.form_data?.firstName, selectedRequest.form_data?.middleName, selectedRequest.form_data?.familyName].filter(Boolean).join(' ')
                                                    || [selectedRequest.first_name, selectedRequest.last_name].filter(Boolean).join(' ')
                                                }
                                            </span>
                                            <span className="ml-2 text-xs">Signature over Printed Name</span>
                                        </div>
                                        <div className="border-b border-black my-2"></div>
                                        <div className="mb-2 text-xs font-bold text-center">PLEASE FILL-OUT COMPLETELY FOR VALIDATION PURPOSES.</div>
                                        <div className="flex gap-2 mb-2">
                                            <div className="flex-1 text-center">
                                                <div className="border-b border-black px-2">{selectedRequest.form_data?.firstName ?? ''}</div>
                                                <div className="text-[10px]">(FIRST NAME)</div>
                                            </div>
                                            <div className="flex-1 text-center">
                                                <div className="border-b border-black px-2">{selectedRequest.form_data?.middleName ?? ''}</div>
                                                <div className="text-[10px]">(MIDDLE NAME)</div>
                                            </div>
                                            <div className="flex-1 text-center">
                                                <div className="border-b border-black px-2">{selectedRequest.form_data?.familyName ?? ''}</div>
                                                <div className="text-[10px]">(FAMILY NAME)</div>
                                            </div>
                                        </div>
                                        <div className="flex gap-2 mb-2 text-xs">
                                            <div className="flex-1">DATE OF BIRTH: <span className="border-b border-black px-2 ml-1">{selectedRequest.form_data?.dateOfBirth ?? ''}</span></div>
                                            <div className="flex-1">PLACE OF BIRTH: <span className="border-b border-black px-2 ml-1">{selectedRequest.form_data?.placeOfBirth ?? ''}</span></div>
                                        </div>
                                        <div className="mb-2 text-xs">EMAIL ADDRESS: <span className="border-b border-black px-2 ml-1">{selectedRequest.form_data?.emailAddress ?? ''}</span></div>
                                    </div>
                                    <div className="bg-white px-8 py-6 border-t border-gray-200 flex flex-col gap-3">
                                        <div className="flex gap-4">
                                            <button
                                                type="button"
                                                onClick={handlePrintPdf}
                                                className="flex-1 bg-gray-600 text-white font-black py-3 rounded-lg hover:bg-gray-700 transition-all uppercase tracking-widest text-sm"
                                                disabled={pdfLoading}
                                            >
                                                {pdfLoading ? 'Preparing...' : 'Print PDF'}
                                            </button>
                                            <a
                                                href={pdfPreviewUrl || '#'}
                                                download={pdfPreviewUrl ? `request-${selectedRequest.id}.pdf` : undefined}
                                                className={`flex-1 text-center font-black py-3 rounded-lg uppercase tracking-widest transition-all text-sm ${pdfPreviewUrl ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-green-300 text-white'} ${pdfLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                onClick={async (e) => {
                                                    if (pdfLoading) {
                                                        e.preventDefault();
                                                        return;
                                                    }
                                                    if (!pdfPreviewUrl) {
                                                        e.preventDefault();
                                                        const url = await generatePdfPreview();
                                                        if (url) {
                                                            const link = document.createElement('a');
                                                            link.href = url;
                                                            link.download = `request-${selectedRequest.id}.pdf`;
                                                            document.body.appendChild(link);
                                                            link.click();
                                                            link.remove();
                                                        }
                                                    }
                                                }}
                                            >
                                                {pdfLoading ? 'Preparing...' : 'Download PDF'}
                                            </a>
                                        </div>
                                        {!pdfPreviewUrl && (
                                            <p className="text-xs text-gray-500 text-center">Click Download or Print to generate the PDF.</p>
                                        )}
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