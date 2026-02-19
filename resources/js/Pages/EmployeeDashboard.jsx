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
                                                        <div className="flex items-center justify-between mb-1">
                                                            <p className="text-sm font-semibold text-[#091538]">
                                                                {req.title}
                                                            </p>
                                                            <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                                                                isPcvRequest(req) 
                                                                    ? 'bg-blue-100 text-blue-700' 
                                                                    : isRisRequest(req)
                                                                        ? 'bg-orange-100 text-orange-700'
                                                                        : 'bg-purple-100 text-purple-700'
                                                            }`}>
                                                                {isPcvRequest(req) ? 'PCV' : isRisRequest(req) ? 'RIS' : 'HR'}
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
                                            {requests.rejected.length > 0 ? (
                                                requests.rejected.map((req) => (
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
                                                                    : isRisRequest(req)
                                                                        ? 'bg-orange-100 text-orange-700'
                                                                        : 'bg-purple-100 text-purple-700'
                                                            }`}>
                                                                {isPcvRequest(req) ? 'PCV' : isRisRequest(req) ? 'RIS' : 'HR'}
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
                                            {requests.pending.length > 0 ? (
                                                requests.pending.map((req) => (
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
                                                                    : isRisRequest(req)
                                                                        ? 'bg-orange-100 text-orange-700'
                                                                        : 'bg-purple-100 text-purple-700'
                                                            }`}>
                                                                {isPcvRequest(req) ? 'PCV' : isRisRequest(req) ? 'RIS' : 'HR'}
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
                                /* Official Document Format for Approved Requests */
                                <div className="bg-white rounded-lg overflow-hidden flex flex-col max-h-[90vh]">
                                    {/* Header Bar */}
                                    <div className="bg-[#091538] text-white px-8 py-4 flex justify-between items-center">
                                        <h2 className="text-xl font-black uppercase tracking-widest">
                                            {isRisRequest(selectedRequest) ? 'RIS REQUEST DETAILS' : 'REQUEST DETAILS'}
                                        </h2>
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

                                    {/* Document Content - A4 Size */}
                                    <div className="overflow-y-auto flex-1">
                                        <div ref={documentRef} className="bg-white p-8 mx-auto" style={{ maxWidth: '100%', width: '100%', minHeight: '297mm', fontSize: '11px', lineHeight: '1.4' }}>
                                            
                                            {/* START OF RIS SPECIFIC FORM */}
                                            {isRisRequest(selectedRequest) ? (
                                                <>
                                                    {/* RIS Header */}
                                                    <div className="flex items-center gap-2 mb-3">
                                                        <img src="/images/tnf.png" alt="Logo 1" className="h-14 w-14 object-contain" />
                                                        <img src="/images/bp.png" alt="Logo 2" className="h-12 w-12 object-contain" />
                                                    </div>

                                                    <div className="text-right mb-4" style={{ fontSize: '10px' }}>
                                                        <p className="font-semibold">RIS No: <span className="border-b border-black px-2">{selectedRequest.form_data?.ris_no || 'N/A'}</span></p>
                                                    </div>

                                                    <div className="text-center mb-6">
                                                        <h3 className="font-bold text-lg">REQUISITION AND ISSUE SLIP (RIS)</h3>
                                                    </div>

                                                    <div className="grid grid-cols-2 gap-x-8 gap-y-4 mb-4" style={{ fontSize: '10px' }}>
                                                        <div className="flex flex-col">
                                                            <span className="font-semibold">Entity Name:</span>
                                                            <span className="border-b border-black py-1">{selectedRequest.form_data?.entity_name || 'Department of Migrant Workers'}</span>
                                                        </div>
                                                        <div className="flex flex-col">
                                                            <span className="font-semibold">Division:</span>
                                                            <span className="border-b border-black py-1">{selectedRequest.form_data?.division || 'N/A'}</span>
                                                        </div>
                                                        <div className="flex flex-col">
                                                            <span className="font-semibold">Office:</span>
                                                            <span className="border-b border-black py-1">{selectedRequest.form_data?.office || 'Regional Office 10'}</span>
                                                        </div>
                                                        <div className="flex flex-col">
                                                            <span className="font-semibold">Fund Cluster:</span>
                                                            <span className="border-b border-black py-1">{selectedRequest.form_data?.fund_cluster || 'N/A'}</span>
                                                        </div>
                                                    </div>

                                                    <div className="mb-6" style={{ fontSize: '10px' }}>
                                                        <span className="font-semibold">Purpose:</span>
                                                        <div className="border border-black p-2 mt-1 min-h-[60px]">
                                                            {selectedRequest.form_data?.purpose || ''}
                                                        </div>
                                                    </div>

                                                    {/* Items Table */}
                                                    <div className="mb-8">
                                                        <table className="w-full border-collapse border border-black" style={{ fontSize: '9px' }}>
                                                            <thead>
                                                                <tr className="bg-gray-100">
                                                                    <th className="border border-black p-2 text-center" style={{ width: '40%' }}>ITEM DESCRIPTION</th>
                                                                    <th className="border border-black p-2 text-center">STOCK NO.</th>
                                                                    <th className="border border-black p-2 text-center">UNIT</th>
                                                                    <th className="border border-black p-2 text-center">QUANTITY</th>
                                                                    <th className="border border-black p-2 text-center">REMARKS</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody>
                                                                {selectedRequest.form_data?.items?.map((item, index) => (
                                                                    <tr key={index}>
                                                                        <td className="border border-black p-2">{item.description}</td>
                                                                        <td className="border border-black p-2 text-center">{item.stock_no || ''}</td>
                                                                        <td className="border border-black p-2 text-center">{item.unit}</td>
                                                                        <td className="border border-black p-2 text-center font-bold">{item.quantity}</td>
                                                                        <td className="border border-black p-2">{item.remarks || ''}</td>
                                                                    </tr>
                                                                ))}
                                                                {/* Fill empty rows if needed */}
                                                                {[...Array(Math.max(0, 5 - (selectedRequest.form_data?.items?.length || 0)))].map((_, i) => (
                                                                    <tr key={`empty-${i}`} style={{ height: '24px' }}>
                                                                        <td className="border border-black p-2"></td>
                                                                        <td className="border border-black p-2"></td>
                                                                        <td className="border border-black p-2"></td>
                                                                        <td className="border border-black p-2"></td>
                                                                        <td className="border border-black p-2"></td>
                                                                    </tr>
                                                                ))}
                                                            </tbody>
                                                        </table>
                                                    </div>

                                                    {/* RIS Signatures */}
                                                    <div className="mt-8 border border-black">
                                                        <div className="grid grid-cols-2 border-b border-black">
                                                            <div className="p-2 border-r border-black font-bold text-center bg-gray-50">REQUISITION</div>
                                                            <div className="p-2 font-bold text-center bg-gray-50">ISSUANCE</div>
                                                        </div>
                                                        <div className="grid grid-cols-4" style={{ fontSize: '8px' }}>
                                                            <div className="p-2 border-r border-black text-center border-b border-black">Requested By:</div>
                                                            <div className="p-2 border-r border-black text-center border-b border-black">Approved By:</div>
                                                            <div className="p-2 border-r border-black text-center border-b border-black">Issued By:</div>
                                                            <div className="p-2 text-center border-b border-black">Received By:</div>
                                                            
                                                            <div className="p-4 border-r border-black text-center min-h-[60px] flex flex-col justify-end">
                                                                <span className="border-b border-black font-bold uppercase">{selectedRequest.form_data?.signatureName || `${selectedRequest.first_name} ${selectedRequest.last_name}`}</span>
                                                                <span>Signature over Printed Name</span>
                                                            </div>
                                                            <div className="p-4 border-r border-black text-center min-h-[60px] flex flex-col justify-end">
                                                                <span className="border-b border-black font-bold uppercase">ADMINISTRATIVE OFFICER</span>
                                                                <span>Head of Office</span>
                                                            </div>
                                                            <div className="p-4 border-r border-black text-center min-h-[60px] flex flex-col justify-end">
                                                                <span className="border-b border-black font-bold h-[14px]"></span>
                                                                <span>Supply Officer</span>
                                                            </div>
                                                            <div className="p-4 text-center min-h-[60px] flex flex-col justify-end">
                                                                <span className="border-b border-black font-bold h-[14px]"></span>
                                                                <span>End-User</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </>
                                            ) : (
                                                /* END OF RIS / START OF ORIGINAL HR FORM */
                                                <>
                                                    {/* Header with Logos */}
                                                    <div className="flex items-center gap-2 mb-3">
                                                        <img src="/images/tnf.png" alt="Logo 1" className="h-14 w-14 object-contain" />
                                                        <img src="/images/bp.png" alt="Logo 2" className="h-12 w-12 object-contain" />
                                                    </div>

                                                    {/* Document Reference Number */}
                                                    <div className="text-right mb-1" style={{ fontSize: '10px' }}>
                                                        <p className="font-semibold">{selectedRequest.request_code || `DMW-HRMO-PERSONNEL-A-RQST-26-02-${String(selectedRequest.id).padStart(4, '0')}`}</p>
                                                    </div>

                                                    {/* Document Title */}
                                                    <div className="text-center mb-1">
                                                        <h3 className="font-bold">DOCUMENT REQUEST FORM</h3>
                                                    </div>

                                                    {/* Date */}
                                                    <div className="text-right mb-4" style={{ fontSize: '10px', lineHeight: '2' }}>
                                                        <p>Date: <span className="border-b border-black px-2 inline-block min-w-[80px] text-center ml-1" style={{ paddingTop: '6px', paddingBottom: '4px' }}>{selectedRequest.form_data?.date || selectedRequest.date}</span></p>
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
                                                                <input type="checkbox" checked={selectedRequest.form_data?.documents?.serviceRecord || false} readOnly style={{ width: '12px', height: '12px' }} />
                                                                <span>Service Record</span>
                                                            </div>
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <input type="checkbox" checked={selectedRequest.form_data?.documents?.certificateOfEmployment || false} readOnly style={{ width: '12px', height: '12px' }} />
                                                                <span>Certificate of Employment</span>
                                                            </div>
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <input type="checkbox" checked={selectedRequest.form_data?.documents?.certificateOfLeaveWithoutPay || false} readOnly style={{ width: '12px', height: '12px' }} />
                                                                <span>Certificate of Leave without Pay</span>
                                                            </div>
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <input type="checkbox" checked={selectedRequest.form_data?.documents?.certificateOfLeaveCredits || false} readOnly style={{ width: '12px', height: '12px' }} />
                                                                <span>Certificate of Leave Credits</span>
                                                            </div>
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <input type="checkbox" checked={selectedRequest.form_data?.documents?.clearanceCertificate || false} readOnly style={{ width: '12px', height: '12px' }} />
                                                                <span>Duly Accomplished Office Clearance Certificate Form</span>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <input type="checkbox" checked={!!selectedRequest.form_data?.documents?.othersSpecify} readOnly style={{ width: '12px', height: '12px' }} />
                                                                <span>Others (please specify): <span className="border-b border-black px-2 inline-block min-w-[140px] ml-1" style={{ paddingTop: '6px', paddingBottom: '4px', display: 'inline-block' }}>{selectedRequest.form_data?.documents?.othersSpecify || ''}</span></span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Purpose */}
                                                    <div className="mb-3" style={{ fontSize: '10px' }}>
                                                        <p>Purpose: <span className="border-b border-black px-2 inline-block min-w-[300px] ml-1" style={{ paddingTop: '6px', paddingBottom: '4px', display: 'inline-block' }}>{selectedRequest.form_data?.purpose || ''}</span></p>
                                                    </div>

                                                    {/* Additional Information */}
                                                    <div className="mb-3">
                                                        <p className="mb-1" style={{ fontSize: '10px' }}>Additional Information (if requested):</p>
                                                        <div className="ml-4" style={{ fontSize: '9px' }}>
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <input type="checkbox" checked={selectedRequest.form_data?.additionalInfo?.salaryCost || false} readOnly style={{ width: '12px', height: '12px' }} />
                                                                <span>Salary/Cost of Service</span>
                                                            </div>
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <input type="checkbox" checked={selectedRequest.form_data?.additionalInfo?.serviceGaps || false} readOnly style={{ width: '12px', height: '12px' }} />
                                                                <span>Service/Contract Gaps (if any)</span>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <input type="checkbox" checked={!!selectedRequest.form_data?.additionalInfo?.othersSpecify} readOnly style={{ width: '12px', height: '12px' }} />
                                                                <span>Others (please specify): <span className="border-b border-black px-2 inline-block min-w-[140px] ml-1" style={{ paddingTop: '6px', paddingBottom: '4px', display: 'inline-block' }}>{selectedRequest.form_data?.additionalInfo?.othersSpecify || ''}</span></span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Contact and Signature */}
                                                    <div className="mb-4" style={{ fontSize: '10px' }}>
                                                        <div className="flex justify-between items-start">
                                                            <div>
                                                                <p>Contact no.: <span className="border-b border-black px-2 inline-block min-w-[80px] ml-1" style={{ paddingTop: '6px', paddingBottom: '4px', display: 'inline-block' }}>{selectedRequest.form_data?.contactNo || ''}</span></p>
                                                            </div>
                                                            <div className="text-center" style={{ width: '200px' }}>
                                                                <div className="mb-1" style={{ height: '50px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                                </div>
                                                                <p className="border-b border-black px-2 inline-block min-w-[140px] mb-0.5" style={{ paddingTop: '6px', paddingBottom: '4px' }}>{selectedRequest.form_data?.signatureName || `${selectedRequest.first_name} ${selectedRequest.last_name}`}</p>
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
                                                                        <p className="border-b border-black px-2" style={{ fontSize: '8px', paddingTop: '4px', paddingBottom: '3px', lineHeight: '1.5' }}>{selectedRequest.form_data?.firstName || ''}</p>
                                                                        <p style={{ fontSize: '7px', marginTop: '2px' }}>(FIRST NAME)</p>
                                                                    </div>
                                                                    <div className="flex-1 text-center">
                                                                        <p className="border-b border-black px-2" style={{ fontSize: '8px', paddingTop: '4px', paddingBottom: '3px', lineHeight: '1.5' }}>{selectedRequest.form_data?.middleName || ''}</p>
                                                                        <p style={{ fontSize: '7px', marginTop: '2px' }}>(MIDDLE NAME)</p>
                                                                    </div>
                                                                    <div className="flex-1 text-center">
                                                                        <p className="border-b border-black px-2" style={{ fontSize: '8px', paddingTop: '4px', paddingBottom: '3px', lineHeight: '1.5' }}>{selectedRequest.form_data?.familyName || ''}</p>
                                                                        <p style={{ fontSize: '7px', marginTop: '2px' }}>(FAMILY NAME)</p>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            <div className="flex gap-3 mb-2">
                                                                <div className="flex-1">
                                                                    <p style={{ fontSize: '9px', lineHeight: '1.8' }}>DATE OF BIRTH: <span className="border-b border-black px-2 inline-block min-w-[100px] ml-1" style={{ paddingTop: '4px', paddingBottom: '3px', display: 'inline-block' }}>{selectedRequest.form_data?.dateOfBirth || ''}</span></p>
                                                                </div>
                                                                <div className="flex-1">
                                                                    <p style={{ fontSize: '9px', lineHeight: '1.8' }}>PLACE OF BIRTH: <span className="border-b border-black px-2 inline-block min-w-[100px] ml-1" style={{ paddingTop: '4px', paddingBottom: '3px', display: 'inline-block' }}>{selectedRequest.form_data?.placeOfBirth || ''}</span></p>
                                                                </div>
                                                            </div>

                                                            <div className="mb-2">
                                                                <p style={{ fontSize: '9px', lineHeight: '1.8' }}>EMAIL ADDRESS: <span className="border-b border-black px-2 inline-block min-w-[200px] ml-1" style={{ paddingTop: '4px', paddingBottom: '3px', display: 'inline-block' }}>{selectedRequest.form_data?.emailAddress || ''}</span></p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </div>

                                    {/* Action Buttons for Approved Requests */}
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
                            ) : (
                                /* Simple Details Format for Rejected/Pending Requests */
                                <div className="bg-white rounded-lg overflow-hidden flex flex-col max-h-[90vh]">
                                    {/* Header Bar */}
                                    <div className="bg-[#091538] text-white px-8 py-4 flex justify-between items-center">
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

                                    {/* Content Area */}
                                    <div className="overflow-y-auto flex-1 p-6">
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

                                        {selectedRequest.requestType === 'rejected' && selectedRequest.rejection_reason && (
                                            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
                                                <p className="text-sm font-semibold text-red-600 mb-1">Reason for Rejection</p>
                                                <p className="text-base text-red-900">{selectedRequest.rejection_reason}</p>
                                            </div>
                                        )}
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