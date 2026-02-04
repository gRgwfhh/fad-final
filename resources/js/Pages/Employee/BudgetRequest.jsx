import React, { useState, useEffect } from 'react';
import { Head, router } from '@inertiajs/react';
import Header from '../../Components/Header';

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
        status: 'submitted',
    });

    const [isApproved, setIsApproved] = useState(isApprovedProp);
    const isHead = role === 'head';
    const fundClusterOptions = ['Regular Agency Fund'];
    const [successMessage, setSuccessMessage] = useState('');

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
            ? [employee.first_name, employee.middle_name, employee.last_name].filter(Boolean).join(' ')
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
                status: budgetRequest.status ?? 'submitted',
            }));

            setIsApproved(budgetRequest.status === 'approved' || isApprovedProp);
        } else {
            setIsApproved(isApprovedProp);
        }
    }, [budgetRequest, isApprovedProp, employee]);

    const canFillLiquidation = budgetRequest?.status === 'approved' || budgetRequest?.status === 'rejected' || isApproved;

    // Auto-fill employee information for new request
    useEffect(() => {
        if (employee && !budgetRequest) {
            const fullName = [employee.first_name, employee.middle_name, employee.last_name]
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
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleParticularChange = (index, value) => {
        const newParticulars = [...formData.particulars];
        newParticulars[index] = value;
        setFormData((prev) => ({ ...prev, particulars: newParticulars }));
    };

    const handleAmountChange = (index, value) => {
        const newAmounts = [...formData.amounts];
        newAmounts[index] = value;
        setFormData((prev) => ({ ...prev, amounts: newAmounts }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        router.post('/budget/submit', formData, {
            onSuccess: () => {
                const successText = 'PCV submitted successfully and sent to head for approval!';
                alert(successText);
                const fullName = employee ? [employee.first_name, employee.middle_name, employee.last_name]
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
                    status: 'submitted',
                });
                setIsApproved(false);
                window.location.href = '/employee_dashboard';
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

        router.post('/budget/liquidation', {
            request_id: budgetRequest.id,
            totalAmountGranted: formData.totalAmountGranted,
            totalAmountPaidPerOR: formData.totalAmountPaidPerOR,
            amountRefunded: formData.amountRefunded,
            payeeDate: formData.payeeDate,
        }, {
            onSuccess: () => {
                setSuccessMessage('Liquidation details submitted successfully.');
                setTimeout(() => setSuccessMessage(''), 3000);
            },
            onError: (errors) => {
                console.log('Liquidation submit error:', errors);
            },
        });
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
                    <div className="fixed top-5 left-1/2 transform -translate-x-1/2 bg-green-200 text-black px-8 py-3 rounded-full font-black uppercase text-sm italic shadow-lg z-[1000] animate-pulse">
                        {successMessage}
                    </div>
                )}

                {/* Back Arrow Button */}
                <button
                    onClick={() => window.history.back()}
                    className="fixed left-6 top-32 z-30 bg-white rounded-full p-4 hover:bg-gray-100 transition-all shadow-lg"
                    aria-label="Back to previous page"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-[#091538]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                </button>

                <main className="max-w-7xl mx-auto mt-8 px-10 py-12">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* PCV Form */}
                        <div className="bg-white rounded-3xl shadow-2xl p-8 space-y-6">
                            {/* Header Section */}
                            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b-2 border-gray-300 pb-6">
                                <div>
                                    <h2 className="text-2xl font-black text-[#091538]">Petty Cash Voucher</h2>
                                    <p className="text-sm text-black">Budget Request</p>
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
                                            className="mt-2 w-40 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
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
                                        disabled={!isHead}
                                        className={`mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none ${
                                            !isHead ? 'bg-gray-100 cursor-not-allowed' : 'focus:border-[#091538]'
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
                                        <label className="text-sm font-semibold text-black">Payee/Office <span className="text-black">*</span></label>
                                        <input
                                            type="text"
                                            name="payeeOffice"
                                            value={formData.payeeOffice}
                                            disabled
                                            className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100 cursor-not-allowed"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-sm font-semibold text-black">Address <span className="text-black">*</span></label>
                                        <input
                                            type="text"
                                            name="address"
                                            value={formData.address}
                                            onChange={handleInputChange}
                                            placeholder="Enter complete address"
                                            className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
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
                                                        <th className="border border-black p-2 font-bold text-center text-black">Particulars</th>
                                                        <th className="border border-black p-2 font-bold text-center w-32 text-black">Amount</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    <tr>
                                                        <td className="border border-black p-3 h-32">
                                                            <input
                                                                type="text"
                                                                value={formData.particulars[0]}
                                                                onChange={(e) => handleParticularChange(0, e.target.value)}
                                                                className="w-full h-full border-0 focus:outline-none focus:ring-0 bg-transparent text-black"
                                                            />
                                                        </td>
                                                        <td className="border border-black p-3 h-32">
                                                            <input
                                                                type="text"
                                                                value={formData.amounts[0]}
                                                                onChange={(e) => handleAmountChange(0, e.target.value)}
                                                                className="w-full h-full border-0 focus:outline-none focus:ring-0 bg-transparent text-black"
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
                                            <h4 className="text-sm font-bold text-black italic">Approved by:</h4>
                                            <div>
                                                <input
                                                    type="text"
                                                    name="approvedByName"
                                                    value={formData.approvedByName}
                                                    onChange={handleInputChange}
                                                    placeholder="Name of Immediate Supervisor"
                                                    className="w-full border-b-2 border-black p-2 text-center text-sm font-semibold text-black bg-transparent focus:outline-none focus:ring-0"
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
                                                    className="w-full border-b-2 border-black p-1 text-center text-sm text-black bg-transparent focus:outline-none focus:ring-0"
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
                                        <div className="space-y-4 text-sm">
                                            <div>
                                                <label className="text-black font-semibold">Total Amount Granted</label>
                                                <input
                                                    type="text"
                                                    name="totalAmountGranted"
                                                    value={formData.totalAmountGranted}
                                                    onChange={handleInputChange}
                                                    disabled={!canFillLiquidation}
                                                    className={`w-full border-b-2 border-black p-2 text-sm bg-transparent focus:outline-none focus:ring-0 ${
                                                        !canFillLiquidation ? 'cursor-not-allowed text-black' : 'text-black'
                                                    }`}
                                                />
                                            </div>
                                            <div>
                                                <label className="text-black font-semibold">Total Amount Paid per OR/Invoice No.</label>
                                                <input
                                                    type="text"
                                                    name="totalAmountPaidPerOR"
                                                    value={formData.totalAmountPaidPerOR}
                                                    onChange={handleInputChange}
                                                    disabled={!canFillLiquidation}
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
                                                        type="checkbox"
                                                        name="receivedRefund"
                                                        checked={formData.receivedRefund}
                                                        onChange={(e) => setFormData(prev => ({ ...prev, receivedRefund: e.target.checked }))}
                                                        disabled={!canFillLiquidation}
                                                        className="w-4 h-4"
                                                    />
                                                    <span className="italic text-black">Received Refund</span>
                                                </label>
                                                <label className="flex items-center gap-3 text-sm text-black">
                                                    <input
                                                        type="checkbox"
                                                        name="reimbursementPaid"
                                                        checked={formData.reimbursementPaid}
                                                        onChange={(e) => setFormData(prev => ({ ...prev, reimbursementPaid: e.target.checked }))}
                                                        disabled={!canFillLiquidation}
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
                                                        disabled={!canFillLiquidation}
                                                        className="w-4 h-4"
                                                    />
                                                    <span className="italic text-black">Liquidation Submitted</span>
                                                </label>
                                                <label className="flex items-center gap-3 text-sm text-black">
                                                    <input
                                                        type="checkbox"
                                                        name="reimbursementReceivedBy"
                                                        onChange={(e) => setFormData(prev => ({ ...prev, reimbursementReceivedBy: e.target.checked ? formData.requestedByName : '' }))}
                                                        disabled={!canFillLiquidation}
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
                                                    disabled={!canFillLiquidation}
                                                    className={`w-full border-b-2 border-black p-1 text-center text-sm bg-transparent focus:outline-none focus:ring-0 ${
                                                        !canFillLiquidation ? 'cursor-not-allowed text-black' : 'text-black'
                                                    }`}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-4 justify-center mt-6">
                            {(!budgetRequest || !isApproved) && (
                                <button
                                    type="submit"
                                    className="bg-gray-200 text-black px-8 py-3 rounded-lg hover:bg-gray-300 border border-black"
                                >
                                    Submit PCV
                                </button>
                            )}
                            {isApproved && budgetRequest && (
                                <button
                                    type="button"
                                    onClick={handleLiquidationSubmit}
                                    className="bg-gray-200 text-black px-8 py-3 rounded-lg hover:bg-gray-300 border border-black"
                                >
                                    Submit Liquidation
                                </button>
                            )}
                        </div>
                    </form>
                </main>
            </div>
        </div>
    );
}
