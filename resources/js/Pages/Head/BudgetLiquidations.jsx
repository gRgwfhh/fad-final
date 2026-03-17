    // Listen for real-time updates via Laravel Echo
    React.useEffect(() => {
        if (!window.Echo || !head?.id) return;
        const channel = window.Echo.private(`head.${head.id}`);
        const handler = (data) => {
            window.location.reload();
        };
        channel.listen('.RequestUpdated', handler);
        return () => {
            channel.stopListening('.RequestUpdated', handler);
        };
    }, [head?.id]);
import React, { useState, useEffect } from 'react';
import { router, Head } from '@inertiajs/react';
import Header from '../../Components/Header';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export default function BudgetLiquidations({ liquidations = [] }) {
    const [selectedLiquidation, setSelectedLiquidation] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [pdfLoading, setPdfLoading] = useState(false);
    const [showPdfPreview, setShowPdfPreview] = useState(false);
    const [pdfPreviewUrl, setPdfPreviewUrl] = useState('');
    const formatDepartmentName = (department) => (
        String(department || '').toLowerCase() === 'budgeting' ? 'Budget' : department
    );

    const openModal = async (liquidation) => {
        // Fetch full liquidation details
        try {
            const response = await fetch(`/budget/details/${liquidation.id}`);
            const details = await response.json();
            setSelectedLiquidation(details);
            setShowModal(true);
        } catch (error) {
            console.error('Failed to load liquidation details:', error);
        }
    };

    const closeModal = () => {
        setShowModal(false);
        setSelectedLiquidation(null);
        setShowPdfPreview(false);
    };

    // Handle ESC key to close modal
    useEffect(() => {
        const handleEscKey = (e) => {
            if (e.key === 'Escape' && showModal) {
                closeModal();
            }
        };

        document.addEventListener('keydown', handleEscKey);
        return () => document.removeEventListener('keydown', handleEscKey);
    }, [showModal]);

    // Handle ESC key to close modal
    useEffect(() => {
        const handleEscKey = (e) => {
            if (e.key === 'Escape' && showModal) {
                closeModal();
            }
        };

        document.addEventListener('keydown', handleEscKey);
        return () => document.removeEventListener('keydown', handleEscKey);
    }, [showModal]);

    const generatePdfPreview = async () => {
        if (!selectedLiquidation) return;
        
        setPdfLoading(true);
        try {
            const element = document.getElementById('liquidation-view-form');
            if (!element) {
                console.error('Form element not found');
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

            const pdfDataUrl = pdf.output('dataurlstring');
            setPdfPreviewUrl(pdfDataUrl);
            setShowPdfPreview(true);
        } catch (error) {
            console.error('Failed to generate PDF preview:', error);
        } finally {
            setPdfLoading(false);
        }
    };

    const handlePrintPdf = async () => {
        if (!selectedLiquidation) return;

        setPdfLoading(true);
        try {
            const element = document.getElementById('liquidation-view-form');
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

            pdf.print();
        } catch (error) {
            console.error('Failed to print PDF:', error);
        } finally {
            setPdfLoading(false);
        }
    };

    const handleDownloadPdf = async () => {
        if (!selectedLiquidation) return;

        setPdfLoading(true);
        try {
            const element = document.getElementById('liquidation-view-form');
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

            pdf.save(`PCV_Liquidation_${selectedLiquidation.pcv_no}.pdf`);
        } catch (error) {
            console.error('Failed to download PDF:', error);
        } finally {
            setPdfLoading(false);
        }
    };

    const handleClosePdfPreview = () => {
        setShowPdfPreview(false);
        setPdfPreviewUrl('');
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const getEmployeeName = (liquidation) => {
        const firstName = liquidation.first_name || '';
        const middleName = liquidation.middle_name || '';
        const lastName = liquidation.last_name || '';
        const suffix = liquidation.suffix || '';
        return `${firstName} ${middleName} ${lastName} ${suffix}`.trim();
    };

    return (
        <>
            <Head title="Budget Liquidations" />
            <Header />
            <div className="min-h-screen bg-gray-50 py-12 px-4">
                <div className="w-full">
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900">PCV Liquidations</h1>
                        <p className="text-gray-600 mt-2">Review submitted liquidation forms</p>
                    </div>

                {liquidations.length === 0 ? (
                    <div className="bg-white rounded-lg shadow p-8 text-center">
                        <p className="text-gray-500">No liquidations submitted yet.</p>
                    </div>
                ) : (
                    <div className="bg-white rounded-3xl shadow p-8">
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

                        {/* Table Body */}
                        <div className="space-y-4">
                            {liquidations.length > 0 ? (
                                liquidations.map((liquidation) => (
                                    <div key={liquidation.id} className="grid grid-cols-6 gap-4 py-4 border-b border-gray-200 hover:bg-gray-50 px-4 rounded transition-colors">
                                        <div className="text-gray-900 font-medium">
                                            {getEmployeeName(liquidation)}
                                        </div>
                                        <div className="text-gray-900">PCV</div>
                                        <div className="text-gray-900">
                                            {formatDepartmentName(liquidation.department) || 'Budget'}
                                        </div>
                                        <div className="text-gray-900">
                                            {formatDate(liquidation.updated_at)}
                                        </div>
                                        <div className="text-gray-900 font-mono">
                                            {liquidation.pcv_no}
                                        </div>
                                        <div>
                                            <button
                                                onClick={() => openModal(liquidation)}
                                                className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-[#091538] hover:bg-[#0a1a47] transition-colors"
                                            >
                                                View
                                            </button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-8 text-gray-500">
                                    No liquidations submitted yet.
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Modal for viewing liquidation */}
            {showModal && selectedLiquidation && (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
                            <h2 className="text-xl font-bold text-gray-900">
                                Liquidation Form - {selectedLiquidation.pcv_no}
                            </h2>
                            <button
                                onClick={closeModal}
                                className="text-gray-500 hover:text-gray-700"
                            >
                                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {!showPdfPreview ? (
                            <>
                                <div className="px-6 py-4 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 200px)' }}>
                                    <div id="liquidation-view-form" className="bg-white p-8">
                                        {/* Header */}
                                        <div className="text-center mb-8 border-b-2 border-gray-300 pb-6">
                                            <h1 className="text-2xl font-bold text-[#091538]">
                                                PETTY CASH VOUCHER (PCV)
                                            </h1>
                                            <p className="text-[#091538] font-semibold mt-2">LIQUIDATION FORM</p>
                                        </div>

                                        {/* PCV Details */}
                                        <div className="mb-6 grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-[#091538] font-semibold">PCV No:</label>
                                                <p className="text-[#091538] mt-1">{selectedLiquidation.pcv_no}</p>
                                            </div>
                                            <div>
                                                <label className="block text-[#091538] font-semibold">Date:</label>
                                                <p className="text-[#091538] mt-1">{formatDate(selectedLiquidation.pcv_date)}</p>
                                            </div>
                                            <div className="col-span-2">
                                                <label className="block text-[#091538] font-semibold">Entity:</label>
                                                <p className="text-[#091538] mt-1">{selectedLiquidation.entity_name}</p>
                                            </div>
                                        </div>

                                        {/* Section I: Obligated Items */}
                                        <div className="mb-6 border-t-2 border-gray-300 pt-4">
                                            <h2 className="text-lg font-bold text-[#091538] mb-4">SECTION I - OBLIGATED ITEMS</h2>
                                            <table className="w-full border-collapse border border-gray-400">
                                                <thead>
                                                    <tr className="bg-gray-100">
                                                        <th className="border border-gray-400 px-4 py-2 text-[#091538] font-semibold">PARTICULARS</th>
                                                        <th className="border border-gray-400 px-4 py-2 text-[#091538] font-semibold">AMOUNT</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {selectedLiquidation.particulars && selectedLiquidation.particulars.map((particular, idx) => (
                                                        <tr key={idx}>
                                                            <td className="border border-gray-400 px-4 py-2 text-[#091538]">{particular}</td>
                                                            <td className="border border-gray-400 px-4 py-2 text-[#091538] text-right">
                                                                {selectedLiquidation.amounts && selectedLiquidation.amounts[idx] ? `₱${parseFloat(selectedLiquidation.amounts[idx]).toFixed(2)}` : '-'}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>

                                        {/* Section II: Liquidation */}
                                        <div className="mb-6 border-t-2 border-gray-300 pt-4">
                                            <h2 className="text-lg font-bold text-[#091538] mb-4">SECTION II - LIQUIDATION</h2>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-[#091538] font-semibold">Total Amount Granted:</label>
                                                    <p className="text-[#091538] mt-1">₱{parseFloat(selectedLiquidation.total_amount_granted || 0).toFixed(2)}</p>
                                                </div>
                                                <div>
                                                    <label className="block text-[#091538] font-semibold">Total Amount Paid per OR/Invoice:</label>
                                                    <p className="text-[#091538] mt-1">₱{parseFloat(selectedLiquidation.or_invoice_no || 0).toFixed(2)}</p>
                                                </div>
                                                <div>
                                                    <label className="block text-[#091538] font-semibold">Amount Refunded:</label>
                                                    <p className="text-[#091538] mt-1">₱{parseFloat(selectedLiquidation.amount_refunded || 0).toFixed(2)}</p>
                                                </div>
                                                <div>
                                                    <label className="block text-[#091538] font-semibold">Payee Date:</label>
                                                    <p className="text-[#091538] mt-1">{formatDate(selectedLiquidation.payee_date)}</p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Footer Info */}
                                        <div className="mt-8 border-t-2 border-gray-300 pt-4 grid grid-cols-2 gap-4 text-sm">
                                            <div>
                                                <label className="text-[#091538] font-semibold">Approved By:</label>
                                                <p className="text-[#091538] mt-1">{selectedLiquidation.approved_by_name}</p>
                                                <p className="text-[#091538] text-sm">{selectedLiquidation.approved_by_position}</p>
                                            </div>
                                            <div>
                                                <label className="text-[#091538] font-semibold">Cash Received By:</label>
                                                <p className="text-[#091538] mt-1">{selectedLiquidation.cash_received_by}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 flex justify-end gap-3">
                                    <button
                                        onClick={generatePdfPreview}
                                        disabled={pdfLoading}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                                    >
                                        {pdfLoading ? 'Generating...' : 'Preview PDF'}
                                    </button>
                                    <button
                                        onClick={handlePrintPdf}
                                        disabled={pdfLoading}
                                        className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50"
                                    >
                                        {pdfLoading ? 'Printing...' : 'Print PDF'}
                                    </button>
                                    <button
                                        onClick={handleDownloadPdf}
                                        disabled={pdfLoading}
                                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                                    >
                                        {pdfLoading ? 'Downloading...' : 'Download PDF'}
                                    </button>
                                    <button
                                        onClick={closeModal}
                                        className="px-4 py-2 bg-gray-300 text-gray-900 rounded-lg hover:bg-gray-400"
                                    >
                                        Close
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="px-6 py-4 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 120px)' }}>
                                    <iframe
                                        src={pdfPreviewUrl}
                                        className="w-full h-[80vh] border-0"
                                        title="PDF Preview"
                                    />
                                </div>
                                <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 flex justify-end gap-3">
                                    <button
                                        onClick={handleClosePdfPreview}
                                        className="px-4 py-2 bg-gray-300 text-gray-900 rounded-lg hover:bg-gray-400"
                                    >
                                        Back to Form
                                    </button>
                                    <button
                                        onClick={handleDownloadPdf}
                                        disabled={pdfLoading}
                                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                                    >
                                        {pdfLoading ? 'Downloading...' : 'Download PDF'}
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
            </div>
        </>
    );
}
