import React, { useState, useEffect, useRef } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import Header from '../Components/Header';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function RequestsPage({ head, pendingRequests = [], approvedRequests = [], rejectedRequests = [], liquidations = [], unreadNotifications = 0 }) {
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [currentTab, setCurrentTab] = useState('pending');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;
    const [actionLoading, setActionLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [pdfPreviewUrl, setPdfPreviewUrl] = useState(null);
    const [pdfLoading, setPdfLoading] = useState(false);
    const [budgetDetails, setBudgetDetails] = useState(null);
    const [budgetApproval, setBudgetApproval] = useState({
        approved_by_name: '',
        fund_cluster: 'Regular Agency Fund',
        notes: '',
    });
    const [budgetRejectReason, setBudgetRejectReason] = useState('');
    const [hrRejectReason, setHrRejectReason] = useState('');
    const documentRef = useRef(null);
    const pdfUrlRef = useRef(null);

    const allRequests = currentTab === 'pending' ? pendingRequests : currentTab === 'approved' ? approvedRequests : currentTab === 'rejected' ? rejectedRequests : liquidations;

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const requestIdParam = params.get('request_id');

        if (!requestIdParam) return;

        const requestId = Number(requestIdParam);
        if (Number.isNaN(requestId)) return;

        const pendingMatch = pendingRequests.find((req) => Number(req.id) === requestId);
        const approvedMatch = approvedRequests.find((req) => Number(req.id) === requestId);

        if (pendingMatch) {
            setCurrentTab('pending');
            openModal(pendingMatch);
        } else if (approvedMatch) {
            setCurrentTab('approved');
            openModal(approvedMatch);
        }
    }, [pendingRequests, approvedRequests]);

    const openModal = (request) => {
        setSelectedRequest(request);
        setModalOpen(true);
        if (isBudgetRequest(request) && head) {
            setBudgetApproval((prev) => ({
                ...prev,
                approved_by_name: `${head.first_name || ''} ${head.last_name || ''}`.trim(),
                fund_cluster: prev.fund_cluster || 'Regular Agency Fund',
            }));
        }
    };

    const closeModal = () => {
        setModalOpen(false);
        setSelectedRequest(null);
        setBudgetDetails(null);
        setBudgetApproval({
            approved_by_name: '',
            fund_cluster: 'Regular Agency Fund',
            notes: '',
        });
        setBudgetRejectReason('');
        setHrRejectReason('');
        if (pdfPreviewUrl) {
            URL.revokeObjectURL(pdfPreviewUrl);
            setPdfPreviewUrl(null);
        }
    };

    // Handle ESC key to close modal
    useEffect(() => {
        const handleEscKey = (e) => {
            if (e.key === 'Escape' && modalOpen) {
                closeModal();
            }
        };

        document.addEventListener('keydown', handleEscKey);
        return () => document.removeEventListener('keydown', handleEscKey);
    }, [modalOpen]);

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

    // Auto-hide success message after 3 seconds
    useEffect(() => {
        if (successMessage) {
            const timer = setTimeout(() => setSuccessMessage(''), 3000);
            return () => clearTimeout(timer);
        }
    }, [successMessage]);

    const parseFormData = (data) => {
        if (!data) return null;
        try {
            return typeof data === 'string' ? JSON.parse(data) : data;
        } catch (error) {
            console.error('Error parsing form data:', error);
            return null;
        }
    };

    const getProcurementFormData = (request) => {
        const formData = parseFormData(request.form_data);
        if (!formData) return null;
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

    const isProcurementRequest = (request) => {
        return request.form_type === 'PR' || request.form_type === 'AOQ' || request.form_type === 'RFQ' || request.title === 'Purchase Request';
    };

    const isBudgetRequest = (request) => {
        return request.form_type === 'Budget PCV';
    };

    const isRisRequest = (request) => {
        return request.form_type === 'Supplies RIS';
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

            const canvas = await html2canvas(documentRef.current, {
                scale: 2,
                useCORS: true,
                allowTaint: true,
                backgroundColor: '#ffffff',
                imageTimeout: 10000,
                logging: false,
                removeContainer: true,
            });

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

    useEffect(() => {
        if (!modalOpen || !selectedRequest) return;

        if (isBudgetRequest(selectedRequest)) {
            fetch(`/budget/details/${selectedRequest.id}`)
                .then((res) => res.json())
                .then((data) => {
                    setBudgetDetails(data);
                    if (data?.fund_cluster) {
                        setBudgetApproval((prev) => ({ ...prev, fund_cluster: data.fund_cluster }));
                    }
                    if (head) {
                        setBudgetApproval((prev) => ({
                            ...prev,
                            approved_by_name: `${head.first_name || ''} ${head.last_name || ''}`.trim(),
                        }));
                    }
                })
                .catch(() => setBudgetDetails(null));
            return;
        }

        const formData = parseFormData(selectedRequest.form_data);
        if (!formData) return;

        generatePdfPreview();
    }, [modalOpen, selectedRequest]);

    useEffect(() => {
        pdfUrlRef.current = pdfPreviewUrl;
    }, [pdfPreviewUrl]);

    useEffect(() => {
        return () => {
            if (pdfPreviewUrl) {
                URL.revokeObjectURL(pdfPreviewUrl);
            }
        };
    }, [pdfPreviewUrl]);

    const handleApprove = async () => {
        if (!selectedRequest) return;
        
        setActionLoading(true);
        try {
            const isProcurement = isProcurementRequest(selectedRequest);
            const isBudget = isBudgetRequest(selectedRequest);
            const endpoint = isBudget ? '/budget/approve' : (isProcurement ? '/procurement/approve' : '/request/approve');

            const fallbackHeadName = head ? `${head.first_name || ''} ${head.last_name || ''}`.trim() : '';
            const approvedName = budgetApproval.approved_by_name || fallbackHeadName;
            const fundCluster = budgetApproval.fund_cluster || 'Regular Agency Fund';

            const payload = isBudget
                ? {
                    request_id: selectedRequest.id,
                    approved_by_name: approvedName,
                    fund_cluster: fundCluster,
                    notes: budgetApproval.notes,
                }
                : { request_id: selectedRequest.id };

            if (isBudget && (!approvedName || !fundCluster)) {
                setSuccessMessage('Please fill in Approved By name and Fund Cluster.');
                setActionLoading(false);
                return;
            }
            
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                },
                body: JSON.stringify(payload),
            });

            let data = null;
            try {
                data = await response.json();
            } catch (e) {
                console.error('Failed to parse response:', e);
                data = null;
            }

            console.log('Approval Response:', { status: response.status, data });

            if (response.ok && (data?.success || data === null)) {
                setSuccessMessage('Request approved successfully.');
                setActionLoading(false);
                closeModal();
                setTimeout(() => {
                    window.location.reload();
                }, 2000);
            } else {
                const errorMessage = data?.error || data?.message || `Error approving request (Status: ${response.status})`;
                console.error('Approval Error:', errorMessage);
                setSuccessMessage(errorMessage);
                setActionLoading(false);
            }
        } catch (error) {
            console.error('Error approving request:', error);
            setSuccessMessage('Error approving request: ' + error.message);
            setActionLoading(false);
        }
    };

    const handleReject = async () => {
        if (!selectedRequest) return;
        
        const isProcurement = isProcurementRequest(selectedRequest);
        const isBudget = isBudgetRequest(selectedRequest);
        
        // Require rejection reason for all request types
        const rejectReason = isBudget ? budgetRejectReason : hrRejectReason;
        
        if (!rejectReason.trim()) {
            setSuccessMessage('Decline reason is required. Please provide a reason for rejecting this request.');
            return;
        }

        setActionLoading(true);
        try {
            const endpoint = isBudget ? '/budget/reject' : (isProcurement ? '/procurement/reject' : '/request/reject');

            const payload = {
                request_id: selectedRequest.id,
                reason: rejectReason.trim()
            };
            
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                },
                body: JSON.stringify(payload),
            });

            const data = await response.json();
            
            if (response.ok && (data?.success || data === null)) {
                setSuccessMessage('Request declined successfully.');
                setActionLoading(false);
                closeModal();
                setTimeout(() => {
                    window.location.reload();
                }, 2000);
            } else {
                setSuccessMessage('Error rejecting request');
                setActionLoading(false);
            }
        } catch (error) {
            console.error('Error rejecting request:', error);
            setSuccessMessage('Error rejecting request');
            setActionLoading(false);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    };

    const selectedFormData = selectedRequest ? parseFormData(selectedRequest.form_data) : null;
    const underlineStyle = {
        display: 'inline-block',
        borderBottom: '1px solid #000',
        padding: '0 2px 3px',
        lineHeight: '1.4',
        verticalAlign: 'baseline',
    };

    const handleNavigateToLiquidations = () => {
        window.location.href = '/head/budget/liquidations';
    };

    const handleGenerateBudgetPdf = async () => {
        if (!selectedRequest || !isBudgetRequest(selectedRequest)) return;
        
        setPdfLoading(true);
        try {
            const element = document.getElementById('budget-print-document') || document.getElementById('budget-form-modal');
            if (!element) {
                console.error('Budget form element not found');
                return;
            }

            const canvas = await html2canvas(element, {
                scale: 2,
                logging: false,
                useCORS: true,
                allowTaint: true,
            });

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4',
            });

            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const canvasWidth = canvas.width;
            const canvasHeight = canvas.height;
            const ratio = pdfWidth / canvasWidth;
            const scaledHeight = canvasHeight * ratio;

            let heightLeft = scaledHeight;
            let position = 0;

            pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, scaledHeight);
            heightLeft -= pdfHeight;

            while (heightLeft >= 0) {
                position = heightLeft - scaledHeight;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, scaledHeight);
                heightLeft -= pdfHeight;
            }

            return pdf;
        } catch (error) {
            console.error('Failed to generate PDF:', error);
        } finally {
            setPdfLoading(false);
        }
    };

    const handlePrintBudgetPdf = async () => {
        const pdf = await handleGenerateBudgetPdf();
        if (pdf) {
            const blobUrl = pdf.output('bloburl');
            const printWindow = window.open(blobUrl, '_blank');
            if (printWindow) {
                printWindow.focus();
                printWindow.onload = () => {
                    printWindow.print();
                };
            }
        }
    };

    const handleDownloadBudgetPdf = async () => {
        const pdf = await handleGenerateBudgetPdf();
        if (pdf) {
            pdf.save(`PCV_${selectedRequest?.pcv_no || 'Document'}.pdf`);
        }
    };

    return (
        <>
            <Head title="Requests" />
            
            {/* Success Toast Notification */}
            {successMessage && (
                <div className="fixed top-5 left-1/2 transform -translate-x-1/2 bg-green-200 text-black px-8 py-3 rounded-full font-black uppercase text-sm italic shadow-lg z-[1000]">
                    {successMessage}
                </div>
            )}
            
            <div className="min-h-screen" style={{ backgroundColor: '#091538' }}>
                {/* Header Component */}
                <Header
                    user={head}
                    role="head"
                    accountLabel="Head Account"
                    unreadNotifications={unreadNotifications}
                />

                {/* Main Content Area */}
                <div className="pt-12 px-6 pb-8">
                    <Link href="/head_dashboard" className="flex items-center gap-1 text-sm text-gray-300 hover:text-blue-400 mb-6 transition-colors">
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back to Dashboard</span>
                    </Link>
                    <div className="w-full">
                        {/* White Content Box */}
                        <div className="bg-white rounded-3xl p-8">
                            {/* Table Title */}
                            <h2 className="text-3xl font-black italic text-gray-900 mb-8">REQUESTS TABLE</h2>

                            {/* Tab Buttons */}
                            <div className="flex justify-between items-center gap-4 mb-8">
                                <div className="flex gap-4">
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
                                    <button
                                        onClick={() => { setCurrentTab('rejected'); setCurrentPage(1); }}
                                        className={`px-6 py-3 rounded-full font-bold uppercase tracking-wide transition-all ${
                                            currentTab === 'rejected'
                                                ? 'bg-[#091538] text-white'
                                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                        }`}
                                    >
                                        Rejected ({rejectedRequests.length})
                                    </button>
                                </div>
                                {liquidations && liquidations.length > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => { setCurrentTab('liquidations'); setCurrentPage(1); }}
                                        className={`px-6 py-3 rounded-full font-bold uppercase tracking-wide transition-all cursor-pointer ${
                                            currentTab === 'liquidations'
                                                ? 'bg-[#091538] text-white'
                                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                        }`}
                                    >
                                        Liquidations
                                    </button>
                                )}
                            </div>

                            {/* Table Headers */}
                            <div className="mb-8">
                                <div className="grid grid-cols-6 gap-4 mb-6">
                                    <div className="font-black italic text-gray-900">EMPLOYEE</div>
                                    <div className="font-black italic text-gray-900">TYPE</div>
                                    <div className="font-black italic text-gray-900">DEPARTMENT</div>
                                    <div className="font-black italic text-gray-900">DATE SUBMITTED</div>
                                    <div className="font-black italic text-gray-900">CONTROL NUMBER</div>
                                    <div className="font-black italic text-gray-900">ACTION</div>
                                </div>
                            </div>

                            {/* Table Data with Scrollbar */}
                            <div className="space-y-4 max-h-96 overflow-y-auto border-b border-gray-200 mb-4">
                                {getPaginatedData(allRequests, currentPage).length > 0 ? (
                                    getPaginatedData(allRequests, currentPage).map((row) => (
                                        <div key={row.id} className="grid grid-cols-6 gap-4 py-4 border-b border-gray-300">
                                            <div className="text-gray-700 font-medium">
                                                {currentTab === 'liquidations'
                                                    ? `${row.first_name || ''} ${row.last_name || ''}`.trim()
                                                    : `${row.first_name} ${row.last_name}`}
                                            </div>
                                            <div className="text-gray-700">
                                                {currentTab === 'liquidations' ? 'PCV' : row.form_type}
                                            </div>
                                            <div className="text-gray-700">{row.department}</div>
                                            <div className="text-gray-700">
                                                {currentTab === 'liquidations'
                                                    ? formatDate(row.updated_at)
                                                    : formatDate(row.submitted_at)}
                                            </div>
                                            <div className="text-gray-700 font-semibold">
                                                {currentTab === 'liquidations'
                                                    ? row.pcv_no
                                                    : (isProcurementRequest(row)
                                                        ? (row.pr_number || (row.status === 'approved' ? 'Pending Code' : (row.status === 'pending' ? 'Pending' : 'N/A')))
                                                        : (row.form_type === 'Budget PCV'
                                                            ? (row.status === 'approved' ? (row.pcv_no || 'Pending Code') : (row.status === 'pending' ? 'Pending' : 'N/A'))
                                                            : (row.request_code || (row.status === 'approved' ? 'Pending Code' : (row.status === 'pending' ? 'Pending' : 'N/A')))))}
                                            </div>
                                            <div>
                                                <button 
                                                    onClick={() => openModal(row)}
                                                    className="bg-[#091538] text-white font-bold px-4 py-1 rounded-lg hover:opacity-90 transition"
                                                >
                                                    {currentTab === 'liquidations' ? 'View' : 'View'}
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
                                    {/* Check if this is a Budget PCV */}
                                    {isBudgetRequest(selectedRequest) ? (
                                        <div className="space-y-6" id="budget-form-modal">
                                            <div className="grid grid-cols-2 gap-6">
                                                <div>
                                                    <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Request ID</label>
                                                    <p className="text-lg font-bold text-gray-900 mt-2">#{selectedRequest.id}</p>
                                                </div>
                                                <div>
                                                    <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Status</label>
                                                    <p className={`text-lg font-bold mt-2 px-4 py-2 rounded-full inline-block ${
                                                        selectedRequest.status === 'submitted' ? 'bg-yellow-100 text-yellow-800' :
                                                        selectedRequest.status === 'approved' ? 'bg-green-100 text-green-800' :
                                                        selectedRequest.status === 'liquidated' ? 'bg-blue-100 text-blue-800' :
                                                        'bg-red-100 text-red-800'
                                                    }`}>
                                                        {selectedRequest.status.charAt(0).toUpperCase() + selectedRequest.status.slice(1)}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-6">
                                                <div>
                                                    <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Employee</label>
                                                    <p className="text-lg font-bold text-gray-900 mt-2">{selectedRequest.first_name} {selectedRequest.last_name}</p>
                                                </div>
                                                <div>
                                                    <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Date Submitted</label>
                                                    <p className="text-lg font-bold text-gray-900 mt-2">{formatDate(selectedRequest.submitted_at)}</p>
                                                </div>
                                            </div>


                                            <div className="grid grid-cols-2 gap-6">
                                                <div>
                                                    <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Address</label>
                                                    <p className="text-base text-gray-700 mt-2">{budgetDetails?.address || ''}</p>
                                                </div>
                                                <div>
                                                    <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Name of Immediate Supervisor</label>
                                                    <p className="text-base text-gray-700 mt-2">{budgetDetails?.approved_by_name || '(Name of Immediate Supervisor)'}</p>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-6">
                                                <div>
                                                    <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Department</label>
                                                    <p className="text-base text-gray-700 mt-2">{budgetDetails?.department || 'Budget'}</p>
                                                </div>
                                                <div>
                                                    <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Payee/Office</label>
                                                    <p className="text-base text-gray-700 mt-2">{budgetDetails?.payee_office || ''}</p>
                                                </div>
                                            </div>

                                            <div>
                                                <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Particulars</label>
                                                <div className="mt-2 space-y-2">
                                                    {(budgetDetails?.particulars || []).map((item, idx) => (
                                                        <div key={`part-${idx}`} className="text-sm text-gray-700">
                                                            {item}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>


                                            <div>
                                                <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Amounts</label>
                                                <div className="mt-2 space-y-2">
                                                    {(budgetDetails?.amounts || []).map((amt, idx) => (
                                                        <div key={`amt-${idx}`} className="text-sm text-gray-700">
                                                            {amt}
                                                        </div>
                                                    ))}
                                                </div>
                                                {/* Decline Reason for rejected requests */}
                                                {selectedRequest.status === 'rejected' && budgetDetails?.rejection_reason && (
                                                    <div className="mt-4">
                                                        <label className="text-xs uppercase font-black text-red-500 tracking-widest">Decline Reason</label>
                                                        <p className="text-base text-gray-700 mt-2">{budgetDetails.rejection_reason}</p>
                                                    </div>
                                                )}
                                            </div>

                                            {selectedRequest.status === 'submitted' && (
                                                <div className="space-y-4 border-t border-gray-200 pt-4">
                                                    <div>
                                                        <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Approved By Name</label>
                                                        <input
                                                            type="text"
                                                            value={budgetApproval.approved_by_name}
                                                            onChange={(e) => setBudgetApproval(prev => ({ ...prev, approved_by_name: e.target.value }))}
                                                            className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Fund Cluster</label>
                                                        <select
                                                            value={budgetApproval.fund_cluster}
                                                            onChange={(e) => setBudgetApproval(prev => ({ ...prev, fund_cluster: e.target.value }))}
                                                            className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                                                        >
                                                            <option value="Regular Agency Fund">Regular Agency Fund</option>
                                                        </select>
                                                    </div>
                                                    <div>
                                                        <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Notes</label>
                                                        <textarea
                                                            value={budgetApproval.notes}
                                                            onChange={(e) => setBudgetApproval(prev => ({ ...prev, notes: e.target.value }))}
                                                            className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                                                            rows={3}
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Decline Reason <span className="text-red-500">*</span></label>
                                                        <textarea
                                                            value={budgetRejectReason}
                                                            onChange={(e) => setBudgetRejectReason(e.target.value)}
                                                            className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                                                            rows={2}
                                                            required
                                                        />
                                                    </div>
                                                </div>
                                            )}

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

                                            <div
                                                id="budget-print-document"
                                                style={{
                                                    position: 'absolute',
                                                    left: '-9999px',
                                                    top: '0',
                                                    width: '794px',
                                                    minHeight: '1123px',
                                                    background: '#ffffff',
                                                    color: '#000000',
                                                    border: '2px solid #111827',
                                                    margin: '0 auto',
                                                    padding: '16px',
                                                    fontSize: '12px',
                                                    lineHeight: '1.4',
                                                    fontFamily: 'Times New Roman, Times, serif',
                                                    boxSizing: 'border-box',
                                                }}
                                            >
                                                    <div style={{ border: '2px solid #111827' }}>
                                                        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr' }}>
                                                            <div style={{ padding: '8px', borderRight: '1px solid #111827' }}>
                                                                <div style={{ textAlign: 'center', fontWeight: '700', fontSize: '14px' }}>PETTY CASH VOUCHER</div>
                                                                <div style={{ marginTop: '6px' }}><strong>Entity Name:</strong> {budgetDetails?.entity_name || 'DEPT. OF MIGRANT WORKERS RO X'}</div>
                                                                <div style={{ marginTop: '4px' }}><strong>Fund Cluster:</strong> {budgetDetails?.fund_cluster || 'Regular Agency Fund'}</div>
                                                            </div>
                                                            <div style={{ padding: '8px' }}>
                                                                <div><strong>No.:</strong> {budgetDetails?.pcv_no || selectedRequest.pcv_no || ''}</div>
                                                                <div style={{ marginTop: '6px' }}><strong>Date:</strong> {formatDate(budgetDetails?.pcv_date || selectedRequest.submitted_at)}</div>
                                                            </div>
                                                        </div>

                                                        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', borderTop: '1px solid #111827' }}>
                                                            <div style={{ padding: '8px', borderRight: '1px solid #111827' }}>
                                                                <div><strong>Payee/Office:</strong> {budgetDetails?.payee_office || ''}</div>
                                                                <div style={{ marginTop: '4px' }}><strong>Address:</strong> {budgetDetails?.address || ''}</div>
                                                            </div>
                                                            <div style={{ padding: '8px' }}>
                                                                <div><strong>Responsibility Center Code:</strong></div>
                                                                <div style={{ marginTop: '4px' }}>{budgetDetails?.responsibility_center_code || ''}</div>
                                                            </div>
                                                        </div>

                                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderTop: '1px solid #111827' }}>
                                                            <div style={{ padding: '8px', borderRight: '1px solid #111827' }}>
                                                                <div style={{ fontStyle: 'italic', fontWeight: '700' }}>I. To be filled out upon request</div>
                                                            </div>
                                                            <div style={{ padding: '8px' }}>
                                                                <div style={{ fontStyle: 'italic', fontWeight: '700' }}>II. To be filled out upon liquidation</div>
                                                            </div>
                                                        </div>

                                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderTop: '2px solid #111827' }}>
                                                            <div style={{ borderRight: '1px solid #111827' }}>
                                                                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', borderBottom: '1px solid #111827' }}>
                                                                    <div style={{ padding: '8px', fontWeight: '700', textAlign: 'center' }}>Particulars</div>
                                                                    <div style={{ padding: '8px', fontWeight: '700', textAlign: 'center', borderLeft: '1px solid #111827' }}>Amount</div>
                                                                </div>
                                                                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', minHeight: '30px' }}>
                                                                    <div style={{ padding: '6px 8px' }}>{(budgetDetails?.particulars || [])[0] || ''}</div>
                                                                    <div style={{ padding: '6px 8px', borderLeft: '1px solid #111827', textAlign: 'right' }}>
                                                                        {(budgetDetails?.amounts || [])[0] ? `₱${parseFloat((budgetDetails?.amounts || [])[0]).toFixed(2)}` : ''}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div style={{ padding: '10px' }}>
                                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', rowGap: '8px', columnGap: '12px', alignItems: 'center' }}>
                                                                    <div style={{ fontWeight: '700' }}>Total Amount Granted</div>
                                                                    <div>₱{parseFloat(budgetDetails?.total_amount_granted || 0).toFixed(2)}</div>
                                                                    <div style={{ fontWeight: '700' }}>Total Amount Paid per OR/Invoice No.</div>
                                                                    <div>₱{parseFloat(budgetDetails?.or_invoice_no || 0).toFixed(2)}</div>
                                                                    <div style={{ fontWeight: '700', textAlign: 'center' }}>Amount Refunded/(Reimbursed)</div>
                                                                    <div>₱{parseFloat(budgetDetails?.amount_refunded || 0).toFixed(2)}</div>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderTop: '1px solid #111827' }}>
                                                            <div style={{ padding: '8px', borderRight: '1px solid #111827' }}>
                                                                <div><strong>A</strong> Requested by:</div>
                                                                <div style={{ marginTop: '24px', textAlign: 'center' }}>
                                                                    <div style={{ fontWeight: '700' }}>{budgetDetails?.requested_by_name || ''}</div>
                                                                    <div style={{ fontSize: '11px' }}>Name of Requestor</div>
                                                                </div>
                                                                <div style={{ marginTop: '16px' }}><strong>Approved by:</strong></div>
                                                                <div style={{ marginTop: '24px', textAlign: 'center' }}>
                                                                    <div style={{ fontWeight: '700' }}>{budgetDetails?.approved_by_name || ''}</div>
                                                                    <div style={{ fontSize: '11px' }}>Name of Immediate Supervisor</div>
                                                                </div>
                                                            </div>
                                                            <div style={{ padding: '8px' }}>
                                                                <div><strong>C</strong></div>
                                                                <div style={{ marginTop: '12px' }}>{parseFloat(budgetDetails?.amount_refunded || 0) > 0 ? '☑' : '☐'} Received Refund</div>
                                                                <div style={{ marginTop: '12px' }}>
                                                                    {parseFloat(budgetDetails?.amount_refunded || 0) <= 0 && selectedRequest.status === 'liquidated' ? '☑' : '☐'} Reimbursement Paid
                                                                </div>
                                                                <div style={{ marginTop: '40px', textAlign: 'center' }}>
                                                                    <div style={{ fontWeight: '700' }}>{budgetDetails?.paid_by_name || ''}</div>
                                                                    <div style={{ fontSize: '11px' }}>Petty Cash Custodian</div>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderTop: '1px solid #111827' }}>
                                                            <div style={{ padding: '8px', borderRight: '1px solid #111827' }}>
                                                                <div><strong>B</strong> Paid by:</div>
                                                                <div style={{ marginTop: '28px', textAlign: 'center' }}>
                                                                    <div style={{ fontWeight: '700' }}>{budgetDetails?.paid_by_name || ''}</div>
                                                                    <div style={{ fontSize: '11px' }}>Petty Cash Custodian</div>
                                                                </div>
                                                                <div style={{ marginTop: '18px' }}><strong>Cash Received by:</strong></div>
                                                                <div style={{ marginTop: '20px', textAlign: 'center' }}>
                                                                    <div style={{ fontWeight: '700', marginBottom: '4px' }}>{budgetDetails?.payee_name || budgetDetails?.cash_received_by || ''}</div>
                                                                    <div style={{ borderTop: '1px solid #111827', margin: '0 60px' }}></div>
                                                                    <div style={{ fontSize: '11px', marginTop: '4px' }}>Payee</div>
                                                                </div>
                                                                <div style={{ marginTop: '10px' }}><strong>Date:</strong> {formatDate(budgetDetails?.payee_date)}</div>
                                                            </div>
                                                            <div style={{ padding: '8px' }}>
                                                                <div><strong>D</strong></div>
                                                                <div style={{ marginTop: '12px' }}>{selectedRequest.status === 'liquidated' ? '☑' : '☐'} Liquidation Submitted</div>
                                                                <div style={{ marginTop: '12px' }}>{selectedRequest.status === 'liquidated' ? '☑' : '☐'} Reimbursement Received by:</div>
                                                                <div style={{ marginTop: '20px', textAlign: 'center' }}>
                                                                    <div style={{ fontWeight: '700', marginBottom: '4px' }}>{budgetDetails?.payee_name || budgetDetails?.cash_received_by || ''}</div>
                                                                    <div style={{ borderTop: '1px solid #111827', margin: '0 60px' }}></div>
                                                                    <div style={{ fontSize: '11px', marginTop: '4px' }}>Payee</div>
                                                                </div>
                                                                <div style={{ marginTop: '10px' }}><strong>Date:</strong> {formatDate(budgetDetails?.payee_date)}</div>
                                                            </div>
                                                        </div>
                                                    </div>
                                            </div>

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
                                                        onClick={handlePrintBudgetPdf}
                                                        className="flex-1 bg-blue-600 text-white font-black py-3 rounded-lg hover:bg-blue-700 transition-all uppercase tracking-widest disabled:opacity-50"
                                                        disabled={pdfLoading}
                                                    >
                                                        {pdfLoading ? 'Generating...' : 'Print PDF'}
                                                    </button>
                                                    <button
                                                        onClick={handleDownloadBudgetPdf}
                                                        className="flex-1 bg-green-600 text-white font-black py-3 rounded-lg hover:bg-green-700 transition-all uppercase tracking-widest disabled:opacity-50"
                                                        disabled={pdfLoading}
                                                    >
                                                        {pdfLoading ? 'Generating...' : 'Download PDF'}
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    ) : isRisRequest(selectedRequest) && currentTab === 'approved' ? (
                                        // RIS Official Form Display - Compact A4 Layout
                                        <div className="bg-white rounded-lg overflow-hidden flex flex-col max-h-[90vh]">
                                            {/* Header Bar */}
                                            <div className="bg-[#091538] text-white px-8 py-4 flex justify-between items-center">
                                                <h2 className="text-xl font-black uppercase tracking-widest">REQUISITION AND ISSUE SLIP</h2>
                                                <button
                                                    onClick={() => setShowModal(false)}
                                                    className="p-2 hover:bg-[#0d1f47] rounded-full transition-colors"
                                                >
                                                    ✕
                                                </button>
                                            </div>

                                            {/* Document Content - A4 Sheet Size */}
                                            <div className="overflow-y-auto flex-1">
                                                <div ref={documentRef} className="bg-white mx-auto" style={{ width: '210mm', minHeight: '297mm', height: '297mm', padding: '6mm', fontSize: '8px', lineHeight: '1', fontFamily: 'Arial, sans-serif', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}>
                                                    {/* Page Title */}
                                                    <div style={{ textAlign: 'center', marginBottom: '2px', flexShrink: 0 }}>
                                                        <h3 style={{ fontWeight: 'bold', fontSize: '10px', margin: '0' }}>REQUISITION AND ISSUE SLIP</h3>
                                                    </div>

                                                    {/* Entity and Basic Info - Compact */}
                                                    <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '2px', flexShrink: 0 }}>
                                                        <tbody>
                                                            <tr>
                                                                <td style={{ border: '1px solid black', padding: '1px', width: '50%', fontSize: '7px', height: '16px' }}>
                                                                    <span style={{ fontWeight: 'bold' }}>Entity Name:</span> {selectedRequest.entity_name}
                                                                </td>
                                                                <td style={{ border: '1px solid black', padding: '1px', width: '50%', fontSize: '7px', height: '16px' }}>
                                                                    <span style={{ fontWeight: 'bold' }}>Fund Cluster:</span> {selectedRequest.fund_cluster}
                                                                </td>
                                                            </tr>
                                                            <tr>
                                                                <td style={{ border: '1px solid black', padding: '1px', fontSize: '7px', height: '14px' }}>
                                                                    <span style={{ fontWeight: 'bold' }}>Division:</span> {selectedRequest.division}
                                                                </td>
                                                                <td style={{ border: '1px solid black', padding: '1px', fontSize: '7px', height: '14px' }}>
                                                                    <span style={{ fontWeight: 'bold' }}>RC Code:</span> {selectedRequest.responsibility_center_code}
                                                                </td>
                                                            </tr>
                                                            <tr>
                                                                <td style={{ border: '1px solid black', padding: '1px', colSpan: 2, fontSize: '7px', height: '14px' }}>
                                                                    <span style={{ fontWeight: 'bold' }}>Office:</span> {selectedRequest.office}
                                                                </td>
                                                            </tr>
                                                        </tbody>
                                                    </table>

                                                    {/* Requisition Table - Compact with many rows */}
                                                    <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '2px', border: '1px solid black', fontSize: '7px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                                        <thead style={{ flexShrink: 0 }}>
                                                            <tr style={{ backgroundColor: '#d3d3d3', height: '14px' }}>
                                                                <th style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontWeight: 'bold', width: '8%', fontSize: '6px' }}>Stock No.</th>
                                                                <th style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontWeight: 'bold', width: '6%', fontSize: '6px' }}>Unit</th>
                                                                <th style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontWeight: 'bold', width: '28%', fontSize: '6px' }}>Description</th>
                                                                <th style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontWeight: 'bold', width: '8%', fontSize: '6px' }}>Qty</th>
                                                                <th colSpan="2" style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontWeight: 'bold', width: '20%', fontSize: '6px' }}>Stock Available?</th>
                                                                <th style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontWeight: 'bold', width: '8%', fontSize: '6px' }}>Issue Qty</th>
                                                                <th style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontWeight: 'bold', width: '16%', fontSize: '6px' }}>Remarks</th>
                                                            </tr>
                                                            <tr style={{ height: '12px' }}>
                                                                <th colSpan="4" style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontSize: '6px', fontWeight: 'bold' }}>Requisition</th>
                                                                <th style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontSize: '6px' }}>Yes</th>
                                                                <th style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontSize: '6px' }}>No</th>
                                                                <th colSpan="2" style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontSize: '6px', fontWeight: 'bold' }}>Issue</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
                                                            {selectedRequest.items && selectedRequest.items.length > 0 ? (
                                                                selectedRequest.items.map((item, idx) => (
                                                                    <tr key={idx} style={{ display: 'table', width: '100%', height: '11px' }}>
                                                                        <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontSize: '7px', width: '8%', height: '11px', overflow: 'hidden' }}>
                                                                            {item.stock_no || ''}
                                                                        </td>
                                                                        <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontSize: '7px', width: '6%', height: '11px' }}>
                                                                            {item.unit || ''}
                                                                        </td>
                                                                        <td style={{ border: '1px solid black', padding: '0px', paddingLeft: '2px', fontSize: '7px', width: '28%', height: '11px', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                                                                            {item.item_name || item.name || item.description || ''}
                                                                        </td>
                                                                        <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontSize: '7px', width: '8%', height: '11px' }}>
                                                                            {item.quantity || ''}
                                                                        </td>
                                                                        <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontSize: '7px', width: '10%', height: '11px' }}>
                                                                            {item.stock_available === 'Yes' ? '✓' : ''}
                                                                        </td>
                                                                        <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontSize: '7px', width: '10%', height: '11px' }}>
                                                                            {item.stock_available === 'No' ? '✓' : ''}
                                                                        </td>
                                                                        <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontSize: '7px', width: '8%', height: '11px' }}>
                                                                            {item.issue_quantity || ''}
                                                                        </td>
                                                                        <td style={{ border: '1px solid black', padding: '0px', paddingLeft: '2px', fontSize: '7px', width: '16%', height: '11px', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                                                                            {item.remarks || ''}
                                                                        </td>
                                                                    </tr>
                                                                ))
                                                            ) : (
                                                                // 25 empty rows to fill page
                                                                Array.from({ length: 25 }).map((_, idx) => (
                                                                    <tr key={`empty-${idx}`} style={{ display: 'table', width: '100%', height: '11px' }}>
                                                                        <td style={{ border: '1px solid black', padding: '0px', height: '11px', width: '8%' }}></td>
                                                                        <td style={{ border: '1px solid black', padding: '0px', width: '6%' }}></td>
                                                                        <td style={{ border: '1px solid black', padding: '0px', width: '28%' }}></td>
                                                                        <td style={{ border: '1px solid black', padding: '0px', width: '8%' }}></td>
                                                                        <td style={{ border: '1px solid black', padding: '0px', width: '10%' }}></td>
                                                                        <td style={{ border: '1px solid black', padding: '0px', width: '10%' }}></td>
                                                                        <td style={{ border: '1px solid black', padding: '0px', width: '8%' }}></td>
                                                                        <td style={{ border: '1px solid black', padding: '0px', width: '16%' }}></td>
                                                                    </tr>
                                                                ))
                                                            )}
                                                        </tbody>
                                                    </table>

                                                    {/* Purpose Section - Minimal */}
                                                    <div style={{ marginBottom: '2px', border: '1px solid black', padding: '1px', minHeight: '20px', flexShrink: 0, fontSize: '7px', overflow: 'hidden' }}>
                                                        <span style={{ fontWeight: 'bold' }}>Purpose:</span>
                                                        <div style={{ fontSize: '7px', margin: '0', minHeight: '12px', overflow: 'hidden', whiteSpace: 'pre-wrap', wordWrap: 'break-word' }}>{selectedRequest.purpose}</div>
                                                    </div>

                                                    {/* Signature Section - Official Format */}
                                                    <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid black', fontSize: '6px', flexShrink: 0 }}>
                                                        <tbody>
                                                            <tr style={{ height: '14px' }}>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontWeight: 'bold', width: '25%', fontSize: '6px' }}>Requested by:</td>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontWeight: 'bold', width: '25%', fontSize: '6px' }}>Approved by:</td>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontWeight: 'bold', width: '25%', fontSize: '6px' }}>Issued by:</td>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontWeight: 'bold', width: '25%', fontSize: '6px' }}>Received by:</td>
                                                            </tr>
                                                            <tr style={{ height: '20px' }}>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center' }}></td>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center' }}></td>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center' }}></td>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center' }}></td>
                                                            </tr>
                                                            <tr style={{ height: '12px' }}>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontSize: '6px' }}>Signature:</td>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontSize: '6px' }}>Signature:</td>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontSize: '6px' }}>Signature:</td>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontSize: '6px' }}>Signature:</td>
                                                            </tr>
                                                            <tr style={{ height: '14px' }}>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center' }}></td>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center' }}></td>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center' }}></td>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center' }}></td>
                                                            </tr>
                                                            <tr style={{ height: '11px' }}>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontSize: '6px' }}>P. Name:</td>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontSize: '6px' }}>P. Name:</td>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontSize: '6px' }}>P. Name:</td>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontSize: '6px' }}>P. Name:</td>
                                                            </tr>
                                                            <tr style={{ height: '12px' }}>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center' }}></td>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center' }}></td>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center' }}></td>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center' }}></td>
                                                            </tr>
                                                            <tr style={{ height: '11px' }}>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontSize: '6px' }}>Designation:</td>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontSize: '6px' }}>Designation:</td>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontSize: '6px' }}>Designation:</td>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontSize: '6px' }}>Designation:</td>
                                                            </tr>
                                                            <tr style={{ height: '12px' }}>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center' }}></td>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center' }}></td>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center' }}></td>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center' }}></td>
                                                            </tr>
                                                            <tr style={{ height: '11px' }}>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontSize: '6px' }}>Date:</td>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontSize: '6px' }}>Date:</td>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontSize: '6px' }}>Date:</td>
                                                                <td style={{ border: '1px solid black', padding: '0px', textAlign: 'center', fontSize: '6px' }}>Date:</td>
                                                            </tr>
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </div>

                                            {/* Action Buttons for Approved RIS Requests */}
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
                                                        download={pdfPreviewUrl ? `ris-${selectedRequest.id}.pdf` : undefined}
                                                        className={`flex-1 text-center font-black py-3 rounded-lg uppercase tracking-widest transition-all text-sm ${pdfPreviewUrl ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-green-300 text-white'} ${pdfLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                        onClick={async (e) => {
                                                            if (!pdfPreviewUrl && !pdfLoading) {
                                                                e.preventDefault();
                                                                setPdfLoading(true);
                                                                const url = await generatePdfPreview();
                                                                setPdfLoading(false);
                                                                if (url) {
                                                                    const link = document.createElement('a');
                                                                    link.href = url;
                                                                    link.download = `ris-${selectedRequest.id}.pdf`;
                                                                    document.body.appendChild(link);
                                                                    link.click();
                                                                    link.remove();
                                                                }
                                                            }
                                                        }}
                                                    >
                                                        {pdfLoading ? 'Generating...' : 'Download PDF'}
                                                    </a>
                                                </div>
                                            </div>
                                        </div>
                                    
                                    ) : isProcurementRequest(selectedRequest) ? (
                                        // Procurement Request Display
                                        (() => {
                                            const procurementData = getProcurementFormData(selectedRequest);
                                            return (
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
                                                                'bg-purple-100 text-purple-800'
                                                            }`}>
                                                                {selectedRequest.status.charAt(0).toUpperCase() + selectedRequest.status.slice(1)}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    {/* Employee Info */}
                                                    <div className="grid grid-cols-2 gap-6">
                                                        <div>
                                                            <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Employee</label>
                                                            <p className="text-lg font-bold text-gray-900 mt-2">{selectedRequest.first_name} {selectedRequest.last_name}</p>
                                                        </div>
                                                        <div>
                                                            <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Date</label>
                                                            <p className="text-lg font-bold text-gray-900 mt-2">{procurementData?.request_date || ''}</p>
                                                        </div>
                                                    </div>

                                                    <div className="grid grid-cols-2 gap-6">
                                                        <div>
                                                            <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Department</label>
                                                            <p className="text-lg font-bold text-gray-900 mt-2">{procurementData?.department || ''}</p>
                                                        </div>
                                                        <div>
                                                            <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Section</label>
                                                            <p className="text-lg font-bold text-gray-900 mt-2">{procurementData?.section || ''}</p>
                                                        </div>
                                                    </div>

                                                    <div>
                                                        <label className="text-xs uppercase font-black text-gray-500 tracking-widest">PR Number</label>
                                                        <p className="text-lg font-bold text-gray-900 mt-2">{selectedRequest.pr_number || 'Pending'}</p>
                                                    </div>

                                                    {/* Purpose */}
                                                    <div>
                                                        <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Purpose</label>
                                                        <p className="text-base text-gray-700 mt-2 leading-relaxed bg-gray-50 p-4 rounded-lg">{procurementData?.purpose || ''}</p>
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
                                                                        <th className="border border-gray-300 p-3 text-left">Qty</th>
                                                                        <th className="border border-gray-300 p-3 text-left">Unit Cost</th>
                                                                        <th className="border border-gray-300 p-3 text-left">Total</th>
                                                                    </tr>
                                                                </thead>
                                                                <tbody>
                                                                    {procurementData?.items?.map((item, idx) => (
                                                                        <tr key={idx}>
                                                                            <td className="border border-gray-300 p-3">{item.stockNo}</td>
                                                                            <td className="border border-gray-300 p-3">{item.unit}</td>
                                                                            <td className="border border-gray-300 p-3">{item.description}</td>
                                                                            <td className="border border-gray-300 p-3">{item.quantity}</td>
                                                                            <td className="border border-gray-300 p-3">{item.unitCost}</td>
                                                                            <td className="border border-gray-300 p-3">{item.totalCost}</td>
                                                                        </tr>
                                                                    ))}
                                                                </tbody>
                                                            </table>
                                                        </div>
                                                    </div>

                                                    {/* Action Buttons for Procurement */}
                                                    {selectedRequest.status === 'pending' && (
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
                                                    {selectedRequest.status === 'approved' && (
                                                        <div className="flex flex-col gap-4 pt-6 border-t border-gray-200">
                                                            <div className="flex gap-4">
                                                                <button 
                                                                    onClick={closeModal}
                                                                    className="flex-1 bg-[#091538] text-white font-black py-3 rounded-lg hover:opacity-90 transition-all uppercase tracking-widest"
                                                                >
                                                                    Close
                                                                </button>
                                                                {isBudgetRequest(selectedRequest) && (
                                                                    <Link
                                                                        href={`/employee/budget/request/${selectedRequest.id}`}
                                                                        className="flex-1 bg-blue-600 text-white font-black py-3 rounded-lg hover:bg-blue-700 transition-all uppercase tracking-widest text-center"
                                                                    >
                                                                        View Full Form
                                                                    </Link>
                                                                )}
                                                                <button
                                                                    type="button"
                                                                    onClick={handlePrintPdf}
                                                                    className="flex-1 bg-gray-600 text-white font-black py-3 rounded-lg hover:bg-gray-700 transition-all uppercase tracking-widest"
                                                                >
                                                                    Print PDF
                                                                </button>
                                                                <a
                                                                    href={pdfPreviewUrl || '#'}
                                                                    download={pdfPreviewUrl ? `pr-${selectedRequest.id}.pdf` : undefined}
                                                                    className={`flex-1 text-center font-black py-3 rounded-lg uppercase tracking-widest transition-all ${pdfPreviewUrl ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-green-300 text-white'} ${pdfLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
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
                                                                                link.download = `pr-${selectedRequest.id}.pdf`;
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
                                                                <p className="text-xs text-gray-500">Generate the PDF preview first to enable download/print.</p>
                                                            )}
                                                        </div>
                                                    )}
                                                    {selectedRequest.status === 'rejected' && (
                                                        <div className="flex gap-4 pt-6 border-t border-gray-200">
                                                            <button 
                                                                onClick={closeModal}
                                                                className="flex-1 bg-[#091538] text-white font-black py-3 rounded-lg hover:opacity-90 transition-all uppercase tracking-widest"
                                                            >
                                                                Close
                                                            </button>
                                                            <div className="flex-1 bg-red-100 text-red-800 font-black py-3 rounded-lg uppercase tracking-widest flex items-center justify-center">
                                                                Rejected - No Actions Available
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })()
                                    ) : (
                                        // HR Request Display (original)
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
                                                    selectedRequest.status === 'liquidated' ? 'bg-blue-100 text-blue-800' :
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

                                        {/* Filled-out Document Preview */}
                                        {selectedFormData ? (
                                            <div className="bg-gray-100 p-4 rounded-lg overflow-y-auto flex items-center justify-center">
                                                <div ref={documentRef} className="bg-white p-6" style={{ width: '8.5in', minHeight: '11in', fontSize: '11px', lineHeight: '1.4' }}>
                                                    {/* Header with Logos */}
                                                    <div className="flex items-center gap-2 mb-3">
                                                        <img src="/images/tnf.png" alt="Logo 1" style={{ height: '55px', width: '55px', objectFit: 'contain' }} />
                                                        <img src="/images/bp.png" alt="Logo 2" style={{ height: '45px', width: '45px', objectFit: 'contain' }} />
                                                    </div>

                                                    {/* Document Title */}
                                                    <div className="text-right mb-1" style={{ fontSize: '10px' }}>
                                                        <p className="font-semibold">{selectedRequest.request_code || 'DMW-HRMO-PERSONNEL-A-RQST-25-01-000_'}</p>
                                                    </div>
                                                    <div className="text-center mb-1">
                                                        <h3 className="font-bold">DOCUMENT REQUEST FORM</h3>
                                                    </div>
                                                    <div className="text-right mb-4" style={{ fontSize: '10px' }}>
                                                        <p>Date: <span style={{ ...underlineStyle, minWidth: '80px', textAlign: 'center', marginLeft: '5px' }}>{selectedFormData.date || ''}</span></p>
                                                    </div>

                                                    {/* Header Info */}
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
                                                                <input type="checkbox" checked={selectedFormData.documents?.serviceRecord || false} readOnly style={{ width: '12px', height: '12px' }} />
                                                                <span>Service Record</span>
                                                            </div>
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <input type="checkbox" checked={selectedFormData.documents?.certificateOfEmployment || false} readOnly style={{ width: '12px', height: '12px' }} />
                                                                <span>Certificate of Employment</span>
                                                            </div>
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <input type="checkbox" checked={selectedFormData.documents?.certificateOfLeaveWithoutPay || false} readOnly style={{ width: '12px', height: '12px' }} />
                                                                <span>Certificate of Leave without Pay</span>
                                                            </div>
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <input type="checkbox" checked={selectedFormData.documents?.certificateOfLeaveCredits || false} readOnly style={{ width: '12px', height: '12px' }} />
                                                                <span>Certificate of Leave Credits</span>
                                                            </div>
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <input type="checkbox" checked={selectedFormData.documents?.clearanceCertificate || false} readOnly style={{ width: '12px', height: '12px' }} />
                                                                <span>Duly Accomplished Office Clearance Certificate Form</span>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <input type="checkbox" checked={!!selectedFormData.documents?.othersSpecify} readOnly style={{ width: '12px', height: '12px' }} />
                                                                <span>Others (please specify): <span style={{ ...underlineStyle, minWidth: '140px', marginLeft: '5px' }}>{selectedFormData.documents?.othersSpecify || ''}</span></span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Purpose */}
                                                    <div className="mb-3" style={{ fontSize: '10px' }}>
                                                        <p>Purpose: <span style={{ ...underlineStyle, minWidth: '300px', marginLeft: '5px' }}>{selectedFormData.purpose || ''}</span></p>
                                                    </div>

                                                    {/* Additional Information */}
                                                    <div className="mb-3">
                                                        <p className="mb-1" style={{ fontSize: '10px' }}>Additional Information (if requested):</p>
                                                        <div className="ml-4" style={{ fontSize: '9px' }}>
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <input type="checkbox" checked={selectedFormData.additionalInfo?.salaryCost || false} readOnly style={{ width: '12px', height: '12px' }} />
                                                                <span>Salary/Cost of Service</span>
                                                            </div>
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <input type="checkbox" checked={selectedFormData.additionalInfo?.serviceGaps || false} readOnly style={{ width: '12px', height: '12px' }} />
                                                                <span>Service/Contract Gaps (if any)</span>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <input type="checkbox" checked={!!selectedFormData.additionalInfo?.othersSpecify} readOnly style={{ width: '12px', height: '12px' }} />
                                                                <span>Others (please specify): <span style={{ ...underlineStyle, minWidth: '140px', marginLeft: '5px' }}>{selectedFormData.additionalInfo?.othersSpecify || ''}</span></span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Contact and Signature */}
                                                    <div className="mb-4" style={{ fontSize: '10px' }}>
                                                        <div className="flex justify-between items-start">
                                                            <div>
                                                                <p>Contact no.: <span style={{ ...underlineStyle, minWidth: '80px', marginLeft: '5px' }}>{selectedFormData.contactNo || ''}</span></p>
                                                            </div>
                                                            <div className="text-center" style={{ width: '200px' }}>
                                                                {selectedRequest.e_signature && (
                                                                    <div className="mb-1" style={{ height: '50px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                                        <img 
                                                                            src={selectedRequest.e_signature.startsWith('http') || selectedRequest.e_signature.startsWith('/') ? selectedRequest.e_signature : `/${selectedRequest.e_signature}`} 
                                                                            alt="Signature" 
                                                                            style={{ width: '160px', height: '45px', objectFit: 'contain' }}
                                                                        />
                                                                    </div>
                                                                )}
                                                                <p style={{ ...underlineStyle, minWidth: '140px', display: 'block', marginBottom: '2px' }}>{selectedFormData.signatureName || ''}</p>
                                                                <p style={{ fontSize: '9px' }}>Signature over Printed Name</p>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Separator */}
                                                    <div className="my-2">
                                                        <div style={{ borderBottom: '1px solid #000' }}></div>
                                                    </div>

                                                    {/* Validation Section */}
                                                    <div className="mb-3">
                                                        <p className="font-bold text-center mb-2" style={{ fontSize: '9px' }}>PLEASE FILL-OUT COMPLETELY FOR VALIDATION PURPOSES.</p>
                                                        
                                                        <div style={{ fontSize: '9px' }}>
                                                            <div className="mb-2">
                                                                <p className="mb-1">NAME:</p>
                                                                <div className="flex gap-2">
                                                                    <div className="flex-1 text-center">
                                                                        <p style={{ ...underlineStyle, fontSize: '8px', width: '100%' }}>{selectedFormData.firstName || ''}</p>
                                                                        <p style={{ fontSize: '7px', marginTop: '2px' }}>(FIRST NAME)</p>
                                                                    </div>
                                                                    <div className="flex-1 text-center">
                                                                        <p style={{ ...underlineStyle, fontSize: '8px', width: '100%' }}>{selectedFormData.middleName || ''}</p>
                                                                        <p style={{ fontSize: '7px', marginTop: '2px' }}>(MIDDLE NAME)</p>
                                                                    </div>
                                                                    <div className="flex-1 text-center">
                                                                        <p style={{ ...underlineStyle, fontSize: '8px', width: '100%' }}>{selectedFormData.familyName || ''}</p>
                                                                        <p style={{ fontSize: '7px', marginTop: '2px' }}>(FAMILY NAME)</p>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            <div className="flex gap-3 mb-2">
                                                                <div className="flex-1">
                                                                    <p>DATE OF BIRTH: <span style={{ ...underlineStyle, minWidth: '100px', marginLeft: '5px' }}>{selectedFormData.dateOfBirth || ''}</span></p>
                                                                </div>
                                                                <div className="flex-1">
                                                                    <p>PLACE OF BIRTH: <span style={{ ...underlineStyle, minWidth: '100px', marginLeft: '5px' }}>{selectedFormData.placeOfBirth || ''}</span></p>
                                                                </div>
                                                            </div>

                                                            <div className="mb-2">
                                                                <p>EMAIL ADDRESS: <span style={{ ...underlineStyle, minWidth: '200px', marginLeft: '5px' }}>{selectedFormData.emailAddress || ''}</span></p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="bg-yellow-50 p-4 rounded-lg">
                                                <p className="text-xs uppercase font-black text-yellow-700 tracking-widest">No Form Data</p>
                                                <p className="text-sm text-yellow-700 mt-2">This request does not include a filled-out document.</p>
                                            </div>
                                        )}

                                        {/* Action Buttons for HR Requests */}
                                        {selectedRequest.status === 'pending' && (
                                            <div className="space-y-4 border-t border-gray-200 pt-6">
                                                <div>
                                                    <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Decline Reason <span className="text-red-500">*</span></label>
                                                    <textarea
                                                        value={hrRejectReason}
                                                        onChange={(e) => setHrRejectReason(e.target.value)}
                                                        placeholder="Provide a reason for declining this request (minimum 10 characters)..."
                                                        className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                                                        rows={3}
                                                        required
                                                    />
                                                </div>
                                                <div className="flex gap-4">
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
                                            </div>
                                        )}
                                        {selectedRequest.status === 'approved' && (
                                            <div className="flex flex-col gap-4 pt-6 border-t border-gray-200">
                                                <div className="flex gap-4">
                                                    <button 
                                                        onClick={closeModal}
                                                        className="flex-1 bg-[#091538] text-white font-black py-3 rounded-lg hover:opacity-90 transition-all uppercase tracking-widest"
                                                    >
                                                        Close
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={handlePrintPdf}
                                                        className="flex-1 bg-gray-600 text-white font-black py-3 rounded-lg hover:bg-gray-700 transition-all uppercase tracking-widest"
                                                    >
                                                        Print PDF
                                                    </button>
                                                    <a
                                                        href={pdfPreviewUrl || '#'}
                                                        download={pdfPreviewUrl ? `request-${selectedRequest.id}.pdf` : undefined}
                                                        className={`flex-1 text-center font-black py-3 rounded-lg uppercase tracking-widest transition-all ${pdfPreviewUrl ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-green-300 text-white'} ${pdfLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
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
                                                    <p className="text-xs text-gray-500">Generate the PDF preview first to enable download/print.</p>
                                                )}
                                            </div>
                                        )}
                                        {selectedRequest.status === 'rejected' && (
                                            <div className="space-y-4 border-t border-gray-200 pt-6">
                                                {selectedRequest.rejection_reason && (
                                                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                                        <label className="text-xs uppercase font-black text-red-700 tracking-widest">Reason for Decline</label>
                                                        <p className="text-sm text-red-700 mt-2 leading-relaxed">{selectedRequest.rejection_reason}</p>
                                                    </div>
                                                )}
                                                <div className="flex gap-4">
                                                    <button 
                                                        onClick={closeModal}
                                                        className="flex-1 bg-[#091538] text-white font-black py-3 rounded-lg hover:opacity-90 transition-all uppercase tracking-widest"
                                                    >
                                                        Close
                                                    </button>
                                                    <div className="flex-1 bg-red-100 text-red-800 font-black py-3 rounded-lg uppercase tracking-widest flex items-center justify-center">
                                                        Rejected - No Actions Available
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
