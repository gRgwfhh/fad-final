import React, { useState, useEffect, useRef } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import Header from '../Components/Header';
import PcvLiquidationDocument from '../Components/PcvLiquidationDocument';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function RequestsPage({ head, pendingRequests = [], approvedRequests = [], rejectedRequests = [], liquidations = [], unreadNotifications = 0 }) {
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [currentTab, setCurrentTab] = useState('pending');
    const [currentPage, setCurrentPage] = useState(1);
    const [procurementTypeFilter, setProcurementTypeFilter] = useState('all');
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
    const normalizedHeadDepartment = String(head?.department || '').toLowerCase();
    const isHrHead = normalizedHeadDepartment === 'hr' || normalizedHeadDepartment.includes('human resource');
    const isProcurementHead = normalizedHeadDepartment.includes('procurement') || normalizedHeadDepartment.includes('supplies');
    const canViewLiquidations = normalizedHeadDepartment === 'budget' || normalizedHeadDepartment === 'budgeting';
    const formatDepartmentName = (department) => (
        String(department || '').toLowerCase() === 'budgeting' ? 'Budget' : department
    );

    const getProcurementRequestType = (request) => {
        const formType = String(request?.form_type || '').toUpperCase();
        return formType === 'RFQ' ? 'RFQ' : 'PR';
    };

    const isProcurementTypeMatch = (request) => {
        if (!isProcurementHead || currentTab === 'liquidations' || procurementTypeFilter === 'all') {
            return true;
        }

        return getProcurementRequestType(request) === procurementTypeFilter;
    };

    const tabRequests = currentTab === 'pending'
        ? pendingRequests
        : currentTab === 'approved'
            ? approvedRequests
            : currentTab === 'rejected'
                ? rejectedRequests
                : currentTab === 'liquidations' && canViewLiquidations
                    ? liquidations
                    : pendingRequests;

    const allRequests = tabRequests.filter(isProcurementTypeMatch);

    const getCountByFilter = (requests) => requests.filter((request) => {
        if (!isProcurementHead || procurementTypeFilter === 'all') {
            return true;
        }

        return getProcurementRequestType(request) === procurementTypeFilter;
    }).length;

    const pendingCount = getCountByFilter(pendingRequests);
    const approvedCount = getCountByFilter(approvedRequests);
    const rejectedCount = getCountByFilter(rejectedRequests);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const requestIdParam = params.get('request_id');
        const requestedTab = params.get('tab');
        const notificationType = (params.get('notification_type') || '').toLowerCase();

        const cleanupNotificationQuery = () => {
            if (typeof window === 'undefined') return;
            const nextParams = new URLSearchParams(window.location.search);
            nextParams.delete('request_id');
            nextParams.delete('notification_type');
            const next = `${window.location.pathname}${nextParams.toString() ? `?${nextParams.toString()}` : ''}`;
            window.history.replaceState({}, '', next);
        };

        if (!requestIdParam) return;

        const requestId = Number(requestIdParam);
        if (Number.isNaN(requestId)) return;

        if (
            requestedTab === 'pending' ||
            requestedTab === 'approved' ||
            requestedTab === 'rejected' ||
            (requestedTab === 'liquidations' && canViewLiquidations)
        ) {
            setCurrentTab(requestedTab);
        }

        const isBudgetNotification = notificationType.includes('budget') || notificationType.includes('pcv');

        const matchesRequestId = (req) => {
            const rowId = req?.id;
            const altId = req?.request_id;

            return (
                String(rowId) === requestIdParam ||
                String(altId) === requestIdParam ||
                Number(rowId) === requestId ||
                Number(altId) === requestId
            );
        };

        const isBudgetPcvRow = (req) => {
            const formType = String(req?.form_type || '').toLowerCase();
            const department = String(req?.department || '').toLowerCase();
            return formType.includes('budget') || formType.includes('pcv') || department.includes('budget');
        };

        const prioritizedBudgetPendingMatch = pendingRequests.find((req) => matchesRequestId(req) && isBudgetPcvRow(req));
        const genericPendingMatch = pendingRequests.find((req) => matchesRequestId(req));

        const pendingMatch = isBudgetNotification
            ? (prioritizedBudgetPendingMatch || genericPendingMatch)
            : genericPendingMatch;

        const prioritizedBudgetApprovedMatch = approvedRequests.find((req) => matchesRequestId(req) && isBudgetPcvRow(req));
        const genericApprovedMatch = approvedRequests.find((req) => matchesRequestId(req));
        const approvedMatch = isBudgetNotification
            ? (prioritizedBudgetApprovedMatch || genericApprovedMatch)
            : genericApprovedMatch;

        const prioritizedBudgetLiquidationMatch = liquidations.find((req) => matchesRequestId(req) && isBudgetPcvRow(req));
        const genericLiquidationMatch = liquidations.find((req) => matchesRequestId(req));
        const liquidationMatch = isBudgetNotification
            ? (prioritizedBudgetLiquidationMatch || genericLiquidationMatch)
            : genericLiquidationMatch;

        if (requestedTab === 'liquidations' && canViewLiquidations && liquidationMatch) {
            setCurrentTab('liquidations');
            openModal(liquidationMatch);
            cleanupNotificationQuery();
            return;
        } else if (pendingMatch) {
            setCurrentTab('pending');
            openModal(pendingMatch);
            cleanupNotificationQuery();
        } else if (requestedTab === 'pending') {
            const fallbackPending = isBudgetNotification
                ? pendingRequests.find((req) => isBudgetPcvRow(req))
                : pendingRequests[0];

            if (fallbackPending) {
                setCurrentTab('pending');
                openModal(fallbackPending);
                cleanupNotificationQuery();
            }

            return;
        } else if (approvedMatch) {
            setCurrentTab('approved');
            openModal(approvedMatch);
            cleanupNotificationQuery();
        } else if (requestedTab === 'liquidations' && canViewLiquidations) {
            const fallbackLiquidation = isBudgetNotification
                ? liquidations.find((req) => isBudgetPcvRow(req))
                : liquidations[0];

            if (fallbackLiquidation) {
                setCurrentTab('liquidations');
                openModal(fallbackLiquidation);
                cleanupNotificationQuery();
            }
        }
    }, [pendingRequests, approvedRequests, liquidations, canViewLiquidations]);

    useEffect(() => {
        if (currentTab === 'liquidations' && !canViewLiquidations) {
            setCurrentTab('pending');
            setCurrentPage(1);
        }
    }, [currentTab, canViewLiquidations]);

    useEffect(() => {
        setCurrentPage(1);
    }, [procurementTypeFilter]);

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

    const getRfqFormData = (request) => {
        const formData = parseFormData(request.form_data);
        if (!formData) return null;

        const communicatedBy = Array.isArray(formData.communicatedBy)
            ? (formData.communicatedBy[0] || {})
            : (formData.communicatedBy || {});

        return {
            department: formData.department || request.department || '',
            items: Array.isArray(formData.items) ? formData.items : [],
            canvassedBy: formData.canvassedBy || {},
            communicatedBy,
            requirements: formData.requirements || {},
            paymentTerms: formData.paymentTerms || '',
        };
    };

    const isProcurementRequest = (request) => {
        return request.form_type === 'PR' || request.form_type === 'AOQ' || request.form_type === 'RFQ' || request.title === 'Purchase Request';
    };

    const isRfqRequest = (request) => {
        return request?.form_type === 'RFQ';
    };

    const isBudgetRequest = (request) => {
        return request.form_type === 'Budget PCV';
    };

    const isBudgetPcvDocument = (request) => {
        if (!request) return false;

        const formType = String(request.form_type || '').toLowerCase();
        const title = String(request.title || '').toLowerCase();
        const department = String(request.department || '').toLowerCase();
        const status = String(request.status || '').toLowerCase();

        return (
            isBudgetRequest(request) ||
            formType.includes('pcv') ||
            formType.includes('petty') ||
            title.includes('pcv') ||
            title.includes('petty') ||
            (department.includes('budget') && status === 'liquidated')
        );
    };

    const isAccountingRequest = (request) => {
        const requestSource = String(request?.request_source || '').toLowerCase();
        const documentType = String(request?.document_type || '').toLowerCase();
        const formType = String(request?.form_type || '').toLowerCase();

        return (
            requestSource === 'accounting_documents' ||
            requestSource === 'conpca_documents' ||
            ['coaf', 'cnpca', 'conpca'].includes(documentType) ||
            formType.includes('coaf') ||
            formType.includes('conpca') ||
            formType.includes('cnpca')
        );
    };

    const isPendingStatus = (status) => {
        return status === 'pending' || status === 'submitted';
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

        if (isBudgetPcvDocument(selectedRequest)) {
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
            const isRfq = isRfqRequest(selectedRequest);
            const isBudget = isBudgetRequest(selectedRequest);
            const isAccounting = isAccountingRequest(selectedRequest);
            const endpoint = isBudget ? '/budget/approve' : (isRfq ? '/rfq/approve' : (isProcurement ? '/procurement/approve' : (isAccounting ? '/accounting/approve' : '/request/approve')));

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
                : {
                    request_id: selectedRequest.id,
                    ...(isAccounting && selectedRequest.request_source ? { request_source: selectedRequest.request_source } : {}),
                };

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
        const isRfq = isRfqRequest(selectedRequest);
        const isBudget = isBudgetRequest(selectedRequest);
        const isAccounting = isAccountingRequest(selectedRequest);

        const rejectReason = isBudget ? budgetRejectReason : hrRejectReason;

        if (!rejectReason.trim()) {
            setSuccessMessage('Decline reason is required. Please provide a reason for rejecting this request.');
            return;
        }

        setActionLoading(true);
        try {
            const endpoint = isBudget ? '/budget/reject' : (isRfq ? '/rfq/reject' : (isProcurement ? '/procurement/reject' : (isAccounting ? '/accounting/reject' : '/request/reject')));

            const payload = {
                request_id: selectedRequest.id,
                reason: rejectReason.trim(),
                ...(isAccounting && selectedRequest.request_source ? { request_source: selectedRequest.request_source } : {}),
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

            let data = null;
            try {
                data = await response.json();
            } catch (e) {
                console.error('Failed to parse response:', e);
                data = null;
            }

            console.log('Decline Response:', { status: response.status, data });

            if (response.ok && (data?.success || data === null)) {
                setSuccessMessage(`Request #${selectedRequest.id} has been declined successfully.`);
                setActionLoading(false);
                closeModal();
                setTimeout(() => {
                    window.location.reload();
                }, 2000);
            } else {
                const errorMessage = data?.error || data?.message || `Error declining request (Status: ${response.status})`;
                console.error('Decline Error:', errorMessage);
                setSuccessMessage(errorMessage);
                setActionLoading(false);
            }
        } catch (error) {
            console.error('Error declining request:', error);
            setSuccessMessage('Error declining request: ' + error.message);
            setActionLoading(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        if (Number.isNaN(date.getTime())) return '';
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    };

    const renderBudgetPcvDocument = (pcvDocument) => {
        return <PcvLiquidationDocument documentData={pcvDocument} />;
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
        if (!selectedRequest || !isBudgetPcvDocument(selectedRequest)) return null;
        
        setPdfLoading(true);
        try {
            const element = documentRef.current;
            if (!element) {
                console.error('Budget form element not found');
                return null;
            }

            await new Promise((resolve) => setTimeout(resolve, 200));

            const originalBackground = element.style.background;
            const originalBackgroundColor = element.style.backgroundColor;
            const parentElement = element.parentElement;
            const originalParentBackground = parentElement?.style.background;
            const originalParentBackgroundColor = parentElement?.style.backgroundColor;

            element.style.background = 'white';
            element.style.backgroundColor = 'white';
            if (parentElement) {
                parentElement.style.background = 'white';
                parentElement.style.backgroundColor = 'white';
            }

            const canvas = await html2canvas(element, {
                scale: 2,
                logging: false,
                useCORS: true,
                allowTaint: true,
                backgroundColor: '#ffffff',
                imageTimeout: 10000,
                removeContainer: true,
            });

            element.style.background = originalBackground;
            element.style.backgroundColor = originalBackgroundColor;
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
            const topGapMm = 15;
            const usableHeight = pdfHeight - topGapMm;
            const ratio = Math.min(pdfWidth / imgWidth, usableHeight / imgHeight);
            const imgX = (pdfWidth - imgWidth * ratio) / 2;
            const imgY = topGapMm;

            pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
            return pdf.output('blob');
        } catch (error) {
            console.error('Failed to generate PDF:', error);
            return null;
        } finally {
            setPdfLoading(false);
        }
    };

    const handlePrintBudgetPdf = async () => {
        const printWindow = window.open('about:blank', '_blank');
        if (!printWindow) {
            alert('Popup blocked. Please allow popups for printing.');
            return;
        }
        printWindow.document.write('<p style="font-family: Arial, sans-serif; padding: 16px;">Preparing PDF, please wait...</p>');
        printWindow.document.close();

        const pdfBlob = await handleGenerateBudgetPdf();
        if (!pdfBlob) {
            printWindow.close();
            return;
        }

        const blobUrl = URL.createObjectURL(pdfBlob);
        printWindow.location.href = blobUrl;
        printWindow.onload = () => {
            printWindow.focus();
            printWindow.print();
        };
    };

    const handleDownloadBudgetPdf = async () => {
        const pdfBlob = await handleGenerateBudgetPdf();
        if (!pdfBlob) return;

        const requestCode = selectedRequest?.pcv_no || selectedRequest?.request_code || selectedRequest?.id || 'Document';
        const url = URL.createObjectURL(pdfBlob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = `PCV_${requestCode}.pdf`;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);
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
                                        Pending ({pendingCount})
                                    </button>
                                    <button
                                        onClick={() => { setCurrentTab('approved'); setCurrentPage(1); }}
                                        className={`px-6 py-3 rounded-full font-bold uppercase tracking-wide transition-all ${
                                            currentTab === 'approved'
                                                ? 'bg-[#091538] text-white'
                                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                        }`}
                                    >
                                        Approved ({approvedCount})
                                    </button>
                                    <button
                                        onClick={() => { setCurrentTab('rejected'); setCurrentPage(1); }}
                                        className={`px-6 py-3 rounded-full font-bold uppercase tracking-wide transition-all ${
                                            currentTab === 'rejected'
                                                ? 'bg-[#091538] text-white'
                                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                        }`}
                                    >
                                        Rejected ({rejectedCount})
                                    </button>
                                </div>
                                <div className="flex items-center gap-3">
                                    {isProcurementHead && (
                                        <div className="flex items-center gap-2">
                                            <label htmlFor="procurement-type-filter" className="text-sm font-bold uppercase text-gray-700">Filter</label>
                                            <select
                                                id="procurement-type-filter"
                                                value={procurementTypeFilter}
                                                onChange={(e) => setProcurementTypeFilter(e.target.value)}
                                                className="border border-gray-300 rounded-lg px-3 py-2 text-sm font-semibold focus:outline-none focus:border-[#091538]"
                                            >
                                                <option value="all">All (PR + RFQ)</option>
                                                <option value="PR">PR only</option>
                                                <option value="RFQ">RFQ only</option>
                                            </select>
                                        </div>
                                    )}

                                    {canViewLiquidations && (
                                        <button
                                            type="button"
                                            onClick={() => { setCurrentTab('liquidations'); setCurrentPage(1); }}
                                            className={`px-6 py-3 rounded-full font-bold uppercase tracking-wide transition-all cursor-pointer ${
                                                currentTab === 'liquidations'
                                                    ? 'bg-[#091538] text-white'
                                                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                            }`}
                                        >
                                            Liquidations ({liquidations.length})
                                        </button>
                                    )}
                                </div>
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
                                        <div key={row.row_uid || `${row.request_source || row.form_type || 'request'}-${row.id}`} className="grid grid-cols-6 gap-4 py-4 border-b border-gray-300">
                                            <div className="text-gray-700 font-medium">
                                                {currentTab === 'liquidations'
                                                    ? `${row.first_name || ''} ${row.last_name || ''}`.trim()
                                                    : `${row.first_name} ${row.last_name}`}
                                            </div>
                                            <div className="text-gray-700">
                                                {currentTab === 'liquidations' ? 'PCV' : row.form_type}
                                            </div>
                                            <div className="text-gray-700">{formatDepartmentName(row.department)}</div>
                                            <div className="text-gray-700">
                                                {formatDate(
                                                    row.submitted_at ||
                                                    row.created_at ||
                                                    row.request_date ||
                                                    row.date ||
                                                    row.updated_at
                                                )}
                                            </div>
                                            <div className="text-gray-700 font-semibold">
                                                {currentTab === 'liquidations'
                                                    ? row.pcv_no
                                                    : currentTab === 'approved' && (
                                                        isHrHead ||
                                                        String(row.form_type || '').toLowerCase().includes('hr') ||
                                                        String(row.department || '').toLowerCase().includes('human resource') ||
                                                        String(row.title || '').toLowerCase().includes('hr document request')
                                                    )
                                                        ? (row.request_code || 'N/A')
                                                    : row.pcv_no
                                                        ? row.pcv_no
                                                    : row.form_type === 'Budget PCV' || String(row.department || '').toLowerCase().includes('budget')
                                                        ? (row.status === 'pending' ? 'Pending' : 'N/A')
                                                        : row.pr_number || (row.status === 'approved' ? 'Pending Code' : (row.status === 'pending' ? 'Pending' : 'N/A'))}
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
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60"
                        onClick={closeModal}
                    >
                        {/* Modal Content */}
                        <div 
                            className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full overflow-y-auto max-h-[95vh]"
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
                                <div className="p-8 bg-gray-50">
                                    {/* Check if this is a Budget PCV */}
                                    {isBudgetPcvDocument(selectedRequest) ? (
                                        <div className="space-y-6" id="budget-form-modal">
                                            {(() => {
                                                const pcvDocument = {
                                                    ...(selectedRequest || {}),
                                                    ...(budgetDetails || {}),
                                                };

                                                return (
                                                    <div className="bg-gray-100 p-4 rounded-lg overflow-y-auto flex items-center justify-center">
                                                        <div ref={documentRef} className="bg-white p-0" style={{ width: '210mm', minHeight: '297mm', paddingTop: '4mm', paddingLeft: '2mm', paddingRight: '2mm', paddingBottom: '2mm', fontSize: '13px', lineHeight: '1.5', color: '#000000', boxSizing: 'border-box', fontFamily: 'Times New Roman, Times, serif' }}>
                                                            {renderBudgetPcvDocument(pcvDocument)}
                                                        </div>
                                                    </div>
                                                );
                                            })()}

                                            {isPendingStatus(selectedRequest.status) && (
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

                                            {isPendingStatus(selectedRequest.status) && (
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
                                                    width: '210mm',
                                                    minHeight: '297mm',
                                                    background: '#ffffff',
                                                    color: '#000000',
                                                    margin: '0 auto',
                                                    paddingTop: '4mm',
                                                    paddingLeft: '2mm',
                                                    paddingRight: '2mm',
                                                    paddingBottom: '2mm',
                                                    fontSize: '13px',
                                                    lineHeight: '1.5',
                                                    fontFamily: 'Times New Roman, Times, serif',
                                                    boxSizing: 'border-box',
                                                }}
                                            >
                                                {renderBudgetPcvDocument({
                                                    ...(selectedRequest || {}),
                                                    ...(budgetDetails || {}),
                                                })}
                                            </div>

                                            {(selectedRequest.status === 'approved' || selectedRequest.status === 'liquidated' || currentTab === 'liquidations') && (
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
                                    ) : isRfqRequest(selectedRequest) ? (
                                        (() => {
                                            const rfqData = getRfqFormData(selectedRequest);
                                            const statusLabel = selectedRequest.status || '';
                                            const communicatedBy = rfqData?.communicatedBy || {};
                                            const additionalNames = Array.isArray(rfqData?.canvassedBy?.additionalNames)
                                                ? rfqData.canvassedBy.additionalNames.filter((name) => String(name || '').trim())
                                                : rfqData?.canvassedBy?.additionalName
                                                    ? [rfqData.canvassedBy.additionalName]
                                                    : [];

                                            const formatAmount = (value) => {
                                                const amount = Number(value);
                                                return Number.isFinite(amount) ? `₱${amount.toFixed(2)}` : '';
                                            };

                                            return (
                                                <div className="space-y-6">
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
                                                                {statusLabel ? statusLabel.charAt(0).toUpperCase() + statusLabel.slice(1) : ''}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="grid grid-cols-2 gap-6">
                                                        <div>
                                                            <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Employee</label>
                                                            <p className="text-lg font-bold text-gray-900 mt-2">{selectedRequest.first_name} {selectedRequest.last_name}</p>
                                                        </div>
                                                        <div>
                                                            <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Date</label>
                                                            <p className="text-lg font-bold text-gray-900 mt-2">{selectedRequest.created_at ? formatDate(selectedRequest.created_at) : ''}</p>
                                                        </div>
                                                    </div>

                                                    <div className="grid grid-cols-2 gap-6">
                                                        <div>
                                                            <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Department</label>
                                                            <p className="text-lg font-bold text-gray-900 mt-2">{formatDepartmentName(rfqData?.department) || formatDepartmentName(selectedRequest.department) || ''}</p>
                                                        </div>
                                                        <div>
                                                            <label className="text-xs uppercase font-black text-gray-500 tracking-widest">PR Number</label>
                                                            <p className="text-lg font-bold text-gray-900 mt-2">{selectedRequest.pr_number || 'Pending'}</p>
                                                        </div>
                                                    </div>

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
                                                                    {rfqData?.items?.length ? rfqData.items.map((item, idx) => (
                                                                        <tr key={idx}>
                                                                            <td className="border border-gray-300 p-3">{item.stockNo || 'N/A'}</td>
                                                                            <td className="border border-gray-300 p-3">{item.unit || ''}</td>
                                                                            <td className="border border-gray-300 p-3">{item.description || ''}</td>
                                                                            <td className="border border-gray-300 p-3">{item.qty ?? item.quantity ?? ''}</td>
                                                                            <td className="border border-gray-300 p-3">{formatAmount(item.unitCost)}</td>
                                                                            <td className="border border-gray-300 p-3">{formatAmount(item.totalCost)}</td>
                                                                        </tr>
                                                                    )) : (
                                                                        <tr>
                                                                            <td className="border border-gray-300 p-3 text-center text-gray-500" colSpan={6}>No items found</td>
                                                                        </tr>
                                                                    )}
                                                                </tbody>
                                                            </table>
                                                        </div>
                                                    </div>

                                                    <div>
                                                        <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Canvassed By</label>
                                                        <div className="mt-2 bg-gray-50 p-4 rounded-lg text-sm text-gray-700 space-y-2">
                                                            <p><span className="font-bold">Logged In User:</span> {rfqData?.canvassedBy?.loggedInUser || 'N/A'}</p>
                                                            {additionalNames.length > 0 && (
                                                                <p><span className="font-bold">Additional Name{additionalNames.length > 1 ? 's' : ''}:</span> {additionalNames.join(', ')}</p>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div>
                                                        <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Communicated By</label>
                                                        <div className="mt-2 bg-gray-50 p-4 rounded-lg text-sm text-gray-700 grid grid-cols-2 gap-3">
                                                            <p><span className="font-bold">Name:</span> {communicatedBy.name || 'N/A'}</p>
                                                            <p><span className="font-bold">Position:</span> {communicatedBy.position || 'N/A'}</p>
                                                            <p><span className="font-bold">TIN No.:</span> {communicatedBy.tinNo || 'N/A'}</p>
                                                            <p><span className="font-bold">Phone:</span> {communicatedBy.phone || 'N/A'}</p>
                                                            <p><span className="font-bold">Email:</span> {communicatedBy.email || 'N/A'}</p>
                                                            <p><span className="font-bold">Date:</span> {communicatedBy.date || 'N/A'}</p>
                                                        </div>
                                                    </div>

                                                    <div>
                                                        <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Requirements</label>
                                                        <div className="mt-2 bg-gray-50 p-4 rounded-lg text-sm text-gray-700 space-y-1">
                                                            <p>✓ VAT Registration Certificate: {rfqData?.requirements?.vat ? 'Yes' : 'No'}</p>
                                                            <p>✓ Business Permit: {rfqData?.requirements?.businessPermit ? 'Yes' : 'No'}</p>
                                                            <p>✓ Tax Clearance: {rfqData?.requirements?.taxClearance ? 'Yes' : 'No'}</p>
                                                            <p>✓ PhilGEPS Registration: {rfqData?.requirements?.philReg ? 'Yes' : 'No'}</p>
                                                        </div>
                                                    </div>

                                                    <div>
                                                        <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Payment Terms</label>
                                                        <p className="text-base text-gray-700 mt-2 leading-relaxed bg-gray-50 p-4 rounded-lg">{rfqData?.paymentTerms || 'N/A'}</p>
                                                    </div>

                                                    {selectedRequest.status === 'pending' && (
                                                        <div className="space-y-4 border-t border-gray-200 pt-6">
                                                            <div>
                                                                <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Decline Reason <span className="text-red-500">*</span></label>
                                                                <textarea
                                                                    value={hrRejectReason}
                                                                    onChange={(e) => setHrRejectReason(e.target.value)}
                                                                    placeholder="Provide a reason for declining this RFQ request..."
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
                                                                    Cancel
                                                                </button>
                                                                <button
                                                                    onClick={handleReject}
                                                                    className="flex-1 bg-red-600 text-white font-black py-3 rounded-lg hover:bg-red-700 transition-all uppercase tracking-widest disabled:opacity-50"
                                                                    disabled={actionLoading || !hrRejectReason.trim()}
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

                                                    {selectedRequest.status !== 'pending' && (
                                                        <div className="flex gap-4 pt-6 border-t border-gray-200">
                                                            <button
                                                                onClick={closeModal}
                                                                className="flex-1 bg-[#091538] text-white font-black py-3 rounded-lg hover:opacity-90 transition-all uppercase tracking-widest"
                                                            >
                                                                Close
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })()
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
                                                            <p className="text-lg font-bold text-gray-900 mt-2">{formatDepartmentName(procurementData?.department) || ''}</p>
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
                                                        <div className="space-y-4 border-t border-gray-200 pt-6">
                                                            <div>
                                                                <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Decline Reason <span className="text-red-500">*</span></label>
                                                                <textarea
                                                                    value={hrRejectReason}
                                                                    onChange={(e) => setHrRejectReason(e.target.value)}
                                                                    placeholder="Provide a reason for declining this request..."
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
                                                                    Cancel
                                                                </button>
                                                                <button 
                                                                    onClick={handleReject}
                                                                    className="flex-1 bg-red-600 text-white font-black py-3 rounded-lg hover:bg-red-700 transition-all uppercase tracking-widest disabled:opacity-50"
                                                                    disabled={actionLoading || !hrRejectReason.trim()}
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
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })()
                                    ) : isAccountingRequest(selectedRequest) ? (
                                        <div className="space-y-6">
                                            <div className="grid grid-cols-2 gap-6">
                                                <div>
                                                    <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Document ID</label>
                                                    <p className="text-lg font-bold text-gray-900 mt-2">#{selectedRequest.id}</p>
                                                </div>
                                                <div>
                                                    <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Status</label>
                                                    <p className={`text-lg font-bold mt-2 px-4 py-2 rounded-full inline-block ${
                                                        isPendingStatus(selectedRequest.status) ? 'bg-yellow-100 text-yellow-800' :
                                                        selectedRequest.status === 'approved' ? 'bg-green-100 text-green-800' :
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
                                                    <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Document Type</label>
                                                    <p className="text-lg font-bold text-gray-900 mt-2">{selectedRequest.form_type}</p>
                                                </div>
                                            </div>

                                            {(selectedRequest.document_type === 'cnpca' || selectedRequest.document_type === 'conpca') ? (
                                                <div className="grid grid-cols-2 gap-6">
                                                    <div>
                                                        <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Employee Name</label>
                                                        <p className="text-base text-gray-700 mt-2">{selectedRequest.cnpca_employee_name || 'N/A'}</p>
                                                    </div>
                                                    <div>
                                                        <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Employee Position</label>
                                                        <p className="text-base text-gray-700 mt-2">{selectedRequest.cnpca_employee_position || 'N/A'}</p>
                                                    </div>
                                                    <div>
                                                        <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Issued Date</label>
                                                        <p className="text-base text-gray-700 mt-2">{formatDate(selectedRequest.cnpca_issued_date || selectedRequest.submitted_at)}</p>
                                                    </div>
                                                    <div>
                                                        <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Issued Place</label>
                                                        <p className="text-base text-gray-700 mt-2">{selectedRequest.cnpca_issued_place || 'N/A'}</p>
                                                    </div>
                                                    <div>
                                                        <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Signatory Name</label>
                                                        <p className="text-base text-gray-700 mt-2">{selectedRequest.cnpca_signatory_name || 'N/A'}</p>
                                                    </div>
                                                    <div>
                                                        <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Signatory Position</label>
                                                        <p className="text-base text-gray-700 mt-2">{selectedRequest.cnpca_signatory_position || 'N/A'}</p>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="grid grid-cols-2 gap-6">
                                                    <div>
                                                        <label className="text-xs uppercase font-black text-gray-500 tracking-widest">COAF Date</label>
                                                        <p className="text-base text-gray-700 mt-2">{formatDate(selectedRequest.coaf_date || selectedRequest.submitted_at)}</p>
                                                    </div>
                                                    <div>
                                                        <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Issued Date</label>
                                                        <p className="text-base text-gray-700 mt-2">{formatDate(selectedRequest.coaf_issued_date || selectedRequest.submitted_at)}</p>
                                                    </div>
                                                    <div className="col-span-2">
                                                        <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Procurement Description</label>
                                                        <p className="text-base text-gray-700 mt-2">{selectedRequest.coaf_procurement_description || 'N/A'}</p>
                                                    </div>
                                                    <div>
                                                        <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Total Amount</label>
                                                        <p className="text-base text-gray-700 mt-2">{selectedRequest.coaf_total_amount || 'N/A'}</p>
                                                    </div>
                                                    <div>
                                                        <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Signatory</label>
                                                        <p className="text-base text-gray-700 mt-2">{selectedRequest.coaf_signatory_name || 'N/A'}{selectedRequest.coaf_signatory_position ? ` (${selectedRequest.coaf_signatory_position})` : ''}</p>
                                                    </div>
                                                </div>
                                            )}

                                            {selectedRequest.status === 'approved' && selectedRequest.approval_notes && (
                                                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                                    <label className="text-xs uppercase font-black text-green-700 tracking-widest">Approval Notes</label>
                                                    <p className="text-sm text-green-700 mt-2">{selectedRequest.approval_notes}</p>
                                                </div>
                                            )}

                                            {selectedRequest.status === 'rejected' && selectedRequest.rejection_reason && (
                                                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                                    <label className="text-xs uppercase font-black text-red-700 tracking-widest">Reason for Decline</label>
                                                    <p className="text-sm text-red-700 mt-2">{selectedRequest.rejection_reason}</p>
                                                </div>
                                            )}

                                            {isPendingStatus(selectedRequest.status) && (
                                                <div className="space-y-4 border-t border-gray-200 pt-6">
                                                    <div>
                                                        <label className="text-xs uppercase font-black text-gray-500 tracking-widest">Decline Reason <span className="text-red-500">*</span></label>
                                                        <textarea
                                                            value={hrRejectReason}
                                                            onChange={(e) => setHrRejectReason(e.target.value)}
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
                                                </div>
                                            )}

                                            {selectedRequest.status === 'approved' && (
                                                <div className="flex gap-4 pt-6 border-t border-gray-200">
                                                    <button
                                                        onClick={closeModal}
                                                        className="flex-1 bg-[#091538] text-white font-black py-3 rounded-lg hover:opacity-90 transition-all uppercase tracking-widest"
                                                    >
                                                        Close
                                                    </button>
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
                                                </div>
                                            )}
                                        </div>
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
                                                <p className="text-lg font-bold text-gray-900 mt-2">{formatDepartmentName(selectedRequest.department)}</p>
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