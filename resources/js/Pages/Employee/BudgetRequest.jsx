import React, { useState, useEffect, useRef } from 'react';
import { Head, router } from '@inertiajs/react';
import Header from '../../Components/Header';

import { ArrowLeft } from 'react-feather';

export default function BudgetRequest({ employee, budgetRequest = null, isApproved: isApprovedProp = false, role = 'employee', unreadNotifications = 0 }) {
    const [formData, setFormData] = useState({
        pcvNo: '',
        pcvDate: new Date().toISOString().split('T')[0],
        entityName: 'DEPARTMENT OF MIGRANT WORKERS - REGION X',
        fundCluster: 'Regular Agency Fund',
        department: 'Budget',
        payeeOffice: '',
        address: '',
        responsibilityCenterCode: '40-001-030-0010',
        particulars: Array(1).fill(''),
        amounts: Array(1).fill(''),
        // Liquidation Section - To be filled upon liquidation
        totalAmountGranted: '',
        totalAmountPaidPerOR: '',
        amountRefunded: '',
        // Section A - Request Details
        requestedByName: '',
        requestedByPosition: '',
        approvedByName: '',
        approvedByPosition: '',
        // Section B - Paid by (Petty Cash Custodian/Head)
        paidByName: '',
        paidByPosition: 'Petty Cash Custodian',
        payeeName: '',
        payeeDate: new Date().toISOString().split('T')[0],
        // Section C - Received Refund / Reimbursement Paid
        receivedRefund: false,
        reimbursementPaid: false,
        // Section D - Liquidation Submitted / Reimbursement Received By
        liquidationSubmitted: false,
        reimbursementReceivedBy: '',
        reimbursementReceivedByDate: new Date().toISOString().split('T')[0],
        // Cash Received by - who actually received the cash
        cashReceivedBy: '',
        // Approval tracking
        status: 'pending',
    });

    const [isApproved, setIsApproved] = useState(isApprovedProp);
    const [isRejected, setIsRejected] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');
    const [isLiquidated, setIsLiquidated] = useState(false);
    const isHead = role === 'head';
    const fundClusterOptions = ['Regular Agency Fund'];
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [showPdfPreview, setShowPdfPreview] = useState(false);
    const [pdfPreviewUrl, setPdfPreviewUrl] = useState(null);
    const [pdfLoading, setPdfLoading] = useState(false);
    const documentRef = useRef(null);

    const parseJsonArray = (value) => {
        try {
            const parsed = typeof value === 'string' ? JSON.parse(value) : value;
            return Array.isArray(parsed) && parsed.length ? parsed : Array(1).fill('');
        } catch (e) {
            return Array(1).fill('');
        }
    };

    useEffect(() => {
        const fallbackName = employee
            ? [employee.first_name, employee.middle_name, employee.last_name, employee.suffix].filter(Boolean).join(' ')
            : '';

        if (budgetRequest) {
            setFormData((prev) => ({
                ...prev,
                pcvNo: budgetRequest.pcv_no ?? '',
                pcvDate: budgetRequest.pcv_date ?? prev.pcvDate,
                entityName: budgetRequest.entity_name ?? prev.entityName,
                fundCluster: budgetRequest.fund_cluster ?? 'Regular Agency Fund',
                payeeOffice: budgetRequest.payee_office ?? fallbackName,
                address: budgetRequest.address ?? '',
                responsibilityCenterCode: budgetRequest.responsibility_center_code ?? prev.responsibilityCenterCode,
                particulars: parseJsonArray(budgetRequest.particulars),
                amounts: parseJsonArray(budgetRequest.amounts),
                totalAmountGranted: budgetRequest.total_amount_granted ?? '',
                totalAmountPaidPerOR: budgetRequest.or_invoice_no ?? '',
                amountRefunded: budgetRequest.amount_refunded ?? '',
                requestedByName: budgetRequest.requested_by_name ?? fallbackName,
                requestedByPosition: budgetRequest.requested_by_position ?? '',
                approvedByName: budgetRequest.approved_by_name ?? '',
                approvedByPosition: budgetRequest.approved_by_position ?? '',
                paidByName: budgetRequest.paid_by_name ?? '',
                paidByPosition: budgetRequest.paid_by_position ?? prev.paidByPosition,
                cashReceivedBy: budgetRequest.cash_received_by ?? fallbackName,
                payeeName: budgetRequest.payee_name ?? fallbackName,
                payeeDate: budgetRequest.payee_date ?? prev.payeeDate,
                status: budgetRequest.status ?? 'pending',
            }));

            setIsApproved(budgetRequest.status === 'approved' || isApprovedProp);
                    setIsRejected(budgetRequest.status === 'rejected');
                    setRejectionReason(budgetRequest.rejection_reason ?? '');
                    setIsLiquidated(budgetRequest.status === 'liquidated');
        } else {
            setIsApproved(isApprovedProp);
        }
    }, [budgetRequest, isApprovedProp, employee]);

    const canFillLiquidation = budgetRequest?.status === 'approved' || budgetRequest?.status === 'rejected' || isApproved;
    const canSubmitLiquidation = !!formData.liquidationSubmitted && !!formData.reimbursementReceivedBy && !isLiquidated;
    
    // Determine if form is read-only (either rejected or liquidated)
    const isFormReadOnly = isRejected || isLiquidated;

    useEffect(() => {
        const granted = parseFloat(formData.totalAmountGranted || 0);
        const paid = parseFloat(formData.totalAmountPaidPerOR || 0);
        if (Number.isNaN(granted) || Number.isNaN(paid)) return;
        const refunded = (granted - paid).toFixed(2);
        setFormData((prev) => ({
            ...prev,
            amountRefunded: refunded,
        }));
    }, [formData.totalAmountGranted, formData.totalAmountPaidPerOR]);

    // Auto-fill employee information for new request
    useEffect(() => {
        if (employee && !budgetRequest) {
            const fullName = [employee.first_name, employee.middle_name, employee.last_name]
                .concat(employee.suffix ? [employee.suffix] : [])
                .filter(Boolean)
                .join(' ');

            setFormData((prev) => ({
                ...prev,
                requestedByName: fullName,
                payeeName: fullName,
                payeeOffice: fullName,
                cashReceivedBy: fullName,
            }));
        }
    }, [employee, budgetRequest]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        
        // For amount fields, only allow numbers and one decimal point
        if (name === 'totalAmountGranted' || name === 'totalAmountPaidPerOR') {
            const numericValue = value.replace(/[^0-9.]/g, '');
            const parts = numericValue.split('.');
            const sanitizedValue = parts.length > 2 
                ? parts[0] + '.' + parts.slice(1).join('') 
                : numericValue;
            
            setFormData((prev) => ({
                ...prev,
                [name]: sanitizedValue,
            }));
        } else {
            setFormData((prev) => ({
                ...prev,
                [name]: value,
            }));
        }
    };

    const handleParticularChange = (index, value) => {
        const newParticulars = [...formData.particulars];
        newParticulars[index] = value;
        setFormData((prev) => ({ ...prev, particulars: newParticulars }));
    };

    const handleAmountChange = (index, value) => {
        // Only allow numbers and decimal point
        const numericValue = value.replace(/[^0-9.]/g, '');
        
        // Ensure only one decimal point
        const parts = numericValue.split('.');
        const sanitizedValue = parts.length > 2 
            ? parts[0] + '.' + parts.slice(1).join('') 
            : numericValue;
        
        const newAmounts = [...formData.amounts];
        newAmounts[index] = sanitizedValue;
        setFormData((prev) => ({ ...prev, amounts: newAmounts }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        // Validation: Check required fields
        if (!formData.address || formData.address.trim() === '') {
            setErrorMessage('Please enter the Address field.');
            setTimeout(() => setErrorMessage(''), 3000);
            return;
        }
        
        if (!formData.approvedByName || formData.approvedByName.trim() === '') {
            setErrorMessage('Please enter the Name of Immediate Supervisor in the "Approved by" field.');
            setTimeout(() => setErrorMessage(''), 3000);
            return;
        }
        
        if (!formData.particulars[0] || formData.particulars[0].trim() === '') {
            setErrorMessage('Please enter the Particulars field.');
            setTimeout(() => setErrorMessage(''), 3000);
            return;
        }
        
        if (!formData.amounts[0] || formData.amounts[0].trim() === '') {
            setErrorMessage('Please enter the Amount field.');
            setTimeout(() => setErrorMessage(''), 3000);
            return;
        }
        
        router.post('/budget/submit', formData, {
            onSuccess: () => {
                setSuccessMessage('PCV submitted successfully and sent to head for approval!');
                const fullName = employee ? [employee.first_name, employee.middle_name, employee.last_name, employee.suffix]
                    .filter(Boolean)
                    .join(' ') : '';

                setFormData({
                    pcvNo: '',
                    pcvDate: new Date().toISOString().split('T')[0],
                    entityName: 'DEPARTMENT OF MIGRANT WORKERS - REGION X',
                    fundCluster: 'Regular Agency Fund',
                    department: 'Budget',
                    payeeOffice: fullName,
                    address: '',
                    responsibilityCenterCode: '40-001-030-0010',
                    particulars: Array(1).fill(''),
                    amounts: Array(1).fill(''),
                    totalAmountGranted: '',
                    totalAmountPaidPerOR: '',
                    amountRefunded: '',
                    requestedByName: fullName,
                    requestedByPosition: '',
                    approvedByName: '',
                    approvedByPosition: '',
                    paidByName: '',
                    paidByPosition: 'Petty Cash Custodian',
                    payeeName: fullName,
                    payeeDate: new Date().toISOString().split('T')[0],
                    receivedRefund: false,
                    reimbursementPaid: false,
                    liquidationSubmitted: false,
                    reimbursementReceivedBy: '',
                    reimbursementReceivedByDate: new Date().toISOString().split('T')[0],
                    cashReceivedBy: fullName,
                    status: 'pending',
                });
                setIsApproved(false);
                setTimeout(() => {
                    window.location.href = isHead ? '/head_dashboard' : '/employee_dashboard';
                }, 2000);
            },
            onError: (errors) => {
                console.log('Submit error:', errors);
                const firstError = errors ? Object.values(errors)[0] : null;
                if (Array.isArray(firstError) && firstError.length > 0) {
                    alert(firstError[0]);
                } else if (typeof firstError === 'string') {
                    alert(firstError);
                } else {
                    alert('PCV submission failed. Please check required fields and try again.');
                }
            },
        });
    };

    const handleLiquidationSubmit = (e) => {
        e.preventDefault();

        if (!budgetRequest?.id) {
            setSuccessMessage('No approved request found to update.');
            setTimeout(() => setSuccessMessage(''), 3000);
            return;
        }

        // Validate required liquidation fields
        if (!formData.totalAmountGranted || formData.totalAmountGranted.trim() === '') {
            setErrorMessage('Please enter the Total Amount Granted field.');
            setTimeout(() => setErrorMessage(''), 3000);
            return;
        }

        if (!formData.totalAmountPaidPerOR || formData.totalAmountPaidPerOR.trim() === '') {
            setErrorMessage('Please enter the Total Amount Paid per OR/Invoice No. field.');
            setTimeout(() => setErrorMessage(''), 3000);
            return;
        }

        if (!formData.liquidationSubmitted || !formData.reimbursementReceivedBy) {
            setErrorMessage('Please check all items in Section D before submitting liquidation.');
            setTimeout(() => setErrorMessage(''), 3000);
            return;
        }

        router.post('/budget/liquidation', {
            request_id: budgetRequest.id,
            totalAmountGranted: formData.totalAmountGranted,
            totalAmountPaidPerOR: formData.totalAmountPaidPerOR,
            amountRefunded: formData.amountRefunded,
            payeeDate: formData.payeeDate,
        }, {
            onSuccess: () => {
                setSuccessMessage('Liquidation submitted successfully. Redirecting to dashboard...');
                setTimeout(() => {
                    window.location.href = isHead ? '/head_dashboard' : '/employee_dashboard';
                }, 2000);
            },
            onError: (errors) => {
                console.log('Liquidation submit error:', errors);
            },
        });
    };

    const generatePdfPreview = async () => {
        if (!documentRef.current) {
            console.error('Document ref is not available');
            return null;
        }
        setPdfLoading(true);

        try {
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

    const handleClosePdfPreview = () => {
        setShowPdfPreview(false);
    };

    return (
        <div className="bg-white min-h-screen">
            <div className="bg-[#091538] min-h-screen text-black" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                <Head title="Budget Request - PCV" />

                <Header
                    user={employee}
                    role={role}
                    accountLabel={role === 'head' ? 'Head Account' : 'Employee Account'}
                    unreadNotifications={unreadNotifications}
                />

                {/* Success Toast */}
                {successMessage && (
                    <div className="fixed top-5 left-1/2 transform -translate-x-1/2 bg-green-200 text-black px-8 py-3 rounded-full font-black uppercase text-sm italic shadow-lg z-[1000]">
                        {successMessage}
                    </div>
                )}

                {/* Error Toast */}
                {errorMessage && (
                    <div className="fixed top-5 left-1/2 transform -translate-x-1/2 bg-red-200 text-black px-8 py-3 rounded-full font-black uppercase text-sm italic shadow-lg z-[1000]">
                        {errorMessage}
                    </div>
                )}

                <main className="w-full px-10 py-12">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <fieldset disabled={isFormReadOnly} className={isFormReadOnly ? 'opacity-70' : ''}>
                            {/* PCV Form */}
                            <div ref={documentRef} className="bg-white rounded-3xl shadow-2xl p-8 space-y-6">
                            <button type="button" onClick={() => router.visit(isHead ? '/head_dashboard' : '/employee_dashboard')} className="flex items-center gap-1 text-sm text-gray-500 hover:text-blue-600 mb-6 transition-colors">
                                <ArrowLeft className="w-4 h-4" />
                                <span>Back to Dashboard</span>
                            </button>
                            {/* Header Section */}
                            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b-2 border-gray-300 pb-6">
                                <div>
                                    <div className="mb-6">
                        <h2 className="text-3xl font-black italic text-gray-900 mb-1">PETTY CASH VOUCHER</h2>
                                    <p className="text-sm text-black">Budget Request</p>
                                    </div>
                                </div>
                                <div className="flex gap-6">
                                    <div>
                                        <label className="text-sm font-semibold text-black">No.</label>
                                        <input
                                            type="text"
                                            name="pcvNo"
                                            value={formData.pcvNo}
                                            disabled
                                            placeholder="Auto-generated on approval"
                                            className="mt-2 w-40 border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100 cursor-not-allowed"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-sm font-semibold text-black">Date</label>
                                        <input
                                            type="date"
                                            name="pcvDate"
                                            value={formData.pcvDate}
                                            onChange={handleInputChange}
                                            disabled={isApproved || isLiquidated}
                                            className={`mt-2 w-40 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none ${(isApproved || isLiquidated) ? 'bg-gray-100 cursor-not-allowed' : 'focus:border-[#091538]'}`}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Entity and Fund Info */}
                            <div className="grid md:grid-cols-2 gap-6 border-b-2 border-gray-300 pb-6">
                                <div>
                                    <label className="text-sm font-semibold text-black">Entity Name : {formData.entityName}</label>
                                </div>
                                <div>
                                    <label className="text-sm font-semibold text-black">Fund Cluster:</label>
                                    <select
                                        name="fundCluster"
                                        value={formData.fundCluster}
                                        onChange={handleInputChange}
                                        disabled={!isHead || isApproved || isLiquidated}
                                        className={`mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none ${
                                            (!isHead || isApproved || isLiquidated) ? 'bg-gray-100 cursor-not-allowed' : 'focus:border-[#091538]'
                                        }`}
                                    >
                                        {fundClusterOptions.map((option) => (
                                            <option key={option} value={option}>{option}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Payee and Address Section */}
                            <div className="grid md:grid-cols-2 gap-6 border-b-2 border-gray-300 pb-6">
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-sm font-semibold text-black">Payee/Office <span className="text-red-500">*</span></label>
                                        <input
                                            type="text"
                                            name="payeeOffice"
                                            value={formData.payeeOffice}
                                            onChange={handleInputChange}
                                            placeholder="Enter payee or office"
                                            readOnly={isApproved || isLiquidated}
                                            className={`mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none ${(isApproved || isLiquidated) ? 'bg-gray-100 cursor-not-allowed' : 'focus:border-[#091538]'}`}
                                        />
                                    </div>
                                    <div>
                                        <label className="text-sm font-semibold text-black">Address <span className="text-red-500">*</span></label>
                                        <input
                                            type="text"
                                            name="address"
                                            value={formData.address}
                                            onChange={handleInputChange}
                                            placeholder="Enter complete address"
                                            required
                                            readOnly={isApproved || isLiquidated}
                                            className={`mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none ${(isApproved || isLiquidated) ? 'bg-gray-100 cursor-not-allowed' : 'focus:border-[#091538]'}`}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <div className="mb-4">
                                        <label className="text-sm font-semibold text-black">Department</label>
                                        <input
                                            type="text"
                                            name="department"
                                            value={formData.department}
                                            readOnly
                                            className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100 cursor-not-allowed text-black"
                                        />
                                    </div>
                                    <label className="text-sm font-semibold text-black">Responsibility Center Code</label>
                                    <input
                                        type="text"
                                        name="responsibilityCenterCode"
                                        value={formData.responsibilityCenterCode}
                                        disabled
                                        className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100 cursor-not-allowed"
                                    />
                                </div>
                            </div>

                            {/* Main 2-Column Layout */}
                            <div className="grid md:grid-cols-2 gap-0 border border-black">
                                {/* LEFT COLUMN - Sections I, A & B */}
                                <div className="border-r border-black space-y-0">
                                    {/* SECTION I - TO BE FILLED OUT UPON REQUEST */}
                                    <div className="border-b border-black p-4">
                                        <h3 className="text-sm font-bold text-black italic mb-3">I. To be filled out upon request</h3>
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-sm border-collapse">
                                                <thead>
                                                    <tr>
                                                        <th className="border border-black p-2 font-bold text-center text-black">Particulars <span className="text-red-500">*</span></th>
                                                        <th className="border border-black p-2 font-bold text-center w-32 text-black">Amount <span className="text-red-500">*</span></th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    <tr>
                                                        <td className="border border-black p-3 h-32">
                                                            <input
                                                                type="text"
                                                                value={formData.particulars[0]}
                                                                onChange={(e) => handleParticularChange(0, e.target.value)}
                                                                placeholder="Enter particulars"
                                                                required
                                                                readOnly={isApproved || isRejected || isLiquidated}
                                                                className={`w-full h-full border-0 focus:outline-none focus:ring-0 bg-transparent text-black ${(isApproved || isRejected || isLiquidated) ? 'cursor-not-allowed opacity-60' : ''}`}
                                                            />
                                                        </td>
                                                        <td className="border border-black p-3 h-32">
                                                            <input
                                                                type="text"
                                                                inputMode="decimal"
                                                                value={formData.amounts[0]}
                                                                onChange={(e) => handleAmountChange(0, e.target.value)}
                                                                placeholder="0.00"
                                                                required
                                                                readOnly={isApproved || isRejected || isLiquidated}
                                                                className={`w-full h-full border-0 focus:outline-none focus:ring-0 bg-transparent text-black ${(isApproved || isRejected || isLiquidated) ? 'cursor-not-allowed opacity-60' : ''}`}
                                                            />
                                                        </td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>

                                    {/* SECTION A - REQUEST DETAILS */}
                                    <div className="border-b border-black p-4">
                                        <h3 className="text-sm font-bold text-black italic mb-4">
                                            <span className="font-bold">A</span> Requested by:
                                        </h3>
                                        <div className="space-y-6 text-center">
                                            <div>
                                                <input
                                                    type="text"
                                                    name="requestedByName"
                                                    value={formData.requestedByName}
                                                    readOnly
                                                    className="w-full border-b-2 border-black p-2 text-center text-sm font-semibold text-black bg-transparent focus:outline-none focus:ring-0"
                                                />
                                            </div>
                                            <h4 className="text-sm font-bold text-black italic">Approved by: <span className="text-red-500">*</span></h4>
                                            <div>
                                                <input
                                                    type="text"
                                                    name="approvedByName"
                                                    value={formData.approvedByName}
                                                    onChange={handleInputChange}
                                                    placeholder="Name of Immediate Supervisor"
                                                    required
                                                    readOnly={isApproved || isLiquidated}
                                                    className={`w-full border-b-2 border-black p-2 text-center text-sm font-semibold text-black bg-transparent focus:outline-none focus:ring-0 ${(isApproved || isLiquidated) ? 'cursor-not-allowed opacity-60' : ''}`}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* SECTION B - PAID BY */}
                                    <div className="border-b border-black p-4">
                                        <h3 className="text-sm font-bold text-black italic mb-4">
                                            <span className="font-bold">B</span> Paid by:
                                        </h3>
                                        <div className="space-y-6 text-center">
                                            <div className="text-sm text-black">
                                                <div className="font-bold">ALANISAH D. MACAGAAN</div>
                                                <div className="text-sm">Petty Cash Custodian</div>
                                            </div>
                                            <h4 className="text-sm font-bold text-black italic">Cash Received by:</h4>
                                            <div>
                                                <input
                                                    type="text"
                                                    name="cashReceivedBy"
                                                    value={formData.cashReceivedBy}
                                                    readOnly
                                                    className="w-full border-b-2 border-black p-2 text-center text-sm font-semibold text-black bg-transparent focus:outline-none focus:ring-0"
                                                />
                                            </div>
                                            <div className="text-sm font-bold text-black">Payee</div>
                                            <div className="space-y-1">
                                                <input
                                                    type="date"
                                                    name="payeeDate"
                                                    value={formData.payeeDate}
                                                    onChange={handleInputChange}
                                                    disabled={isApproved || isLiquidated}
                                                    className={`w-full border-b-2 border-black p-1 text-center text-sm text-black bg-transparent focus:outline-none focus:ring-0 ${(isApproved || isLiquidated) ? 'cursor-not-allowed opacity-60' : ''}`}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* RIGHT COLUMN - Sections II, C & D */}
                                <div className="space-y-0">
                                    {/* SECTION II - TO BE FILLED OUT UPON LIQUIDATION */}
                                    <div className="border-b border-black p-4" style={{ backgroundColor: !canFillLiquidation ? '#f5f5f5' : 'transparent' }}>
                                        <h3 className="text-sm font-bold text-black italic mb-4">II. To be filled out upon liquidation</h3>
                                        {!canFillLiquidation && (
                                            <div className="bg-gray-100 border border-gray-300 text-black px-3 py-2 rounded mb-4 text-xs">
                                                This section will be available after head decision.
                                            </div>
                                        )}
                                        {isLiquidated && (
                                            <div className="bg-blue-100 border border-blue-300 text-blue-800 px-3 py-2 rounded mb-4 text-xs font-semibold">
                                                ✓ Liquidation Completed - Form is now read-only
                                            </div>
                                        )}
                                        <div className="space-y-4 text-sm">
                                            <div>
                                                <label className="text-black font-semibold">Total Amount Granted</label>
                                                <input
                                                    type="number"
                                                    name="totalAmountGranted"
                                                    value={formData.totalAmountGranted}
                                                    onChange={handleInputChange}
                                                    onKeyDown={(e) => {
                                                        // Allow: backspace, delete, tab, escape, enter, decimal point
                                                        if ([46, 8, 9, 27, 13, 110, 190].indexOf(e.keyCode) !== -1 ||
                                                            // Allow: Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X
                                                            (e.keyCode === 65 && e.ctrlKey === true) ||
                                                            (e.keyCode === 67 && e.ctrlKey === true) ||
                                                            (e.keyCode === 86 && e.ctrlKey === true) ||
                                                            (e.keyCode === 88 && e.ctrlKey === true) ||
                                                            // Allow: home, end, left, right
                                                            (e.keyCode >= 35 && e.keyCode <= 39)) {
                                                            return;
                                                        }
                                                        // Ensure that it is a number and stop the keypress
                                                        if ((e.shiftKey || (e.keyCode < 48 || e.keyCode > 57)) && (e.keyCode < 96 || e.keyCode > 105)) {
                                                            e.preventDefault();
                                                        }
                                                    }}
                                                    disabled={!canFillLiquidation}
                                                    step="0.01"
                                                    min="0"
                                                    placeholder="0.00"
                                                    className={`w-full border-b-2 border-black p-2 text-sm bg-transparent focus:outline-none focus:ring-0 ${
                                                        !canFillLiquidation ? 'cursor-not-allowed text-black' : 'text-black'
                                                    }`}
                                                />
                                            </div>
                                            <div>
                                                <label className="text-black font-semibold">Total Amount Paid per OR/Invoice No.</label>
                                                <input
                                                    type="number"
                                                    name="totalAmountPaidPerOR"
                                                    value={formData.totalAmountPaidPerOR}
                                                    onChange={handleInputChange}
                                                    onKeyDown={(e) => {
                                                        // Allow: backspace, delete, tab, escape, enter, decimal point
                                                        if ([46, 8, 9, 27, 13, 110, 190].indexOf(e.keyCode) !== -1 ||
                                                            // Allow: Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X
                                                            (e.keyCode === 65 && e.ctrlKey === true) ||
                                                            (e.keyCode === 67 && e.ctrlKey === true) ||
                                                            (e.keyCode === 86 && e.ctrlKey === true) ||
                                                            (e.keyCode === 88 && e.ctrlKey === true) ||
                                                            // Allow: home, end, left, right
                                                            (e.keyCode >= 35 && e.keyCode <= 39)) {
                                                            return;
                                                        }
                                                        // Ensure that it is a number and stop the keypress
                                                        if ((e.shiftKey || (e.keyCode < 48 || e.keyCode > 57)) && (e.keyCode < 96 || e.keyCode > 105)) {
                                                            e.preventDefault();
                                                        }
                                                    }}
                                                    disabled={!canFillLiquidation}
                                                    step="0.01"
                                                    min="0"
                                                    placeholder="0.00"
                                                    className={`w-full border-b-2 border-black p-2 text-sm bg-transparent focus:outline-none focus:ring-0 ${
                                                        !canFillLiquidation ? 'cursor-not-allowed text-black' : 'text-black'
                                                    }`}
                                                />
                                            </div>
                                            <div>
                                                <label className="text-black font-semibold">Amount Refunded/(Reimbursed)</label>
                                                <input
                                                    type="text"
                                                    name="amountRefunded"
                                                    value={formData.amountRefunded}
                                                    onChange={handleInputChange}
                                                    disabled={!canFillLiquidation}
                                                    readOnly
                                                    className={`w-full border-b-2 border-black p-2 text-sm bg-transparent focus:outline-none focus:ring-0 ${
                                                        !canFillLiquidation ? 'cursor-not-allowed text-black' : 'text-black'
                                                    }`}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* SECTION C - PETTY CASH CUSTODIAN CHECKBOXES */}
                                    <div className="border-b border-black p-4" style={{ backgroundColor: !canFillLiquidation ? '#f5f5f5' : 'transparent' }}>
                                        <div className="flex items-start gap-2 mb-6">
                                            <span className="font-bold text-sm">C</span>
                                            <div className="flex-1 space-y-3">
                                                <label className="flex items-center gap-3 text-sm text-black">
                                                    <input
                                                        type="radio"
                                                        name="sectionC"
                                                        checked={formData.receivedRefund}
                                                        onChange={() => setFormData(prev => ({ ...prev, receivedRefund: true, reimbursementPaid: false }))}
                                                        disabled={!canFillLiquidation || isLiquidated}
                                                        className="w-4 h-4"
                                                    />
                                                    <span className="italic text-black">Received Refund</span>
                                                </label>
                                                <label className="flex items-center gap-3 text-sm text-black">
                                                    <input
                                                        type="radio"
                                                        name="sectionC"
                                                        checked={formData.reimbursementPaid}
                                                        onChange={() => setFormData(prev => ({ ...prev, reimbursementPaid: true, receivedRefund: false }))}
                                                        disabled={!canFillLiquidation || isLiquidated}
                                                        className="w-4 h-4"
                                                    />
                                                    <span className="italic text-black">Reimbursement Paid</span>
                                                </label>
                                            </div>
                                        </div>
                                        <div className="text-center space-y-1 mt-8">
                                            <div className="font-bold text-black">ALANISAH D. MACAGAAN</div>
                                            <div className="text-sm text-black">Petty Cash Custodian</div>
                                        </div>
                                    </div>

                                    {/* SECTION D - LIQUIDATION SUBMITTED / REIMBURSEMENT RECEIVED */}
                                    <div className="p-4" style={{ backgroundColor: !canFillLiquidation ? '#f5f5f5' : 'transparent' }}>
                                        <div className="flex items-start gap-2 mb-6">
                                            <span className="font-bold text-sm">D</span>
                                            <div className="flex-1 space-y-3">
                                                <label className="flex items-center gap-3 text-sm text-black">
                                                    <input
                                                        type="checkbox"
                                                        name="liquidationSubmitted"
                                                        checked={formData.liquidationSubmitted}
                                                        onChange={(e) => setFormData(prev => ({ ...prev, liquidationSubmitted: e.target.checked }))}
                                                        disabled={!canFillLiquidation || isLiquidated}
                                                        className="w-4 h-4"
                                                    />
                                                    <span className="italic text-black">Liquidation Submitted</span>
                                                </label>
                                                <label className="flex items-center gap-3 text-sm text-black">
                                                    <input
                                                        type="checkbox"
                                                        name="reimbursementReceivedBy"
                                                        checked={!!formData.reimbursementReceivedBy}
                                                        onChange={(e) => setFormData(prev => ({ ...prev, reimbursementReceivedBy: e.target.checked ? formData.requestedByName : '' }))}
                                                        disabled={!canFillLiquidation || isLiquidated}
                                                        className="w-4 h-4"
                                                    />
                                                    <span className="italic text-black">Reimbursement Received by:</span>
                                                </label>
                                            </div>
                                        </div>
                                        <div className="space-y-6 text-center">
                                            <div className="min-h-16 flex items-center justify-center border-b-2 border-black">
                                                <div className="text-sm font-semibold text-black">{formData.reimbursementReceivedBy}</div>
                                            </div>
                                            <div className="text-sm font-bold text-black">Payee</div>
                                            <div className="text-sm text-black">
                                                <input
                                                    type="date"
                                                    name="reimbursementReceivedByDate"
                                                    value={formData.reimbursementReceivedByDate}
                                                    onChange={handleInputChange}
                                                    disabled={!canFillLiquidation || isLiquidated}
                                                    className={`w-full border-b-2 border-black p-1 text-center text-sm bg-transparent focus:outline-none focus:ring-0 ${
                                                        (!canFillLiquidation || isLiquidated) ? 'cursor-not-allowed text-black' : 'text-black'
                                                    }`}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            </div>
                        </fieldset>

                        {isRejected && (
                            <div className="w-full bg-red-50 border border-red-300 rounded-lg p-6 mb-6">
                                <h3 className="text-lg font-bold text-red-800 mb-2">PCV Rejected</h3>
                                <p className="text-sm text-red-700"><strong>Reason:</strong> {rejectionReason}</p>
                            </div>
                        )}

                        {isLiquidated && (
                            <div className="w-full bg-blue-50 border border-blue-300 rounded-lg p-6 mb-6">
                                <h3 className="text-lg font-bold text-blue-800 mb-2">✓ Liquidation Completed</h3>
                                <p className="text-sm text-blue-700">This PCV has been liquidated and can no longer be edited. All fields are now read-only.</p>
                            </div>
                        )}

                        <div className="flex gap-4 justify-center mt-6">
                            {(!budgetRequest || (!isApproved && !isRejected && !isLiquidated)) && (
                                <button
                                    type="submit"
                                    className="bg-gray-200 text-black px-8 py-3 rounded-lg hover:bg-gray-300 border border-black"
                                >
                                    Submit PCV
                                </button>
                            )}
                            {isApproved && budgetRequest && !isLiquidated && (
                                <>
                                    <button
                                        type="button"
                                        onClick={handleLiquidationSubmit}
                                        disabled={!canSubmitLiquidation}
                                        className={`bg-gray-200 text-black px-8 py-3 rounded-lg border border-black ${
                                            !canSubmitLiquidation ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-300'
                                        }`}
                                    >
                                        Submit Liquidation
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handlePrintPdf}
                                        className="bg-gray-600 text-white font-black py-3 px-8 rounded-lg hover:bg-gray-700 transition-all uppercase tracking-widest"
                                    >
                                        Print PDF
                                    </button>
                                    <a
                                        href={pdfPreviewUrl || '#'}
                                        download={pdfPreviewUrl ? `pcv-${budgetRequest.id}.pdf` : undefined}
                                        className={`text-center font-black py-3 px-8 rounded-lg uppercase tracking-widest transition-all ${pdfPreviewUrl ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-green-300 text-white'} ${pdfLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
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
                                                    link.download = `pcv-${budgetRequest.id}.pdf`;
                                                    document.body.appendChild(link);
                                                    link.click();
                                                    link.remove();
                                                }
                                            }
                                        }}
                                    >
                                        {pdfLoading ? 'Preparing...' : 'Download PDF'}
                                    </a>
                                </>
                            )}
                            {isApproved && budgetRequest && isLiquidated && (
                                <>
                                    <button
                                        type="button"
                                        onClick={handlePrintPdf}
                                        className="bg-gray-600 text-white font-black py-3 px-8 rounded-lg hover:bg-gray-700 transition-all uppercase tracking-widest"
                                    >
                                        Print PDF
                                    </button>
                                    <a
                                        href={pdfPreviewUrl || '#'}
                                        download={pdfPreviewUrl ? `pcv-${budgetRequest.id}.pdf` : undefined}
                                        className={`text-center font-black py-3 px-8 rounded-lg uppercase tracking-widest transition-all ${pdfPreviewUrl ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-green-300 text-white'} ${pdfLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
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
                                                    link.download = `pcv-${budgetRequest.id}.pdf`;
                                                    document.body.appendChild(link);
                                                    link.click();
                                                    link.remove();
                                                }
                                            }
                                        }}
                                    >
                                        {pdfLoading ? 'Preparing...' : 'Download PDF'}
                                    </a>
                                </>
                            )}
                        </div>
                    </form>
                </main>
            </div>
        </div>
    );
}
