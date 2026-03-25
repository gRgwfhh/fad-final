import React, { useState, useEffect, useRef } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import Header from '../Components/Header';
import PcvLiquidationDocument from '../Components/PcvLiquidationDocument';
import { ChevronDown, Check, X, Clock } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function EmployeeDashboard({ employee, status, submissionSuccess = '', unreadNotifications = 0, approvedRequests = [], rejectedRequests = [], pendingRequests = [], liquidatedRequests = [] }) {
    const flash = usePage().props?.flash || {};
    const flashError = flash.error || '';
    const querySuccess = typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search).get('successMessage') || ''
        : '';
    const resolvedSuccess = submissionSuccess || flash.success || querySuccess || '';
    const [successMessage, setSuccessMessage] = useState(resolvedSuccess);
    const [rfqSubmittedModalMessage, setRfqSubmittedModalMessage] = useState('');
    const [showRequestToggle, setShowRequestToggle] = useState(false);
    const [selectedRequestType, setSelectedRequestType] = useState('pending');
    const [showModal, setShowModal] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [pdfPreviewUrl, setPdfPreviewUrl] = useState(null);
    const [pdfLoading, setPdfLoading] = useState(false);

    const getRfqStatusLabel = (statusValue) => {
        const normalized = String(statusValue || '').trim().toLowerCase();
        if (normalized === 'pending') return 'RFQ pending';
        if (normalized === 'approved') return 'RFQ approved';
        if (normalized === 'rejected') return 'RFQ rejected';
        return 'RFQ already submitted';
    };

    const getRfqStatusClass = (statusValue) => {
        const normalized = String(statusValue || '').trim().toLowerCase();
        if (normalized === 'pending') return 'text-amber-700';
        if (normalized === 'approved') return 'text-green-700';
        if (normalized === 'rejected') return 'text-red-700';
        return 'text-green-700';
    };

    const handleCreateRfqClick = (event, request) => {
        event.stopPropagation();

        const rfqStatus = String(request?.rfq_status || '').trim().toLowerCase();
        const hasActiveRfq = Boolean(request?.has_submitted_rfq) && ['pending', 'approved'].includes(rfqStatus);

        if (hasActiveRfq) {
            const statusLabel = request?.rfq_status ? ` (${getRfqStatusLabel(request.rfq_status)})` : '';
            setRfqSubmittedModalMessage(`You already submitted the RFQ for this approved request${statusLabel}.`);
            return;
        }

        window.location.href = `/employee/rfq/create/${request.id}`;
    };

    const handleApprovedCardClick = async (request) => {
        const isApprovedProcurement = (request?.form_type || '').toUpperCase() === 'PR';

        if (isApprovedProcurement) {
            try {
                const response = await fetch(`/employee/rfq/status/${request.id}`, {
                    headers: {
                        Accept: 'application/json',
                    },
                });

                if (response.ok) {
                    const result = await response.json();
                    if (result?.has_submitted_rfq) {
                        const statusLabel = result?.rfq_status ? ` (${getRfqStatusLabel(result.rfq_status)})` : '';
                        const rfqNumberLabel = result?.rfq_number ? ` (${result.rfq_number})` : '';
                        setRfqSubmittedModalMessage(`You already submitted the RFQ${rfqNumberLabel} for this approved request${statusLabel}.`);
                    }
                }
            } catch (error) {
                console.error('Error checking RFQ submission status:', error);
            }
        }

        if (request?.has_submitted_rfq) {
            const statusLabel = request?.rfq_status ? ` (${getRfqStatusLabel(request.rfq_status)})` : '';
            setRfqSubmittedModalMessage(`You already submitted the RFQ for this approved request${statusLabel}.`);
        }

        handleViewApprovedRequest(request);
    };

    const documentRef = useRef(null);
    
    // Helper to determine if request is PCV
    const isPcvRequest = (req) => {
        if (!req) return false;
        if (req.isPcv === true) return true;
        const formType = (req.form_type || '').toLowerCase();
        const title = (req.title || '').toLowerCase();
        const type = (req.requestType || '').toLowerCase();

        return (
            formType.includes('pcv') ||
            formType.includes('petty') ||
            title.includes('pcv') ||
            title.includes('petty') ||
            type === 'pcv'
        );
    };

    const isCoafRequest = (req) => {
        if (!req) return false;
        const documentType = (req.document_type || '').toLowerCase();
        const formType = (req.form_type || '').toLowerCase();
        const title = (req.title || '').toLowerCase();

        return documentType === 'coaf' || formType.includes('coaf') || title.includes('coaf');
    };

    const isConpcaRequest = (req) => {
        if (!req) return false;
        if (req.isConpca === true) return true;
        const documentType = (req.document_type || '').toLowerCase();
        const formType = (req.form_type || '').toLowerCase();
        const title = (req.title || '').toLowerCase();

        return ['conpca', 'cnpca'].includes(documentType) || formType.includes('conpca') || formType.includes('cnpca') || title.includes('conpca') || title.includes('cnpca');
    };

    const isApprovedPrRequest = (req) => {
        if (!req) return false;
        const formType = (req.form_type || '').toLowerCase();
        const title = (req.title || '').toLowerCase();
        return formType === 'pr' || title.includes('purchase request');
    };

    const isApprovedRfqRequest = (req) => {
        if (!req) return false;
        const formType = (req.form_type || '').toLowerCase();
        const title = (req.title || '').toLowerCase();
        return formType === 'rfq' || title.includes('request for quotation') || title.includes('quotation');
    };

    const parseFormData = (formData) => {
        if (!formData) return null;
        if (typeof formData === 'string') {
            try {
                return JSON.parse(formData);
            } catch (error) {
                console.error('Failed to parse form data:', error);
                return null;
            }
        }
        if (typeof formData === 'object') {
            return formData;
        }
        return null;
    };

    const isHrRequest = (request) => {
        if (!request) return false;
        const formType = String(request.form_type || '').toLowerCase().trim();
        const title = String(request.title || '').toLowerCase().trim();
        return formType === 'hr request' || formType.includes('hr') || title.includes('hr document request');
    };

    const formatConpcaIssuedDateParts = (dateValue) => {
        if (!dateValue) {
            return { dayWithSuffix: '', monthYear: '' };
        }

        const parsedDate = new Date(dateValue);
        if (Number.isNaN(parsedDate.getTime())) {
            return { dayWithSuffix: String(dateValue), monthYear: '' };
        }

        const day = parsedDate.getDate();
        const suffix = (day >= 11 && day <= 13)
            ? 'th'
            : day % 10 === 1
                ? 'st'
                : day % 10 === 2
                    ? 'nd'
                    : day % 10 === 3
                        ? 'rd'
                        : 'th';

        return {
            dayWithSuffix: `${day}${suffix}`,
            monthYear: parsedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
        };
    };
    
    
    // Use state for requests to enable real-time updates
    const [approved, setApproved] = useState(approvedRequests);
    const [rejected, setRejected] = useState(rejectedRequests);
    const [pending, setPending] = useState(pendingRequests);
    const [liquidated, setLiquidated] = useState(liquidatedRequests);

    useEffect(() => {
        if (!resolvedSuccess) return;
        setSuccessMessage(resolvedSuccess);
        const timer = setTimeout(() => setSuccessMessage(''), 3000);

        if (typeof window !== 'undefined') {
            const params = new URLSearchParams(window.location.search);
            if (params.has('successMessage')) {
                params.delete('successMessage');
                const next = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}`;
                window.history.replaceState({}, '', next);
            }
        }

        return () => clearTimeout(timer);
    }, [resolvedSuccess]);

    useEffect(() => {
        if (!flashError) return;

        const normalizedError = flashError.toLowerCase();
        if (normalizedError.includes('already submitted') || normalizedError.includes('already have a pending or approved rfq')) {
            setRfqSubmittedModalMessage(flashError);
        }
    }, [flashError]);

    const requests = {
        approved: approved,
        rejected: rejected,
        pending: pending,
        liquidated: liquidated,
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
                } else if (rfqSubmittedModalMessage) {
                    setRfqSubmittedModalMessage('');
                } else if (showRequestToggle) {
                    setShowRequestToggle(false);
                }
            }
        };

        document.addEventListener('keydown', handleEscKey);
        return () => {
            document.removeEventListener('keydown', handleEscKey);
        };
    }, [showRequestToggle, showModal, rfqSubmittedModalMessage]);

    // Prevent background page scroll while request details modal is open.
    useEffect(() => {
        if (!showModal) {
            return undefined;
        }

        const originalOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = originalOverflow;
        };
    }, [showModal]);

    // Add fetch function for real-time approved HR request, PCV, or CONPCA
    async function fetchApprovedRequest(id, requestType = 'hr', request = null) {
        try {
            let endpoint = `/api/employee/approved-request/${id}`;

            if (requestType === 'pcv') {
                endpoint = `/api/employee/approved-pcv/${id}`;
            } else if (requestType === 'pr') {
                endpoint = `/api/employee/approved-pr/${id}`;
            } else if (requestType === 'rfq') {
                endpoint = `/api/employee/approved-rfq/${id}`;
            } else if (requestType === 'conpca') {
                const sourceQuery = request?.request_source ? `?source=${encodeURIComponent(request.request_source)}` : '';
                endpoint = `/api/employee/approved-conpca/${id}${sourceQuery}`;
            }

            const response = await fetch(endpoint);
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
        
        const isPcv = isPcvRequest(request);
        const isConpca = isConpcaRequest(request);
        const isPr = isApprovedPrRequest(request);
        const isRfq = isApprovedRfqRequest(request);
        const shouldFetchRealData = isHrRequest(request) || isPcv || isConpca || isPr || isRfq;
        const requestType = isPcv ? 'pcv' : isConpca ? 'conpca' : isPr ? 'pr' : isRfq ? 'rfq' : 'hr';

        if (shouldFetchRealData) {
            const realData = await fetchApprovedRequest(request.id, requestType, request);
            if (realData) {
                setSelectedRequest({
                    ...realData,
                    form_type: realData.form_type || (isPcv ? 'PCV' : isConpca ? 'CONPCA Document' : request.form_type),
                    title: realData.title || request.title,
                    request_code: realData.request_code || realData.pcv_no || request.request_code,
                    request_source: realData.request_source || request.request_source,
                    requestType: 'approved',
                    isPcv,
                    isConpca,
                    isPr,
                    isRfq,
                });
            } else {
                setSelectedRequest({ ...request, requestType: 'approved', isPcv, isConpca, isPr, isRfq });
            }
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

    const handleViewRejectedRequest = async (request) => {
        setModalLoading(true);
        setShowModal(true);
        setPdfPreviewUrl(null);

        const isPcv = isPcvRequest(request);
        const isConpca = isConpcaRequest(request);
        const isPr = isApprovedPrRequest(request);
        const isRfq = isApprovedRfqRequest(request);
        const shouldFetchRealData = isHrRequest(request) || isPcv || isConpca || isPr || isRfq;
        const requestType = isPcv ? 'pcv' : isConpca ? 'conpca' : isPr ? 'pr' : isRfq ? 'rfq' : 'hr';

        if (shouldFetchRealData) {
            const realData = await fetchApprovedRequest(request.id, requestType, request);
            if (realData) {
                setSelectedRequest({
                    ...realData,
                    form_type: realData.form_type || (isPcv ? 'PCV' : isConpca ? 'CONPCA Document' : request.form_type),
                    title: realData.title || request.title,
                    request_code: realData.request_code || realData.pcv_no || request.request_code,
                    request_source: realData.request_source || request.request_source,
                    requestType: 'rejected',
                    isPcv,
                    isConpca,
                    isPr,
                    isRfq,
                    rejection_reason: realData.rejection_reason || request.rejection_reason || '',
                });
            } else {
                setSelectedRequest({ ...request, requestType: 'rejected', isPcv, isConpca, isPr, isRfq });
            }
        } else {
            setSelectedRequest({ ...request, requestType: 'rejected' });
        }

        setModalLoading(false);
    };

    const handleLiquidatedCardClick = async (request) => {
        setModalLoading(true);
        setShowModal(true);
        setPdfPreviewUrl(null);

        const isPcv = isPcvRequest(request);
        if (isPcv) {
            const realData = await fetchApprovedRequest(request.id, 'pcv');
            if (realData) {
                setSelectedRequest({
                    ...realData,
                    status: request.status || realData.status,
                    updated_at: request.updated_at || realData.updated_at,
                    form_type: realData.form_type || 'PCV',
                    title: realData.title || request.title,
                    request_code: realData.request_code || realData.pcv_no || request.request_code,
                    requestType: 'liquidation',
                    isPcv: true,
                });
            } else {
                setSelectedRequest({ ...request, requestType: 'liquidation', isPcv: true });
            }
        } else {
            setSelectedRequest({ ...request, requestType: 'liquidation' });
        }

        setModalLoading(false);
    };

    useEffect(() => {
        if (!showModal || !selectedRequest) return;
        const shouldAutoPreview =
            (selectedRequest.requestType === 'approved' && (isHrRequest(selectedRequest) || isPcvRequest(selectedRequest) || isConpcaRequest(selectedRequest) || selectedRequest.isPr || isApprovedPrRequest(selectedRequest) || isApprovedRfqRequest(selectedRequest))) ||
            (selectedRequest.requestType === 'liquidation' && isPcvRequest(selectedRequest));

        if (shouldAutoPreview) {
            generatePdfPreview();
        }
    }, [showModal, selectedRequest]);

    useEffect(() => {
        return () => {
            if (pdfPreviewUrl) {
                URL.revokeObjectURL(pdfPreviewUrl);
            }
        };
    }, [pdfPreviewUrl]);

    const loadImageDataUrl = (sources) => new Promise((resolve) => {
        const candidates = Array.isArray(sources) ? sources : [sources];
        let index = 0;

        const tryNext = () => {
            if (index >= candidates.length) {
                resolve(null);
                return;
            }

            const src = candidates[index++];
            const image = new Image();
            image.crossOrigin = 'anonymous';

            image.onload = () => {
                try {
                    const canvas = document.createElement('canvas');
                    canvas.width = image.naturalWidth || image.width;
                    canvas.height = image.naturalHeight || image.height;
                    const context = canvas.getContext('2d');

                    if (!context) {
                        tryNext();
                        return;
                    }

                    context.drawImage(image, 0, 0);
                    resolve(canvas.toDataURL('image/png'));
                } catch (error) {
                    console.error('Failed to convert image to data URL:', error);
                    tryNext();
                }
            };

            image.onerror = () => {
                tryNext();
            };

            image.src = src;
        };

        tryNext();
    });

    const buildPrPdfBlob = async (request) => {
        const pdf = new jsPDF('p', 'mm', 'a4');
        const lineColor = [0, 0, 0];
        const borderWidth = 0.35;
        const pageWidth = 210;
        const marginX = 8;
        const contentWidth = pageWidth - (marginX * 2);
        let cursorY = 8;

        const prFormData = parseFormData(request?.form_data) || {};
        const prDepartment = request?.department || prFormData.department || '';
        const prSection = request?.section || prFormData.section || '';
        const prDate = request?.request_date || prFormData.request_date || request?.date || '';
        const prNo = request?.pr_number || request?.request_code || 'Pending';
        const purpose = request?.purpose || prFormData.purpose || '';
        const items = Array.isArray(request?.items)
            ? request.items
            : Array.isArray(prFormData.items)
                ? prFormData.items
                : [];
        const requestedByRaw = request?.requested_by || prFormData.requested_by || {};
        const approvedByRaw = request?.approved_by || prFormData.approved_by || {};
        const requestedBy = typeof requestedByRaw === 'string'
            ? (parseFormData(requestedByRaw) || {})
            : requestedByRaw;
        const approvedBy = typeof approvedByRaw === 'string'
            ? (parseFormData(approvedByRaw) || {})
            : approvedByRaw;

        const formatMoney = (value) => {
            const num = Number(value);
            return Number.isFinite(num)
                ? num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                : '';
        };

        const getRequestedName = () => {
            if (requestedBy.printedName) return requestedBy.printedName;
            if (requestedBy.name) return requestedBy.name;
            return [request?.first_name || '', request?.middle_name || '', request?.last_name || '', request?.suffix || '']
                .filter(Boolean)
                .join(' ');
        };

        const getRequestedDesignation = () => {
            if (requestedBy.designation) return requestedBy.designation;
            if (request?.designation_name) return request.designation_name;
            if (request?.designation) return request.designation;
            return request?.submitted_by_head ? 'Department Head' : 'Employee';
        };
        const getApprovedName = () => approvedBy.printedName || approvedBy.name || '';
        const getApprovedDesignation = () => approvedBy.designation || '';

        const totalAmount = items.reduce((sum, item) => {
            const value = Number(item.totalCost ?? item.total_cost ?? item.amount ?? 0);
            return Number.isFinite(value) ? sum + value : sum;
        }, 0);

        const normalizedItems = items.map((item, idx) => ({
            type: 'item',
            stockNo: item.stockNo || item.stock_no || String(idx + 1),
            unit: item.unit || '',
            description: item.description || '',
            quantity: item.quantity || item.qty || '',
            unitCost: item.unitCost ?? item.unit_cost,
            totalCost: item.totalCost ?? item.total_cost ?? item.amount,
        }));

        const rows = [...normalizedItems];
        if (normalizedItems.length > 0) {
            rows.push({ type: 'marker', description: '***Nothing Follows***' });
        }
        while (rows.length < 20) {
            rows.push({ type: 'blank' });
        }

        const headerImage = await loadImageDataUrl([
            '/images/header.png',
            '/FAD/public/images/header.png',
            '/FAD/images/header.png',
            '/images/header.png.png',
        ]);

        const headerHeight = 22;
        pdf.setLineWidth(borderWidth);
        pdf.setDrawColor(...lineColor);

        if (headerImage) {
            pdf.addImage(headerImage, 'PNG', marginX, cursorY, contentWidth, headerHeight);
        } else {
            pdf.rect(marginX, cursorY, contentWidth, headerHeight);
            pdf.setFont('times', 'bold');
            pdf.setFontSize(14);
            pdf.text('Department of Migrant Workers', marginX + (contentWidth / 2), cursorY + 12, { align: 'center' });
            pdf.setFont('times', 'normal');
            pdf.setFontSize(10);
            pdf.text('Republic of the Philippines', marginX + (contentWidth / 2), cursorY + 17, { align: 'center' });
        }

        cursorY += headerHeight;
        pdf.line(marginX, cursorY, marginX + contentWidth, cursorY);

        const titleHeight = 9;
        pdf.rect(marginX, cursorY, contentWidth, titleHeight);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(11);
        pdf.text('PURCHASE REQUEST', marginX + (contentWidth / 2), cursorY + 5.8, { align: 'center' });
        cursorY += titleHeight;

        const infoHeight = 16;
        pdf.rect(marginX, cursorY, contentWidth, infoHeight);
        const colW = contentWidth / 3;
        pdf.line(marginX + colW, cursorY, marginX + colW, cursorY + infoHeight);
        pdf.line(marginX + (colW * 2), cursorY, marginX + (colW * 2), cursorY + infoHeight);
        pdf.line(marginX, cursorY + (infoHeight / 2), marginX + contentWidth, cursorY + (infoHeight / 2));

        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(9.5);
        pdf.text(`Department: ${prDepartment}`, marginX + 2, cursorY + 5.2);
        pdf.text(`PR No.: ${prNo}`, marginX + colW + 2, cursorY + 5.2);
        pdf.text(`Date: ${prDate}`, marginX + (colW * 2) + 2, cursorY + 5.2);
        pdf.text(`Section: ${prSection}`, marginX + 2, cursorY + 13.2);
        pdf.text('SAI No.:', marginX + colW + 2, cursorY + 13.2);
        pdf.text('Date:', marginX + (colW * 2) + 2, cursorY + 13.2);
        cursorY += infoHeight;

        const columns = [40, 18, 56, 26, 28, 26];
        const tableHeaderH = 8;
        const rowH = 6;
        const totalH = 8;
        const tableX = marginX;
        const tableTopY = cursorY;
        const tableBottomY = tableTopY + tableHeaderH + (rows.length * rowH) + totalH;

        pdf.rect(tableX, cursorY, contentWidth, tableHeaderH);
        // Keep continuous outer edges from header to total row.
        pdf.line(tableX, tableTopY, tableX, tableBottomY);
        pdf.line(tableX + contentWidth, tableTopY, tableX + contentWidth, tableBottomY);
        let runningX = tableX;
        columns.slice(0, -1).forEach((w) => {
            runningX += w;
            pdf.line(runningX, cursorY, runningX, cursorY + tableHeaderH + (rows.length * rowH) + totalH);
        });

        const headers = ['Stock No.', 'Unit', 'Item Description', 'Quantity', 'Unit Cost', 'Total Cost'];
        runningX = tableX;
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(9.5);
        headers.forEach((text, idx) => {
            const w = columns[idx];
            pdf.text(text, runningX + (w / 2), cursorY + 5.2, { align: 'center' });
            runningX += w;
        });
        cursorY += tableHeaderH;

        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(9.2);
        rows.forEach((row) => {
            pdf.line(tableX, cursorY + rowH, tableX + contentWidth, cursorY + rowH);

            let x = tableX;
            const cells = row.type === 'item'
                ? [
                    row.stockNo || '',
                    row.unit || '',
                    row.description || '',
                    String(row.quantity || ''),
                    formatMoney(row.unitCost),
                    formatMoney(row.totalCost),
                ]
                : row.type === 'marker'
                    ? ['', '', row.description || '', '', '', '']
                    : ['', '', '', '', '', ''];

            cells.forEach((text, idx) => {
                const w = columns[idx];
                const isRight = idx === 4 || idx === 5;
                const isCenter = idx === 3 || (row.type === 'marker' && idx === 2);

                if (text) {
                    if (row.type === 'marker' && idx === 2) {
                        pdf.setFont('helvetica', 'italic');
                        pdf.text(text, x + (w / 2), cursorY + 4.2, { align: 'center' });
                        pdf.setFont('helvetica', 'normal');
                    } else if (isRight) {
                        pdf.text(text, x + w - 1.2, cursorY + 4.2, { align: 'right' });
                    } else if (isCenter) {
                        pdf.text(text, x + (w / 2), cursorY + 4.2, { align: 'center' });
                    } else {
                        pdf.text(text, x + 1.2, cursorY + 4.2);
                    }
                }

                x += w;
            });

            cursorY += rowH;
        });

        pdf.rect(tableX, cursorY, contentWidth, totalH);
        const totalLeftW = columns[0] + columns[1] + columns[2] + columns[3] + columns[4];
        pdf.line(tableX + totalLeftW, cursorY, tableX + totalLeftW, cursorY + totalH);
        pdf.text('TOTAL', tableX + (totalLeftW / 2), cursorY + 5.2, { align: 'center' });
        pdf.text(formatMoney(totalAmount), tableX + contentWidth - 1.2, cursorY + 5.2, { align: 'right' });
        cursorY += totalH;

        const purposeH = 14;
        pdf.rect(marginX, cursorY, contentWidth, purposeH);
        pdf.text('Purpose:', marginX + 2, cursorY + 5);
        const purposeLines = pdf.splitTextToSize(String(purpose || ''), contentWidth - 26);
        pdf.text(purposeLines.slice(0, 2), marginX + 22, cursorY + 5);
        cursorY += purposeH;

        const signH = 24;
        pdf.rect(marginX, cursorY, contentWidth, signH);
        pdf.line(marginX + (contentWidth / 2), cursorY, marginX + (contentWidth / 2), cursorY + signH);
        pdf.setFontSize(9);
        pdf.text('Requested by', marginX + 2, cursorY + 5);
        pdf.text('Approved by', marginX + (contentWidth / 2) + 2, cursorY + 5);

        const reqLineY = cursorY + 14;
        const appLineY = cursorY + 14;
        const leftCenterX = marginX + (contentWidth / 4);
        const rightCenterX = marginX + ((contentWidth * 3) / 4);
        pdf.line(marginX, reqLineY, marginX + (contentWidth / 2), reqLineY);
        pdf.line(marginX + (contentWidth / 2), appLineY, marginX + contentWidth, appLineY);
        pdf.text(getRequestedName(), leftCenterX, reqLineY - 1.5, { align: 'center' });
        pdf.text(getApprovedName(), rightCenterX, appLineY - 1.5, { align: 'center' });
        pdf.setFontSize(8.5);
        pdf.text(getRequestedDesignation(), leftCenterX, reqLineY + 4, { align: 'center' });
        pdf.text(getApprovedDesignation(), rightCenterX, appLineY + 4, { align: 'center' });

        return pdf.output('blob');
    };

    const buildRfqPdfBlob = async (request) => {
        const pdf = new jsPDF('p', 'mm', 'a4');
        const lineColor = [0, 0, 0];
        const borderWidth = 0.35;
        const pageWidth = 210;
        const marginX = 8;
        const contentWidth = pageWidth - (marginX * 2);
        let cursorY = 8;

        const rfqData = parseFormData(request?.form_data) || {};
        const businessName = rfqData.businessName || request?.business_name || '';
        const rfqDate = rfqData.date || request?.request_date || request?.date || '';
        const address = rfqData.address || request?.address || '';
        const items = Array.isArray(rfqData.items) ? rfqData.items : (Array.isArray(request?.items) ? request.items : []);
        const canvassedBy = rfqData.canvassedBy || request?.canvassed_by || {};
        const communicatedByRaw = rfqData.communicatedBy ?? request?.communicated_by ?? [];
        const communicatedBy = Array.isArray(communicatedByRaw) ? communicatedByRaw : [communicatedByRaw];
        const contact = communicatedBy[0] || {};
        const approver = rfqData.approver || rfqData.approved_by || request?.approved_by || {};
        const requirements = rfqData.requirements || request?.requirements || {};
        const paymentTerms = rfqData.paymentTerms || request?.payment_terms || '';
        const contactName = contact.name || contact.fullName || '';
        const contactPosition = contact.position || contact.title || '';
        const contactTinNo = contact.tinNo || contact.tin || '';
        const contactPhone = contact.phone || contact.mobile || contact.mobileNo || '';
        const contactEmail = contact.email || contact.emailAddress || '';
        const contactDate = contact.date || rfqDate || '';

        const formatMoney = (value) => {
            const num = Number(value);
            return Number.isFinite(num)
                ? num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                : '';
        };

        const tnoLogo = await loadImageDataUrl([
            '/images/tno.png',
            '/images/tnf.png',
        ]);
        const bpLogo = await loadImageDataUrl(['/images/bp.png']);

        pdf.setLineWidth(borderWidth);
        pdf.setDrawColor(...lineColor);

        const headerHeight = 20;
        pdf.rect(marginX, cursorY, contentWidth, headerHeight);

        if (tnoLogo) {
            pdf.addImage(tnoLogo, 'PNG', marginX + 2, cursorY + 1.8, 14, 16.4);
        }

        if (bpLogo) {
            pdf.addImage(bpLogo, 'PNG', marginX + contentWidth - 16, cursorY + 2.4, 12, 15.2);
        }

        pdf.setFont('times', 'normal');
        pdf.setFontSize(6.5);
        pdf.text('Republic of the Philippines', marginX + (contentWidth / 2), cursorY + 4.2, { align: 'center' });
        pdf.setFont('times', 'bold');
        pdf.setFontSize(9.2);
        pdf.text('DEPARTMENT OF MIGRANT WORKERS', marginX + (contentWidth / 2), cursorY + 8.2, { align: 'center' });
        pdf.setFont('times', 'normal');
        pdf.setFontSize(6.3);
        pdf.text('Regional Office X', marginX + (contentWidth / 2), cursorY + 11.2, { align: 'center' });
        pdf.setFontSize(5.8);
        pdf.text('YMCA Building, #91 J. Pacana St., Cagayan de Oro City, Misamis Oriental', marginX + (contentWidth / 2), cursorY + 14.2, { align: 'center' });
        cursorY += headerHeight;

        const titleH = 12;
        pdf.rect(marginX, cursorY, contentWidth, titleH);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(10);
        pdf.text('Request for Quotation', marginX + (contentWidth / 2), cursorY + 7.2, { align: 'center' });
        cursorY += titleH;

        const vendorH = 12;
        pdf.rect(marginX, cursorY, contentWidth, vendorH);
        pdf.line(marginX + 110, cursorY, marginX + 110, cursorY + vendorH);
        pdf.line(marginX, cursorY + 6, marginX + contentWidth, cursorY + 6);
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8.4);
        pdf.text('(BUSINESS NAME)', marginX + 2, cursorY + 4.5);
        pdf.text(businessName, marginX + 2, cursorY + 10.5);
        pdf.text('(DATE)', marginX + 112, cursorY + 4.5);
        pdf.text(String(rfqDate), marginX + 112, cursorY + 10.5);
        cursorY += vendorH;

        const addressH = 6;
        pdf.rect(marginX, cursorY, contentWidth, addressH);
        pdf.text('(ADDRESS)', marginX + 2, cursorY + 4.3);
        pdf.text(address, marginX + 30, cursorY + 4.3);
        cursorY += addressH;

        const noteH = 5;
        pdf.rect(marginX, cursorY, contentWidth, noteH);
        pdf.setFontSize(7.5);
        pdf.text('Please furnish us your quotation (Government Price) of Articles mentioned hereunder for immediate purchase.', marginX + 2, cursorY + 3.6);
        cursorY += noteH;

        const columns = [10, 12, 12, 92, 34, 34];
        const headers = ['Seq No.', 'Qty', 'Unit', 'Item Description', 'Unit Cost', 'Total Cost'];
        const headerRowH = 7;
        const bodyRowH = 6.4;
        const minRows = 14;
        const rows = [...items];
        while (rows.length < minRows) rows.push({});

        pdf.rect(marginX, cursorY, contentWidth, headerRowH);
        let x = marginX;
        columns.slice(0, -1).forEach((w) => {
            x += w;
            pdf.line(x, cursorY, x, cursorY + headerRowH + (rows.length * bodyRowH));
        });

        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(8.3);
        x = marginX;
        headers.forEach((label, idx) => {
            pdf.text(label, x + (columns[idx] / 2), cursorY + 4.7, { align: 'center' });
            x += columns[idx];
        });
        cursorY += headerRowH;

        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8.2);
        rows.forEach((item, idx) => {
            pdf.line(marginX, cursorY + bodyRowH, marginX + contentWidth, cursorY + bodyRowH);

            const rowData = {
                seqNo: item.seqNo || (item.description ? String(idx + 1) : ''),
                qty: item.qty || item.quantity || '',
                unit: item.unit || '',
                description: item.description || '',
                unitCost: item.unitCost ?? item.unit_cost,
                totalCost: item.totalCost ?? item.total_cost ?? item.amount,
            };

            let colX = marginX;
            pdf.text(String(rowData.seqNo || ''), colX + (columns[0] / 2), cursorY + 4.7, { align: 'center' });
            colX += columns[0];
            pdf.text(String(rowData.qty || ''), colX + (columns[1] / 2), cursorY + 4.7, { align: 'center' });
            colX += columns[1];
            pdf.text(String(rowData.unit || ''), colX + (columns[2] / 2), cursorY + 4.7, { align: 'center' });
            colX += columns[2];
            pdf.text(String(rowData.description || ''), colX + 1.2, cursorY + 4.7);
            colX += columns[3];
            pdf.text(formatMoney(rowData.unitCost), colX + columns[4] - 1.2, cursorY + 4.7, { align: 'right' });
            colX += columns[4];
            pdf.text(formatMoney(rowData.totalCost), colX + columns[5] - 1.2, cursorY + 4.7, { align: 'right' });

            cursorY += bodyRowH;
        });

        cursorY += 5;
        pdf.setFontSize(8.3);
        pdf.text('Canvassed by:', marginX, cursorY);
        pdf.text('Very truly yours,', marginX + 120, cursorY);
        cursorY += 6;

        const canvasserNames = [
            canvassedBy.loggedInUser || `${employee?.first_name || ''} ${employee?.last_name || ''}`.trim(),
            ...(Array.isArray(canvassedBy.additionalNames) ? canvassedBy.additionalNames.filter(Boolean) : []),
        ].filter(Boolean);
        pdf.setFont('helvetica', 'bold');
        pdf.text(canvasserNames.join(', '), marginX, cursorY);
        pdf.text((approver.name || '').toUpperCase(), marginX + 120, cursorY);
        cursorY += 4;
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(7.8);
        pdf.text('Canvasser', marginX, cursorY);
        pdf.text(approver.title || 'BAC Chairperson', marginX + 120, cursorY);
        cursorY += 8;

        pdf.setFontSize(7.5);
        pdf.text(`NAME WITH SIGNATURE: ${contactName}`, marginX, cursorY);
        pdf.text('PLEASE ANSWER:', marginX + 78, cursorY);
        pdf.text('PAYMENT INFORMATION', marginX + 128, cursorY);
        cursorY += 4.5;
        pdf.text(`POSITION: ${contactPosition}`, marginX, cursorY);
        pdf.text(`[${requirements.vat ? 'x' : ' '}] VAT     [${requirements.vat ? ' ' : 'x'}] NON-VAT`, marginX + 78, cursorY);
        pdf.text('(PREFERABLY LANDBANK)', marginX + 128, cursorY);
        cursorY += 4.5;
        pdf.text(`DATE: ${contactDate}`, marginX, cursorY);
        pdf.text(`[${requirements.businessPermit ? 'x' : ' '}] BUSINESS/MAYOR\'S PERMIT`, marginX + 78, cursorY);
        cursorY += 4.5;
        pdf.text(`TIN NO.: ${contactTinNo}`, marginX, cursorY);
        pdf.text(`[${requirements.taxClearance ? 'x' : ' '}] TAX CLEARANCE`, marginX + 78, cursorY);
        cursorY += 4.5;
        pdf.text(`PHONE / MOBILE NUMBER: ${contactPhone}`, marginX, cursorY);
        pdf.text(`[${requirements.philReg ? 'x' : ' '}] PHILGEPS REGISTRATION`, marginX + 78, cursorY);
        cursorY += 4.5;
        pdf.text(`EMAIL ADDRESS (REQUIRED): ${contactEmail}`, marginX, cursorY);
        cursorY += 4.5;
        pdf.text(`Mode of Payment/Terms: ${paymentTerms}`, marginX, cursorY);

        return pdf.output('blob');
    };

    const generatePdfPreview = async () => {
        if (!documentRef.current) {
            console.error('Document ref is not available');
            return null;
        }
        setPdfLoading(true);

        try {
            const isPrDocument = selectedRequest && (selectedRequest.isPr || isApprovedPrRequest(selectedRequest));
            const isRfqDocument = selectedRequest && isApprovedRfqRequest(selectedRequest);

            if (isRfqDocument) {
                const pdfBlob = await buildRfqPdfBlob(selectedRequest);
                if (pdfPreviewUrl) {
                    URL.revokeObjectURL(pdfPreviewUrl);
                }
                const url = URL.createObjectURL(pdfBlob);
                setPdfPreviewUrl(url);
                return url;
            }

            if (isPrDocument) {
                const pdfBlob = await buildPrPdfBlob(selectedRequest);
                if (pdfPreviewUrl) {
                    URL.revokeObjectURL(pdfPreviewUrl);
                }
                const url = URL.createObjectURL(pdfBlob);
                setPdfPreviewUrl(url);
                return url;
            }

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
            const originalTextColor = documentRef.current.style.color;
            const parentElement = documentRef.current.parentElement;
            const originalParentBackground = parentElement?.style.background;
            const originalParentBackgroundColor = parentElement?.style.backgroundColor;

            // Force high-contrast text for captured PDFs.
            const textElements = Array.from(documentRef.current.querySelectorAll('*'));
            const originalElementColors = textElements.map((el) => el.style.color);

            // Apply clean styles for PDF capture
            documentRef.current.style.background = 'white';
            documentRef.current.style.backgroundColor = 'white';
            documentRef.current.style.color = '#000000';
            if (parentElement) {
                parentElement.style.background = 'white';
                parentElement.style.backgroundColor = 'white';
            }
            textElements.forEach((el) => {
                el.style.color = '#000000';
            });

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
            documentRef.current.style.color = originalTextColor;
            if (parentElement) {
                parentElement.style.background = originalParentBackground || '';
                parentElement.style.backgroundColor = originalParentBackgroundColor || '';
            }
            textElements.forEach((el, index) => {
                el.style.color = originalElementColors[index] || '';
            });

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const isPrDocumentCapture = selectedRequest && (selectedRequest.isPr || isApprovedPrRequest(selectedRequest));
            const isPcvDocumentCapture = selectedRequest && isPcvRequest(selectedRequest);

            if (isPrDocumentCapture) {
                pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            } else {
                const imgWidth = canvas.width;
                const imgHeight = canvas.height;
                const topGapMm = isPcvDocumentCapture ? 15 : 0;
                const usableHeight = pdfHeight - topGapMm;
                const ratio = Math.min(pdfWidth / imgWidth, usableHeight / imgHeight);
                const imgX = (pdfWidth - imgWidth * ratio) / 2;
                const imgY = topGapMm;

                pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
            }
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

        const isPcvOrLiquidation = selectedRequest && isPcvRequest(selectedRequest);
        const url = isPcvOrLiquidation
            ? await generatePdfPreview()
            : (pdfPreviewUrl || await generatePdfPreview());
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

    const handleDownloadPdf = async () => {
        const isPcvOrLiquidation = selectedRequest && isPcvRequest(selectedRequest);
        const url = isPcvOrLiquidation
            ? await generatePdfPreview()
            : (pdfPreviewUrl || await generatePdfPreview());
        if (!url) return;

        const requestCode = selectedRequest?.request_code || selectedRequest?.id || 'request';
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = `${requestCode}-approved-document.pdf`;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
    };

    const selectedFormData = selectedRequest ? (parseFormData(selectedRequest.form_data) || {}) : null;
    const underlineStyle = {
        display: 'inline-block',
        borderBottom: '1px solid #000',
        padding: '0 2px 4px',
        lineHeight: '1.45',
        verticalAlign: 'baseline',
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
    const sortedLiquidated = sortRequestsDesc(requests.liquidated);

    const approvedViewMap = {
        approved: sortedApproved,
    };

    const rejectedViewMap = {
        rejected: sortedRejected,
    };

    const pendingViewMap = {
        pending: sortedPending,
    };

    const approvedHeadingMap = {
        approved: 'Approved Requests',
    };

    const rejectedHeadingMap = {
        rejected: 'Rejected Requests',
    };

    const pendingHeadingMap = {
        pending: 'Pending Requests',
    };

    // Define the handlePendingRequestClick function
    const handlePendingRequestClick = (request) => {
        setSelectedRequest({ ...request, requestType: 'pending' });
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

                {successMessage && (
                    <div className="fixed top-5 left-1/2 transform -translate-x-1/2 bg-green-200 text-black px-8 py-3 rounded-full font-black uppercase text-sm italic shadow-lg z-[1000]">
                        {successMessage}
                    </div>
                )}

                <main className="w-full mt-20 px-8 pt-0 pb-2">
                    {/* VIEW Button - Hidden when toggle is open */}
                    {!showRequestToggle && (
                        <div className="flex justify-end mb-8 -mt-12">
                            <button
                                onClick={() => setShowRequestToggle(true)}
                                className="flex items-center justify-center gap-2 bg-white text-[#091538] px-10 py-2.5 rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-105 font-bold text-base italic"
                            >
                                <span>VIEW REQUEST STATUS</span>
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
                                    href="/employee/accounting/request"
                                    className="w-full max-w-[420px] h-[120px] bg-white rounded-[20px] shadow-2xl flex items-center justify-center relative transition-all hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-blue-200"
                                >
                                    <span className="font-black text-[#091538] text-2xl uppercase tracking-tight">Accounting</span>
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
                                        <option value="pending">Pending</option>
                                        <option value="approved">Approved</option>
                                        <option value="rejected">Rejected</option>
                                        <option value="liquidation">Liquidation</option>
                                    </select>
                                </div>

                                {/* Display selected request type */}
                                {Object.prototype.hasOwnProperty.call(approvedViewMap, selectedRequestType) && (
                                    <div className="bg-white rounded-[20px] shadow-xl overflow-hidden">
                                        <div className="bg-green-500 px-5 py-3">
                                            <div className="flex items-center gap-2">
                                                <Check size={20} className="text-white font-bold" />
                                                <h3 className="font-bold text-white text-lg">{approvedHeadingMap[selectedRequestType]}</h3>
                                            </div>
                                        </div>
                                        <div className="p-4 space-y-2 h-[480px] overflow-y-auto">
                                            {approvedViewMap[selectedRequestType].length > 0 ? (
                                                approvedViewMap[selectedRequestType].map((req) => (
                                                    <div
                                                        key={req.id}
                                                        onClick={() => handleApprovedCardClick(req)}
                                                        className={`p-3 bg-gray-50 rounded-lg border-l-4 hover:bg-gray-100 transition-colors cursor-pointer ${
    isPcvRequest(req)
        ? 'border-blue-500'
        : req.form_type === 'HR Request'
            ? 'border-purple-500'
                : 'border-yellow-500'
}`}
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
                : 'bg-gray-200 text-gray-500'
}`}>
    {isPcvRequest(req) ? 'PCV' : req.form_type === 'HR Request' ? 'HR' : req.form_type}
</span>
                                                        </div>
                                                        <p className="text-xs text-gray-500 mt-0.5">
                                                            {req.form_type}
                                                        </p>
                                                        <p className="text-xs text-gray-600 mt-1">
                                                            {req.date}
                                                        </p>
                                                        {req.form_type === 'RFQ' && (req.rfq_number || req.control_number) && (
                                                            <p className="text-xs text-gray-600 mt-1 font-medium">
                                                                {req.rfq_number ? `RFQ No: ${req.rfq_number}` : `Control No: ${req.control_number}`}
                                                            </p>
                                                        )}
                                                        {req.has_submitted_rfq && (
                                                            <p className={`text-xs font-semibold mt-1 ${getRfqStatusClass(req.rfq_status)}`}>
                                                                {req.rfq_status ? getRfqStatusLabel(req.rfq_status) : 'RFQ already submitted'}
                                                            </p>
                                                        )}
                                                        {isApprovedPrRequest(req) && (
                                                            <div className="mt-2">
                                                                <button
                                                                    type="button"
                                                                    onClick={(event) => handleCreateRfqClick(event, req)}
                                                                    className="text-xs font-bold uppercase tracking-wide px-3 py-1.5 rounded-md bg-[#091538] text-white hover:opacity-90 transition-opacity"
                                                                >
                                                                    Create RFQ
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                ))
                                            ) : (
                                                <p className="text-sm text-gray-500 italic text-center py-3">
                                                    No {approvedHeadingMap[selectedRequestType].toLowerCase()}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {Object.prototype.hasOwnProperty.call(rejectedViewMap, selectedRequestType) && (
                                    <div className="bg-white rounded-[20px] shadow-xl overflow-hidden">
                                        <div className="bg-red-500 px-5 py-3">
                                            <div className="flex items-center gap-2">
                                                <X size={20} className="text-white font-bold" />
                                                <h3 className="font-bold text-white text-lg">{rejectedHeadingMap[selectedRequestType]}</h3>
                                            </div>
                                        </div>
                                        <div className="p-4 space-y-2 h-[480px] overflow-y-auto">
                                            {rejectedViewMap[selectedRequestType].length > 0 ? (
                                                rejectedViewMap[selectedRequestType].map((req) => (
                                                    <div
                                                        key={req.id}
                                                        onClick={() => handleViewRejectedRequest(req)}
                                                        className={`p-3 bg-gray-50 rounded-lg border-l-4 hover:bg-gray-100 transition-colors cursor-pointer ${
    isPcvRequest(req)
        ? 'border-blue-500'
        : req.form_type === 'HR Request'
            ? 'border-purple-500'
                : 'border-yellow-500'
}`}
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
                : 'bg-gray-200 text-gray-500'
}`}>
    {isPcvRequest(req) ? 'PCV' : req.form_type === 'HR Request' ? 'HR' : req.form_type}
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
                                                    No {rejectedHeadingMap[selectedRequestType].toLowerCase()}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {Object.prototype.hasOwnProperty.call(pendingViewMap, selectedRequestType) && (
                                    <div className="bg-white rounded-[20px] shadow-xl overflow-hidden">
                                        <div className="bg-yellow-500 px-5 py-3">
                                            <div className="flex items-center gap-2">
                                                <Clock size={20} className="text-white font-bold" />
                                                <h3 className="font-bold text-white text-lg">{pendingHeadingMap[selectedRequestType]}</h3>
                                            </div>
                                        </div>
                                        <div className="p-4 space-y-2 h-[480px] overflow-y-auto">
                                            {pendingViewMap[selectedRequestType].length > 0 ? (
                                                pendingViewMap[selectedRequestType].map((req) => (
                                                    <div
                                                        key={req.id}
                                                        onClick={() => handlePendingRequestClick(req)}
                                                        className={`p-3 bg-gray-50 rounded-lg border-l-4 hover:bg-gray-100 transition-colors cursor-pointer ${
                isPcvRequest(req)
                    ? 'border-blue-500'
                    : req.form_type === 'HR Request'
                        ? 'border-purple-500'
                            : 'border-yellow-500'
            }`}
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
                            : 'bg-gray-200 text-gray-500'
            }`}>
                                                                { req.form_type === 'HR Request' ? 'HR' : req.form_type === 'PCV Request' ? 'PCV' : req.form_type}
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
                                                    No {pendingHeadingMap[selectedRequestType].toLowerCase()}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {selectedRequestType === 'liquidation' && (
                                    <div className="bg-white rounded-[20px] shadow-xl overflow-hidden">
                                        <div className="bg-blue-500 px-5 py-3">
                                            <div className="flex items-center gap-2">
                                                <span className="text-white font-bold">💧</span>
                                                <h3 className="font-bold text-white text-lg">Liquidated Forms</h3>
                                            </div>
                                        </div>
                                        <div className="p-4 space-y-2 h-[480px] overflow-y-auto">
                                            {sortedLiquidated.length > 0 ? (
                                                sortedLiquidated.map((req) => (
                                                    <div
                                                        key={req.id}
                                                        onClick={() => handleLiquidatedCardClick(req)}
                                                        className={`p-3 bg-gray-50 rounded-lg border-l-4 hover:bg-gray-100 transition-colors cursor-pointer ${
                            isPcvRequest(req)
                                ? 'border-blue-500'
                                : req.form_type === 'HR Request'
                                ? 'border-purple-500'
                                : 'border-yellow-500'
                        }`}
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
                                    : 'bg-gray-200 text-gray-500'
                            }`}>
                                                                {req.form_type}
                                                            </span>
                                                        </div>
                                                        <p className="text-xs text-gray-500 mt-0.5">
                                                            {req.form_type}
                                                        </p>
                                                        <p className="text-xs text-gray-600 mt-1">
                                                            {req.date}
                                                        </p>
                                                        {req.pcv_no && (
                                                            <p className="text-xs text-gray-600 mt-1 font-medium">
                                                                PCV No: {req.pcv_no}
                                                            </p>
                                                        )}
                                                    </div>
                                                ))
                                            ) : (
                                                <p className="text-sm text-gray-500 italic text-center py-3">
                                                    No liquidated forms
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
                            ) : (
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
                                    {selectedRequest.requestType === 'rejected' && (
                                        <div className="px-8 pt-5 pb-0 bg-white">
                                            <div className="bg-red-50 border border-red-300 rounded-lg p-4">
                                                <p className="text-sm font-bold text-red-800 uppercase tracking-wide">Reason for Rejection</p>
                                                <p className="text-sm text-red-700 mt-2 leading-relaxed">{selectedRequest.rejection_reason || 'No reason provided.'}</p>
                                            </div>
                                        </div>
                                    )}
                                    {(selectedRequest.requestType === 'approved' || selectedRequest.requestType === 'liquidation') && (isHrRequest(selectedRequest) || isPcvRequest(selectedRequest) || isConpcaRequest(selectedRequest) || selectedRequest.isPr || isApprovedPrRequest(selectedRequest) || isApprovedRfqRequest(selectedRequest)) && (
                                        <div className="px-8 pt-5 pb-0 bg-white">
                                            <div className="flex gap-4">
                                                <button
                                                    onClick={() => {
                                                        setShowModal(false);
                                                        setSelectedRequest(null);
                                                    }}
                                                    className="flex-1 bg-[#091538] text-white font-black py-3 rounded-lg hover:opacity-90 transition-all uppercase tracking-widest"
                                                >
                                                    Close
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={handlePrintPdf}
                                                    disabled={pdfLoading}
                                                    className="flex-1 bg-gray-600 text-white font-black py-3 rounded-lg hover:bg-gray-700 transition-all uppercase tracking-widest disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    {pdfLoading ? 'Preparing...' : 'Print PDF'}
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
                                                <p className="text-xs text-gray-500 mt-2">Generate the PDF preview first to enable download/print.</p>
                                            )}
                                        </div>
                                    )}
                                    {selectedRequest.requestType === 'approved' && !isHrRequest(selectedRequest) && !isPcvRequest(selectedRequest) && !isConpcaRequest(selectedRequest) && !selectedRequest.isPr && !isApprovedPrRequest(selectedRequest) && !isApprovedRfqRequest(selectedRequest) && (
                                        <div className="px-8 pt-5 pb-0 bg-white flex flex-wrap gap-3">
                                            <button
                                                onClick={handlePrintPdf}
                                                disabled={pdfLoading}
                                                className="px-4 py-2 rounded-lg bg-[#091538] text-white font-semibold hover:bg-[#0d1f47] disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                {pdfLoading ? 'Preparing PDF...' : 'Print PDF'}
                                            </button>
                                            <button
                                                onClick={handleDownloadPdf}
                                                disabled={pdfLoading}
                                                className="px-4 py-2 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                {pdfLoading ? 'Preparing PDF...' : 'Download PDF'}
                                            </button>
                                        </div>
                                    )}
                                    <div className="p-8 bg-gray-50">
                                        {isHrRequest(selectedRequest) && selectedFormData ? (
                                            <div className="bg-gray-100 p-4 rounded-lg overflow-y-auto flex items-center justify-center">
                                                <div ref={documentRef} className="bg-white p-6" style={{ width: '8.5in', minHeight: '11in', fontSize: '11px', lineHeight: '1.4' }}>
                                                <div className="flex items-center gap-2 mb-3">
                                                    <img src="/images/tnf.png" alt="Logo 1" style={{ height: '55px', width: '55px', objectFit: 'contain' }} />
                                                    <img src="/images/bp.png" alt="Logo 2" style={{ height: '45px', width: '45px', objectFit: 'contain' }} />
                                                </div>

                                                <div className="text-right mb-1" style={{ fontSize: '10px' }}>
                                                    <p className="font-semibold">{selectedRequest.request_code || 'DMW-HRMO-PERSONNEL-A-RQST-25-01-000_'}</p>
                                                </div>
                                                <div className="text-center mb-1">
                                                    <h3 className="font-bold">DOCUMENT REQUEST FORM</h3>
                                                </div>
                                                <div className="text-right mb-4" style={{ fontSize: '10px' }}>
                                                    <p>Date: <span style={{ ...underlineStyle, minWidth: '80px', textAlign: 'center', marginLeft: '5px' }}>{selectedFormData.date || ''}</span></p>
                                                </div>

                                                <div className="mb-3" style={{ fontSize: '9px', lineHeight: '1.3' }}>
                                                    <p>Human Resource Management Office</p>
                                                    <p>Finance and Administrative Division</p>
                                                    <p>Department of Migrant Workers</p>
                                                    <p>Regional Office 10</p>
                                                </div>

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

                                                <div className="mb-3" style={{ fontSize: '10px' }}>
                                                    <p>Purpose: <span style={{ ...underlineStyle, minWidth: '300px', marginLeft: '5px' }}>{selectedFormData.purpose || ''}</span></p>
                                                </div>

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

                                                <div className="mb-4" style={{ fontSize: '10px' }}>
                                                    <div className="flex justify-between items-start">
                                                        <div>
                                                            <p>Contact no.: <span style={{ ...underlineStyle, minWidth: '120px', marginLeft: '5px' }}>{selectedFormData.contactNo || ''}</span></p>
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

                                                <div className="my-2">
                                                    <div style={{ borderBottom: '1px solid #000' }}></div>
                                                </div>

                                                <div className="mb-3">
                                                    <p className="font-bold text-center mb-2" style={{ fontSize: '9px' }}>PLEASE FILL-OUT COMPLETELY FOR VALIDATION PURPOSES.</p>

                                                    <div style={{ fontSize: '9px' }}>
                                                        <div className="mb-2">
                                                            <p className="mb-1">NAME:</p>
                                                            <div className="flex gap-2">
                                                                {[
                                                                    { value: selectedFormData.firstName || '', label: 'FIRST NAME', flexClass: 'flex-1' },
                                                                    ...(selectedFormData.middleName ? [{ value: selectedFormData.middleName, label: 'MIDDLE NAME', flexClass: 'flex-1' }] : []),
                                                                    { value: selectedFormData.familyName || '', label: 'FAMILY NAME', flexClass: 'flex-1' },
                                                                    ...(selectedFormData.suffix ? [{ value: selectedFormData.suffix, label: 'SUFFIX', flexClass: 'flex-[0.7]' }] : []),
                                                                ].map((field) => (
                                                                    <div key={field.label} className={`${field.flexClass} text-center`}>
                                                                        <p style={{ ...underlineStyle, fontSize: '8px', width: '100%' }}>{field.value}</p>
                                                                        <p style={{ fontSize: '7px', marginTop: '2px' }}>({field.label})</p>
                                                                    </div>
                                                                ))}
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
                                        ) : isConpcaRequest(selectedRequest) && selectedRequest ? (
                                            <div className="bg-gray-100 p-4 rounded-lg overflow-y-auto flex items-center justify-center">
                                                <div ref={documentRef} className="bg-white" style={{ width: '210mm', minHeight: '297mm', padding: '28mm 24mm 24mm 24mm', fontSize: '16px', lineHeight: '1.5', color: '#000000' }}>
                                                    {(() => {
                                                        const conpcaEmployeeName = selectedRequest.cnpca_employee_name || `${employee?.first_name || ''} ${employee?.last_name || ''}`.trim();
                                                        const conpcaEmployeePosition = selectedRequest.cnpca_employee_position || employee?.designation || '';
                                                        const conpcaIssuedPlace = selectedRequest.cnpca_issued_place || 'Cagayan de Oro City';
                                                        const conpcaSignatoryName = selectedRequest.cnpca_signatory_name || 'Accounting Head';
                                                        const conpcaSignatoryPosition = selectedRequest.cnpca_signatory_position || 'Accountant-Designate';
                                                        const { dayWithSuffix, monthYear } = formatConpcaIssuedDateParts(selectedRequest.cnpca_issued_date);

                                                        return (
                                                            <>
                                                                <h2 className="text-center font-bold" style={{ fontSize: '36px', marginTop: '8mm', marginBottom: '18mm', letterSpacing: '0.5px', color: '#000000' }}>CERTIFICATION</h2>

                                                                <p className="font-semibold" style={{ marginBottom: '16mm', color: '#000000' }}>TO WHOM IT MAY CONCERN:</p>

                                                                <div style={{ margin: '0 auto', maxWidth: '150mm', fontSize: '14px', color: '#000000' }}>
                                                                    <p style={{ textIndent: '12mm', marginBottom: '5mm', textAlign: 'justify' }}>
                                                                        This is to certify that, based on the records as of this date, Ms.
                                                                        <span className="font-semibold underline" style={{ marginLeft: '6px' }}>{conpcaEmployeeName}</span>,
                                                                        <span style={{ marginLeft: '6px', fontStyle: 'italic' }}>{conpcaEmployeePosition}</span>, has no outstanding or unliquidated cash advances for travel on record.
                                                                    </p>

                                                                    <p style={{ textIndent: '12mm', marginBottom: '5mm', textAlign: 'justify' }}>
                                                                        This certification is issued in connection with her application for cash advance and for whatever legal purpose it may serve.
                                                                    </p>

                                                                    <p style={{ textIndent: '12mm', textAlign: 'justify' }}>
                                                                        Issued this <span className="font-semibold">{dayWithSuffix}</span> day of <span className="font-semibold">{monthYear}</span> at {conpcaIssuedPlace}.
                                                                    </p>
                                                                </div>

                                                                <div style={{ marginTop: '28mm', textAlign: 'center' }}>
                                                                    <p className="font-semibold underline" style={{ fontSize: '15px', color: '#000000' }}>{conpcaSignatoryName}</p>
                                                                    <p style={{ fontSize: '14px', color: '#000000' }}>{conpcaSignatoryPosition}</p>
                                                                </div>
                                                            </>
                                                        );
                                                    })()}
                                                </div>
                                            </div>
                                        ) : isApprovedRfqRequest(selectedRequest) && selectedRequest ? (
                                            <div className="bg-gray-100 p-4 rounded-lg overflow-y-auto flex items-center justify-center">
                                                <div ref={documentRef} className="bg-white" style={{ width: '210mm', minHeight: '297mm', padding: '8mm', color: '#000' }}>
                                                    {(() => {
                                                        const rfqData = parseFormData(selectedRequest.form_data) || {};
                                                        const businessName = rfqData.businessName || selectedRequest.business_name || '';
                                                        const rfqDate = rfqData.date || selectedRequest.request_date || selectedRequest.date || '';
                                                        const address = rfqData.address || selectedRequest.address || '';
                                                        const items = Array.isArray(rfqData.items) ? rfqData.items : (Array.isArray(selectedRequest.items) ? selectedRequest.items : []);
                                                        const canvassedBy = rfqData.canvassedBy || selectedRequest.canvassed_by || {};
                                                        const communicatedByRaw = rfqData.communicatedBy ?? selectedRequest.communicated_by ?? [];
                                                        const communicatedBy = Array.isArray(communicatedByRaw) ? communicatedByRaw : [communicatedByRaw];
                                                        const contact = communicatedBy[0] || {};
                                                        const approver = rfqData.approver || rfqData.approved_by || selectedRequest.approved_by || {};
                                                        const requirements = rfqData.requirements || selectedRequest.requirements || {};
                                                        const paymentTerms = rfqData.paymentTerms || selectedRequest.payment_terms || '';
                                                        const contactName = contact.name || contact.fullName || '';
                                                        const contactPosition = contact.position || contact.title || '';
                                                        const contactTinNo = contact.tinNo || contact.tin || '';
                                                        const contactPhone = contact.phone || contact.mobile || contact.mobileNo || '';
                                                        const contactEmail = contact.email || contact.emailAddress || '';
                                                        const contactDate = contact.date || rfqDate || '';
                                                        const rfqLeftLogoCandidates = [
                                                            '/images/tno.png',
                                                            '/images/tnf.png',
                                                        ];
                                                        const rfqRightLogoCandidates = [
                                                            '/images/bp.png',
                                                        ];

                                                        const rows = [...items];
                                                        while (rows.length < 14) rows.push({});
                                                        const rfqBorder = '0.4px solid #444';

                                                        const formatMoney = (value) => {
                                                            const num = Number(value);
                                                            return Number.isFinite(num)
                                                                ? num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                                                                : '';
                                                        };

                                                        const canvasserNames = [
                                                            canvassedBy.loggedInUser || `${employee?.first_name || ''} ${employee?.last_name || ''}`.trim(),
                                                            ...(Array.isArray(canvassedBy.additionalNames) ? canvassedBy.additionalNames.filter(Boolean) : []),
                                                        ].filter(Boolean).join(', ');

                                                        return (
                                                            <>
                                                                <div style={{ border: rfqBorder, borderBottom: 'none', height: '82px', display: 'grid', gridTemplateColumns: '58px 1fr 58px', alignItems: 'center', padding: '4px 8px' }}>
                                                                    <img
                                                                        src={rfqLeftLogoCandidates[0]}
                                                                        alt="DMW Logo"
                                                                        data-fallback-index="0"
                                                                        style={{ width: '52px', height: '70px', objectFit: 'contain', justifySelf: 'start' }}
                                                                        onError={(event) => {
                                                                            const currentIndex = Number(event.currentTarget.dataset.fallbackIndex || '0');
                                                                            const nextIndex = currentIndex + 1;
                                                                            if (nextIndex < rfqLeftLogoCandidates.length) {
                                                                                event.currentTarget.dataset.fallbackIndex = String(nextIndex);
                                                                                event.currentTarget.src = rfqLeftLogoCandidates[nextIndex];
                                                                            }
                                                                        }}
                                                                    />
                                                                    <div style={{ textAlign: 'center', lineHeight: 1.25 }}>
                                                                        <div style={{ fontSize: '10px' }}>Republic of the Philippines</div>
                                                                        <div style={{ fontSize: '16px', fontWeight: 700, letterSpacing: '0.2px' }}>DEPARTMENT OF MIGRANT WORKERS</div>
                                                                        <div style={{ fontSize: '10px' }}>Regional Office X</div>
                                                                        <div style={{ fontSize: '8px' }}>YMCA Building, #91 J. Pacana St., Cagayan de Oro City, Misamis Oriental</div>
                                                                    </div>
                                                                    <img
                                                                        src={rfqRightLogoCandidates[0]}
                                                                        alt="Bagong Pilipinas"
                                                                        style={{ width: '50px', height: '64px', objectFit: 'contain', justifySelf: 'end' }}
                                                                    />
                                                                </div>

                                                                <div style={{ border: rfqBorder, borderBottom: 'none', textAlign: 'center', padding: '10px 7px', fontWeight: 700, fontSize: '14px' }}>Request for Quotation</div>

                                                                <div style={{ border: rfqBorder, borderBottom: 'none', display: 'grid', gridTemplateColumns: '1fr 220px', fontSize: '10px' }}>
                                                                    <div style={{ borderRight: rfqBorder, padding: '5px' }}>
                                                                        <div style={{ borderBottom: rfqBorder, paddingBottom: '3px' }}>(BUSINESS NAME)</div>
                                                                        <div style={{ paddingTop: '4px' }}>{businessName}</div>
                                                                    </div>
                                                                    <div style={{ padding: '5px' }}>
                                                                        <div style={{ borderBottom: rfqBorder, paddingBottom: '3px' }}>(DATE)</div>
                                                                        <div style={{ paddingTop: '4px' }}>{rfqDate}</div>
                                                                    </div>
                                                                </div>

                                                                <div style={{ border: rfqBorder, borderBottom: 'none', fontSize: '10px', padding: '5px' }}>
                                                                    <span style={{ marginRight: '10px' }}>(ADDRESS)</span>
                                                                    <span>{address}</span>
                                                                </div>

                                                                <div style={{ border: rfqBorder, borderBottom: 'none', fontSize: '9px', padding: '4px 6px' }}>
                                                                    Please furnish us your quotation (Government Price) of Articles mentioned hereunder for an immediate purchase.
                                                                </div>

                                                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '9px' }}>
                                                                    <thead>
                                                                        <tr>
                                                                            <th style={{ border: rfqBorder, width: '6%' }}>Seq No.</th>
                                                                            <th style={{ border: rfqBorder, width: '6%' }}>Qty</th>
                                                                            <th style={{ border: rfqBorder, width: '6%' }}>Unit</th>
                                                                            <th style={{ border: rfqBorder, width: '48%' }}>Item Description</th>
                                                                            <th style={{ border: rfqBorder, width: '17%' }}>Unit Cost</th>
                                                                            <th style={{ border: rfqBorder, width: '17%' }}>Total Cost</th>
                                                                        </tr>
                                                                    </thead>
                                                                    <tbody>
                                                                        {rows.map((item, idx) => (
                                                                            <tr key={`rfq-row-${idx}`} style={{ height: '22px' }}>
                                                                                <td style={{ border: rfqBorder, textAlign: 'center' }}>{item.seqNo || (item.description ? idx + 1 : '')}</td>
                                                                                <td style={{ border: rfqBorder, textAlign: 'center' }}>{item.qty || item.quantity || ''}</td>
                                                                                <td style={{ border: rfqBorder, textAlign: 'center' }}>{item.unit || ''}</td>
                                                                                <td style={{ border: rfqBorder, padding: '0 4px' }}>{item.description || ''}</td>
                                                                                <td style={{ border: rfqBorder, textAlign: 'right', paddingRight: '4px' }}>{formatMoney(item.unitCost ?? item.unit_cost)}</td>
                                                                                <td style={{ border: rfqBorder, textAlign: 'right', paddingRight: '4px' }}>{formatMoney(item.totalCost ?? item.total_cost ?? item.amount)}</td>
                                                                            </tr>
                                                                        ))}
                                                                    </tbody>
                                                                </table>

                                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', fontSize: '10px', marginTop: '10px' }}>
                                                                    <div>
                                                                        <div style={{ marginBottom: '10px' }}>Canvassed by:</div>
                                                                        <div style={{ fontWeight: 700 }}>{canvasserNames}</div>
                                                                        <div>Canvasser</div>
                                                                    </div>
                                                                    <div style={{ textAlign: 'left' }}>
                                                                        <div style={{ marginBottom: '10px' }}>Very truly yours,</div>
                                                                        <div style={{ fontWeight: 700 }}>{(approver.name || '').toUpperCase()}</div>
                                                                        <div>{approver.title || 'BAC Chairperson'}</div>
                                                                    </div>
                                                                </div>

                                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginTop: '10px', fontSize: '9px' }}>
                                                                    <div>
                                                                        <p>NAME WITH SIGNATURE: {contactName}</p>
                                                                        <p>POSITION: {contactPosition}</p>
                                                                        <p>DATE: {contactDate}</p>
                                                                        <p>TIN NO.: {contactTinNo}</p>
                                                                        <p>PHONE / MOBILE NUMBER: {contactPhone}</p>
                                                                        <p>EMAIL ADDRESS (REQUIRED): {contactEmail}</p>
                                                                        <p style={{ marginTop: '6px' }}>Mode of Payment/Terms: {paymentTerms}</p>
                                                                    </div>
                                                                    <div>
                                                                        <p>PLEASE ANSWER:</p>
                                                                        <p>[{requirements.vat ? 'x' : ' '}] VAT &nbsp;&nbsp; [{requirements.vat ? ' ' : 'x'}] NON-VAT</p>
                                                                        <p>[{requirements.businessPermit ? 'x' : ' '}] BUSINESS/MAYOR'S PERMIT</p>
                                                                        <p>[{requirements.taxClearance ? 'x' : ' '}] TAX CLEARANCE</p>
                                                                        <p>[{requirements.philReg ? 'x' : ' '}] PHILGEPS REGISTRATION</p>
                                                                    </div>
                                                                    <div>
                                                                        <p>PAYMENT INFORMATION</p>
                                                                        <p>(PREFERABLY LANDBANK)</p>
                                                                        <p style={{ marginTop: '10px' }}>Contact Person: {contactName}</p>
                                                                        <p>Position: {contactPosition}</p>
                                                                        <p>Phone: {contactPhone}</p>
                                                                        <p>Email: {contactEmail}</p>
                                                                    </div>
                                                                </div>
                                                            </>
                                                        );
                                                    })()}
                                                </div>
                                            </div>
                                        ) : (selectedRequest.isPr || isApprovedPrRequest(selectedRequest)) && selectedRequest ? (
                                            <div className="bg-gray-200 p-4 rounded-none overflow-auto flex items-start justify-center">
                                                <div ref={documentRef} className="bg-white shrink-0" style={{ width: '210mm', minHeight: '297mm', height: '297mm', boxSizing: 'border-box', padding: '4mm 6.35mm', color: '#000000', margin: 0, overflow: 'hidden', border: '1px solid #777' }}>
                                                    {(() => {
                                                        const prFormData = parseFormData(selectedRequest.form_data) || {};
                                                        const prDepartment = selectedRequest.department || prFormData.department || '';
                                                        const prSection = selectedRequest.section || prFormData.section || '';
                                                        const prDate = selectedRequest.request_date || prFormData.request_date || selectedRequest.date || '';
                                                        const prNo = selectedRequest.pr_number || selectedRequest.request_code || 'Pending';
                                                        const purpose = selectedRequest.purpose || prFormData.purpose || '';
                                                        const items = Array.isArray(selectedRequest.items)
                                                            ? selectedRequest.items
                                                            : Array.isArray(prFormData.items)
                                                                ? prFormData.items
                                                                : [];
                                                        const requestedBy = selectedRequest.requested_by || prFormData.requested_by || {};
                                                        const approvedBy = selectedRequest.approved_by || prFormData.approved_by || {};

                                                        const totalAmount = items.reduce((sum, item) => {
                                                            const value = Number(item.totalCost ?? item.total_cost ?? item.amount ?? 0);
                                                            return Number.isFinite(value) ? sum + value : sum;
                                                        }, 0);

                                                        const formatMoney = (value) => {
                                                            const num = Number(value);
                                                            return Number.isFinite(num) ? num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '';
                                                        };

                                                        const getRequestedName = () => {
                                                            if (requestedBy.printedName) return requestedBy.printedName;
                                                            if (requestedBy.name) return requestedBy.name;
                                                            const fallback = `${selectedRequest.first_name || ''} ${selectedRequest.last_name || ''}`.trim();
                                                            return fallback;
                                                        };

                                                        const getRequestedDesignation = () => {
                                                            if (requestedBy.designation) return requestedBy.designation;
                                                            if (selectedRequest?.designation_name) return selectedRequest.designation_name;
                                                            if (selectedRequest?.designation) return selectedRequest.designation;
                                                            return selectedRequest?.submitted_by_head ? 'Department Head' : 'Employee';
                                                        };
                                                        const getApprovedName = () => approvedBy.printedName || approvedBy.name || '';
                                                        const getApprovedDesignation = () => approvedBy.designation || '';

                                                        const prHeaderImageCandidates = [
                                                            '/images/header.png',
                                                            '/FAD/public/images/header.png',
                                                            '/FAD/images/header.png',
                                                            '/images/header.png.png',
                                                        ];
                                                        const prHeaderHeight = '84px';

                                                        const minimumPrRows = 20;
                                                        const normalizedItems = items.map((item, idx) => ({
                                                            type: 'item',
                                                            index: idx,
                                                            stockNo: item.stockNo || item.stock_no || String(idx + 1),
                                                            unit: item.unit || '',
                                                            description: item.description || '',
                                                            quantity: item.quantity || item.qty || '',
                                                            unitCost: item.unitCost ?? item.unit_cost,
                                                            totalCost: item.totalCost ?? item.total_cost ?? item.amount,
                                                        }));

                                                        const rows = [...normalizedItems];
                                                        if (normalizedItems.length > 0) {
                                                            rows.push({
                                                                type: 'marker',
                                                                description: '***Nothing Follows***',
                                                            });
                                                        }

                                                        while (rows.length < minimumPrRows) {
                                                            rows.push({ type: 'blank' });
                                                        }
                                                        const prTableBorder = '0.4px solid #444';
                                                        const prSectionBorder = '0.4px solid #444';

                                                        return (
                                                            <>
                                                                <div style={{ borderBottom: prSectionBorder, height: prHeaderHeight, overflow: 'hidden' }}>
                                                                    <img
                                                                        src={prHeaderImageCandidates[0]}
                                                                        alt="DMW Header"
                                                                        data-fallback-index="0"
                                                                        style={{ width: '100%', height: '100%', objectFit: 'fill', display: 'block' }}
                                                                        onError={(event) => {
                                                                            const currentIndex = Number(event.currentTarget.dataset.fallbackIndex || '0');
                                                                            const nextIndex = currentIndex + 1;

                                                                            if (nextIndex < prHeaderImageCandidates.length) {
                                                                                event.currentTarget.dataset.fallbackIndex = String(nextIndex);
                                                                                event.currentTarget.src = prHeaderImageCandidates[nextIndex];
                                                                                return;
                                                                            }

                                                                            event.currentTarget.style.display = 'none';
                                                                            const fallback = event.currentTarget.nextElementSibling;
                                                                            if (fallback) fallback.style.display = 'grid';
                                                                        }}
                                                                    />
                                                                    <div style={{ display: 'none', gridTemplateColumns: '72px 1fr 72px', alignItems: 'center', height: '100%', padding: '0 8px' }}>
                                                                        <img src="/images/tnf.png" alt="DMW Seal" style={{ width: '56px', height: '56px', objectFit: 'contain' }} />
                                                                        <div style={{ textAlign: 'center', lineHeight: 1.2 }}>
                                                                            <div style={{ fontSize: '24px', fontWeight: 700, fontFamily: 'Times New Roman, serif' }}>Department of Migrant Workers</div>
                                                                            <div style={{ fontSize: '11px' }}>Republic of the Philippines</div>
                                                                        </div>
                                                                        <img src="/images/bp.png" alt="Bagong Pilipinas" style={{ width: '56px', height: '56px', objectFit: 'contain', justifySelf: 'end' }} />
                                                                    </div>
                                                                </div>

                                                                <div style={{ textAlign: 'center', borderBottom: prSectionBorder, padding: '8px', fontWeight: 700, letterSpacing: '0.5px' }}>PURCHASE REQUEST</div>

                                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', borderBottom: prSectionBorder, padding: '8px 10px', fontSize: '11px' }}>
                                                                    <div><strong>Department:</strong> {prDepartment}</div>
                                                                    <div><strong>PR No.:</strong> {prNo}</div>
                                                                    <div><strong>Date:</strong> {prDate}</div>
                                                                    <div><strong>Section:</strong> {prSection}</div>
                                                                    <div><strong>SAI No.:</strong></div>
                                                                    <div><strong>Date:</strong></div>
                                                                </div>

                                                                <table style={{ width: '100%', borderCollapse: 'collapse', borderSpacing: 0, fontSize: '11px' }}>
                                                                    <thead>
                                                                        <tr>
                                                                            <th style={{ border: prTableBorder, padding: '6px 4px' }}>Stock No.</th>
                                                                            <th style={{ border: prTableBorder, padding: '6px 4px' }}>Unit</th>
                                                                            <th style={{ border: prTableBorder, padding: '6px 4px' }}>Item Description</th>
                                                                            <th style={{ border: prTableBorder, padding: '6px 4px' }}>Quantity</th>
                                                                            <th style={{ border: prTableBorder, padding: '6px 4px' }}>Unit Cost</th>
                                                                            <th style={{ border: prTableBorder, padding: '6px 4px' }}>Total Cost</th>
                                                                        </tr>
                                                                    </thead>
                                                                    <tbody>
                                                                        {rows.map((row, idx) => (
                                                                            <tr key={`pr-item-${idx}`} style={{ height: '20px' }}>
                                                                                <td style={{ border: prTableBorder, padding: '4px' }}>{row.type === 'item' ? row.stockNo : ''}</td>
                                                                                <td style={{ border: prTableBorder, padding: '4px' }}>{row.type === 'item' ? row.unit : ''}</td>
                                                                                <td style={{ border: prTableBorder, padding: '4px', textAlign: row.type === 'marker' ? 'center' : 'left', fontStyle: row.type === 'marker' ? 'italic' : 'normal', fontWeight: 400 }}>{row.type === 'item' ? row.description : row.type === 'marker' ? row.description : ''}</td>
                                                                                <td style={{ border: prTableBorder, padding: '4px', textAlign: 'center' }}>{row.type === 'item' ? row.quantity : ''}</td>
                                                                                <td style={{ border: prTableBorder, padding: '4px', textAlign: 'right' }}>{row.type === 'item' ? formatMoney(row.unitCost) : ''}</td>
                                                                                <td style={{ border: prTableBorder, padding: '4px', textAlign: 'right' }}>{row.type === 'item' ? formatMoney(row.totalCost) : ''}</td>
                                                                            </tr>
                                                                        ))}
                                                                        <tr>
                                                                            <td colSpan={5} style={{ border: prTableBorder, padding: '6px', fontWeight: 400, textAlign: 'center' }}>TOTAL</td>
                                                                            <td style={{ border: prTableBorder, padding: '6px', fontWeight: 400, textAlign: 'right' }}>{formatMoney(totalAmount)}</td>
                                                                        </tr>
                                                                    </tbody>
                                                                </table>

                                                                <div style={{ borderBottom: prSectionBorder, padding: '8px 10px', minHeight: '58px', fontSize: '11px' }}>
                                                                    <strong>Purpose:</strong>
                                                                    <div style={{ marginTop: '4px', textAlign: 'justify' }}>{purpose}</div>
                                                                </div>

                                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', fontSize: '11px' }}>
                                                                    <div style={{ borderRight: prSectionBorder, padding: '10px', minHeight: '96px', textAlign: 'center' }}>
                                                                        <div style={{ marginBottom: '24px' }}><strong>Requested by:</strong></div>
                                                                        <div style={{ borderTop: prSectionBorder, paddingTop: '4px', fontWeight: 400 }}>{getRequestedName()}</div>
                                                                        <div>{getRequestedDesignation()}</div>
                                                                    </div>
                                                                    <div style={{ padding: '10px', minHeight: '96px', textAlign: 'center' }}>
                                                                        <div style={{ marginBottom: '24px' }}><strong>Approved by:</strong></div>
                                                                        <div style={{ borderTop: prSectionBorder, paddingTop: '4px', fontWeight: 400 }}>{getApprovedName()}</div>
                                                                        <div>{getApprovedDesignation()}</div>
                                                                    </div>
                                                                </div>
                                                            </>
                                                        );
                                                    })()}
                                                </div>
                                            </div>
                                        ) : isPcvRequest(selectedRequest) && selectedRequest ? (
                                            <div className="bg-gray-100 p-4 rounded-lg overflow-y-auto flex items-center justify-center">
                                                <div ref={documentRef} className="bg-white p-0" style={{ width: '210mm', minHeight: '297mm', paddingTop: '4mm', paddingLeft: '2mm', paddingRight: '2mm', paddingBottom: '2mm', fontSize: '13px', lineHeight: '1.5', color: '#000000', boxSizing: 'border-box', fontFamily: 'Times New Roman, Times, serif' }}>
                                                    <PcvLiquidationDocument documentData={selectedRequest} />
                                                </div>
                                            </div>
                                        ) : (
                                            <div ref={documentRef}>
                                                <h3 className="font-bold text-lg text-center mb-4">{selectedRequest.title}</h3>
                                                <p className="text-sm text-gray-600">Request Type: {selectedRequest.form_type}</p>
                                                <p className="text-sm text-gray-600">Request Date: {selectedRequest.date}</p>
                                                <p className="text-sm text-gray-600">Request Code: {selectedRequest.request_code}</p>
                                                <p className="text-sm text-gray-600">Details: {selectedFormData?.details || selectedRequest.form_data?.details || 'No additional details provided.'}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {rfqSubmittedModalMessage && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-60">
                        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
                            <div className="bg-[#091538] text-white px-6 py-4 flex items-center justify-between">
                                <h3 className="text-lg font-black uppercase tracking-wide">RFQ Notice</h3>
                                <button
                                    onClick={() => setRfqSubmittedModalMessage('')}
                                    className="p-1.5 hover:bg-[#0d1f47] rounded-full transition-colors"
                                    aria-label="Close RFQ notice"
                                >
                                    <X size={20} className="text-white" />
                                </button>
                            </div>
                            <div className="px-6 py-5">
                                <p className="text-sm text-gray-700 font-medium">{rfqSubmittedModalMessage}</p>
                                <div className="mt-5 flex justify-end">
                                    <button
                                        onClick={() => setRfqSubmittedModalMessage('')}
                                        className="px-4 py-2 rounded-lg bg-[#091538] text-white font-semibold hover:bg-[#0d1f47]"
                                    >
                                        OK
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}