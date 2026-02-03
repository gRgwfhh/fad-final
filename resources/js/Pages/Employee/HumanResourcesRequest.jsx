import React, { useState, useRef } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import Header from '../../Components/Header';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function HumanResourcesRequest({ employee }) {
    const fileInputRef = useRef(null);
    const formRef = useRef(null);
    const [showPdfPreview, setShowPdfPreview] = useState(false);
    const [pdfPreviewUrl, setPdfPreviewUrl] = useState(null);
    const [eSignatureFile, setESignatureFile] = useState(null);
    const [eSignaturePreview, setESignaturePreview] = useState(employee?.e_signature || null);
    const [formData, setFormData] = useState({
        date: '',
        documents: {
            serviceRecord: false,
            certificateOfEmployment: false,
            certificateOfLeaveWithoutPay: false,
            certificateOfLeaveCredits: false,
            clearanceCertificate: false,
            othersSpecify: '',
        },
        purpose: '',
        additionalInfo: {
            salaryCost: false,
            serviceGaps: false,
            othersSpecify: '',
        },
        office: '',
        signatureName: `${employee?.first_name || ''} ${employee?.middle_name || ''} ${employee?.last_name || ''}`.trim(),
        contactNo: employee?.contact || '',
        firstName: employee?.first_name || '',
        middleName: employee?.middle_name || '',
        familyName: employee?.last_name || '',
        dateOfBirth: employee?.dob || '',
        placeOfBirth: employee?.place_of_birth || '',
        emailAddress: employee?.email || '',
    });

    const { data, setData, post, processing } = useForm(formData);

    const handleExport = () => {
        const exportData = [{
            'Date': formData.date,
            'Service Record': formData.documents.serviceRecord ? 'Yes' : 'No',
            'Certificate of Employment': formData.documents.certificateOfEmployment ? 'Yes' : 'No',
            'Certificate of Leave without Pay': formData.documents.certificateOfLeaveWithoutPay ? 'Yes' : 'No',
            'Certificate of Leave Credits': formData.documents.certificateOfLeaveCredits ? 'Yes' : 'No',
            'Clearance Certificate': formData.documents.clearanceCertificate ? 'Yes' : 'No',
            'Other Documents': formData.documents.othersSpecify,
            'Purpose': formData.purpose,
            'Salary/Cost': formData.additionalInfo.salaryCost ? 'Yes' : 'No',
            'Service Gaps': formData.additionalInfo.serviceGaps ? 'Yes' : 'No',
            'Other Additional Info': formData.additionalInfo.othersSpecify,
            'Office': formData.office,
            'Signature Name': formData.signatureName,
            'Contact No': formData.contactNo,
            'First Name': formData.firstName,
            'Middle Name': formData.middleName,
            'Family Name': formData.familyName,
            'Date of Birth': formData.dateOfBirth,
            'Place of Birth': formData.placeOfBirth,
            'Email Address': formData.emailAddress,
        }];

        const ws = XLSX.utils.json_to_sheet(exportData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'HR Request');
        XLSX.writeFile(wb, `HR_Request_${new Date().getTime()}.xlsx`);
    };

    const handleImport = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const data = new Uint8Array(event.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
            const worksheet = workbook.Sheets[workbook.SheetNames[0]];
            const jsonData = XLSX.utils.sheet_to_json(worksheet);

            if (jsonData.length > 0) {
                const imported = jsonData[0];
                setFormData({
                    date: imported['Date'] || '',
                    documents: {
                        serviceRecord: imported['Service Record'] === 'Yes',
                        certificateOfEmployment: imported['Certificate of Employment'] === 'Yes',
                        certificateOfLeaveWithoutPay: imported['Certificate of Leave without Pay'] === 'Yes',
                        certificateOfLeaveCredits: imported['Certificate of Leave Credits'] === 'Yes',
                        clearanceCertificate: imported['Clearance Certificate'] === 'Yes',
                        othersSpecify: imported['Other Documents'] || '',
                    },
                    purpose: imported['Purpose'] || '',
                    additionalInfo: {
                        salaryCost: imported['Salary/Cost'] === 'Yes',
                        serviceGaps: imported['Service Gaps'] === 'Yes',
                        othersSpecify: imported['Other Additional Info'] || '',
                    },
                    office: imported['Office'] || '',
                    // Keep auto-populated user data
                    signatureName: `${employee?.first_name || ''} ${employee?.middle_name || ''} ${employee?.last_name || ''}`.trim(),
                    contactNo: employee?.contact || '',
                    firstName: employee?.first_name || '',
                    middleName: employee?.middle_name || '',
                    familyName: employee?.last_name || '',
                    dateOfBirth: employee?.dob || '',
                    placeOfBirth: employee?.place_of_birth || '',
                    emailAddress: employee?.email || '',
                });
            }
        };
        reader.readAsArrayBuffer(file);
    };

    const handleGeneratePdfPreview = async () => {
        const element = formRef.current;
        if (!element) return;

        const canvas = await html2canvas(element, {
            scale: 2,
            useCORS: true,
            logging: false,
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
        const url = URL.createObjectURL(pdfBlob);
        setPdfPreviewUrl(url);
        setShowPdfPreview(true);
    };

    const handleDownloadPdf = () => {
        if (!pdfPreviewUrl) return;
        
        const link = document.createElement('a');
        link.href = pdfPreviewUrl;
        link.download = `HR_Request_${new Date().getTime()}.pdf`;
        link.click();
        
        setShowPdfPreview(false);
        URL.revokeObjectURL(pdfPreviewUrl);
        setPdfPreviewUrl(null);
    };

    const handleClosePdfPreview = () => {
        setShowPdfPreview(false);
        if (pdfPreviewUrl) {
            URL.revokeObjectURL(pdfPreviewUrl);
            setPdfPreviewUrl(null);
        }
    };

    const handleESignatureUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            setESignatureFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setESignaturePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // First upload e-signature if a new one was selected
        if (eSignatureFile) {
            const signatureFormData = new FormData();
            signatureFormData.append('e_signature', eSignatureFile);
            
            try {
                await fetch('/employee/upload-signature', {
                    method: 'POST',
                    body: signatureFormData,
                    headers: {
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                    },
                });
            } catch (error) {
                console.error('Error uploading signature:', error);
            }
        }
        
        // Then submit the form
        post('/request/submit', {
            data: {
                title: 'HR Document Request',
                form_type: 'HR Request',
                department: 'Human Resources',
                form_data: formData,
            },
            onSuccess: () => {
                alert('Request submitted successfully! The HR head will review your request.');
                window.location.href = '/employee_dashboard';
            },
            onError: (errors) => {
                console.error('Submission errors:', errors);
                alert('Error submitting request. Please try again.');
            },
        });
    };

    return (
        <div className="bg-white min-h-screen">
            <div className="bg-[#091538] min-h-screen text-gray-900" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                <Head title="Human Resources Request" />

                {/* PDF Preview Modal */}
                {showPdfPreview && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black bg-opacity-75 p-4">
                        <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col">
                            <div className="flex justify-between items-center p-6 border-b">
                                <h3 className="text-xl font-black text-[#091538]">PDF Preview</h3>
                                <button
                                    onClick={handleClosePdfPreview}
                                    className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
                                >
                                    ×
                                </button>
                            </div>
                            <div className="flex-1 overflow-auto p-6">
                                {pdfPreviewUrl && (
                                    <iframe
                                        src={pdfPreviewUrl}
                                        className="w-full h-full min-h-[600px] border rounded"
                                        title="PDF Preview"
                                    />
                                )}
                            </div>
                            <div className="flex justify-end gap-4 p-6 border-t">
                                <button
                                    onClick={handleClosePdfPreview}
                                    className="bg-gray-300 text-gray-700 px-6 py-3 rounded-full font-bold hover:bg-gray-400 transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleDownloadPdf}
                                    className="bg-[#091538] text-white px-6 py-3 rounded-full font-bold hover:opacity-90 transition"
                                >
                                    Confirm & Download
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Back Arrow Button */}
                <Link
                    href="/employee_dashboard"
                    className="fixed left-6 top-32 z-30 bg-white rounded-full p-4 hover:bg-gray-100 transition-all shadow-lg"
                    aria-label="Back to Employee Dashboard"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-[#091538]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                </Link>

                <Header
                    user={employee}
                    role="employee"
                    accountLabel="Employee Account"
                />

                <main className="max-w-7xl mx-auto mt-8 px-10 py-12">
                    <form onSubmit={handleSubmit}>
                        <section ref={formRef} className="bg-white rounded-[20px] shadow-2xl p-10">
                            <div className="space-y-6">
                                <div className="text-center">
                                    <p className="text-sm font-semibold text-[#091538]">DMW-HRMO-PERSONNEL-A-RQST-25-01-000_</p>
                                    <h2 className="text-lg font-black text-[#091538] tracking-wide">DOCUMENT REQUEST FORM</h2>
                                </div>

                                <div className="flex items-center justify-between text-sm">
                                    <span className="font-semibold text-[#091538]">Date</span>
                                    <input
                                        type="date"
                                        value={formData.date}
                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                        className="border border-gray-300 rounded-md px-3 py-2 text-sm w-48"
                                    />
                                </div>

                                <div className="text-sm text-[#091538]">
                                    <p className="font-semibold">Human Resource Management Office</p>
                                    <p>Finance and Administrative Division</p>
                                    <p>Department of Migrant Workers</p>
                                    <p>Regional Office 10</p>
                                </div>

                                <div className="text-sm">
                                    <p className="font-semibold text-[#091538] mb-3">May I request for issuance of:</p>
                                    <div className="grid grid-cols-1 gap-3">
                                        {[
                                            { key: 'serviceRecord', label: 'Service Record' },
                                            { key: 'certificateOfEmployment', label: 'Certificate of Employment' },
                                            { key: 'certificateOfLeaveWithoutPay', label: 'Certificate of Leave without Pay' },
                                            { key: 'certificateOfLeaveCredits', label: 'Certificate of Leave Credits' },
                                            { key: 'clearanceCertificate', label: 'Duly Accomplished Office Clearance Certificate Form' },
                                        ].map((item) => (
                                            <label key={item.key} className="flex items-center gap-3">
                                                <input
                                                    type="checkbox"
                                                    checked={formData.documents[item.key]}
                                                    onChange={(e) => setFormData({
                                                        ...formData,
                                                        documents: { ...formData.documents, [item.key]: e.target.checked }
                                                    })}
                                                    className="h-4 w-4"
                                                />
                                                <span>{item.label}</span>
                                            </label>
                                        ))}
                                        <label className="flex items-center gap-3">
                                            <input type="checkbox" className="h-4 w-4" />
                                            <span>Others (please specify):</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.documents.othersSpecify}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                documents: { ...formData.documents, othersSpecify: e.target.value }
                                            })}
                                            className="border border-gray-300 rounded-md px-3 py-2 text-sm"
                                        />
                                    </div>
                                </div>

                                <div className="text-sm">
                                    <label className="font-semibold text-[#091538]">Purpose:</label>
                                    <textarea
                                        value={formData.purpose}
                                        onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                                        className="mt-2 w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                                        rows="3"
                                    />
                                </div>

                                <div className="text-sm">
                                    <p className="font-semibold text-[#091538] mb-3">Additional Information (if requested):</p>
                                    <div className="grid grid-cols-1 gap-3">
                                        {[
                                            { key: 'salaryCost', label: 'Salary/Cost of Service' },
                                            { key: 'serviceGaps', label: 'Service/Contract Gaps (if any)' },
                                        ].map((item) => (
                                            <label key={item.key} className="flex items-center gap-3">
                                                <input
                                                    type="checkbox"
                                                    checked={formData.additionalInfo[item.key]}
                                                    onChange={(e) => setFormData({
                                                        ...formData,
                                                        additionalInfo: { ...formData.additionalInfo, [item.key]: e.target.checked }
                                                    })}
                                                    className="h-4 w-4"
                                                />
                                                <span>{item.label}</span>
                                            </label>
                                        ))}
                                        <label className="flex items-center gap-3">
                                            <input type="checkbox" className="h-4 w-4" />
                                            <span>Others (please specify):</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.additionalInfo.othersSpecify}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                additionalInfo: { ...formData.additionalInfo, othersSpecify: e.target.value }
                                            })}
                                            className="border border-gray-300 rounded-md px-3 py-2 text-sm"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-4 text-sm">
                                    <div>
                                        <label className="font-semibold text-[#091538]">Office</label>
                                        <input
                                            type="text"
                                            value={formData.office}
                                            onChange={(e) => setFormData({ ...formData, office: e.target.value })}
                                            className="mt-2 w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="font-semibold text-[#091538]">Signature over Printed Name</label>
                                        <input
                                            type="text"
                                            value={formData.signatureName}
                                            readOnly
                                            className="mt-2 w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-gray-50 cursor-not-allowed"
                                        />
                                        {/* Display signature image in the form for PDF capture */}
                                        {eSignaturePreview && (
                                            <div className="mt-2 flex justify-start">
                                                <img
                                                    src={eSignaturePreview.startsWith('/') ? eSignaturePreview : eSignaturePreview}
                                                    alt="Signature"
                                                    className="h-12 border border-gray-300 rounded"
                                                />
                                            </div>
                                        )}
                                        <div className="mt-3">
                                            <label className="block text-sm font-medium text-[#091538] mb-2">Upload E-Signature</label>
                                            <div className="flex items-center gap-4">
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={handleESignatureUpload}
                                                    className="text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                                                />
                                                {eSignaturePreview && (
                                                    <img
                                                        src={eSignaturePreview.startsWith('/') ? eSignaturePreview : eSignaturePreview}
                                                        alt="E-Signature Preview"
                                                        className="h-16 border border-gray-300 rounded"
                                                    />
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="font-semibold text-[#091538]">Contact no.</label>
                                        <input
                                            type="text"
                                            value={formData.contactNo}
                                            readOnly
                                            className="mt-2 w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-gray-50 cursor-not-allowed"
                                        />
                                    </div>
                                </div>

                                <div className="border-t border-gray-200 pt-6 text-sm">
                                    <p className="font-semibold text-[#091538] text-center mb-4">PLEASE FILL-OUT COMPLETELY FOR VALIDATION PURPOSES.</p>
                                    <div className="grid grid-cols-1 gap-4">
                                        <div className="grid grid-cols-3 gap-4">
                                            <div>
                                                <label className="block text-xs font-medium text-gray-700 mb-1">First Name</label>
                                                <input
                                                    type="text"
                                                    value={formData.firstName}
                                                    readOnly
                                                    className="border border-gray-300 rounded-md px-3 py-2 text-sm w-full bg-gray-50 cursor-not-allowed"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-gray-700 mb-1">Middle Name</label>
                                                <input
                                                    type="text"
                                                    value={formData.middleName}
                                                    readOnly
                                                    className="border border-gray-300 rounded-md px-3 py-2 text-sm w-full bg-gray-50 cursor-not-allowed"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-gray-700 mb-1">Family Name</label>
                                                <input
                                                    type="text"
                                                    value={formData.familyName}
                                                    readOnly
                                                    className="border border-gray-300 rounded-md px-3 py-2 text-sm w-full bg-gray-50 cursor-not-allowed"
                                                />
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-xs font-medium text-gray-700 mb-1">Date of Birth</label>
                                                <input
                                                    type="date"
                                                    value={formData.dateOfBirth}
                                                    readOnly
                                                    className="border border-gray-300 rounded-md px-3 py-2 text-sm w-full bg-gray-50 cursor-not-allowed"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-gray-700 mb-1">Place of Birth</label>
                                                <input
                                                    type="text"
                                                    value={formData.placeOfBirth}
                                                    readOnly
                                                    className="border border-gray-300 rounded-md px-3 py-2 text-sm w-full bg-gray-50 cursor-not-allowed"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 mb-1">Email Address</label>
                                            <input
                                                type="email"
                                                value={formData.emailAddress}
                                                readOnly
                                                className="border border-gray-300 rounded-md px-3 py-2 text-sm w-full bg-gray-50 cursor-not-allowed"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex justify-between items-center pt-6">
                                    {/* Export/Import/PDF Buttons - Left */}
                                    <div className="flex gap-3">
                                        <button
                                            type="button"
                                            onClick={handleGeneratePdfPreview}
                                            className="bg-red-500 text-white px-4 py-2 rounded-full font-bold hover:bg-red-600 transition shadow-lg flex items-center gap-2"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                            </svg>
                                            Download PDF
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleExport}
                                            className="bg-green-500 text-white px-4 py-2 rounded-full font-bold hover:bg-green-600 transition shadow-lg flex items-center gap-2"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                            </svg>
                                            Export Excel
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => fileInputRef.current.click()}
                                            className="bg-blue-500 text-white px-4 py-2 rounded-full font-bold hover:bg-blue-600 transition shadow-lg flex items-center gap-2"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                            </svg>
                                            Import Excel
                                        </button>
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept=".xlsx,.xls"
                                            onChange={handleImport}
                                            className="hidden"
                                        />
                                    </div>

                                    {/* Submit Button - Right */}
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="bg-[#091538] text-white px-12 py-3 rounded-full font-black uppercase tracking-wide hover:opacity-90 transition shadow-lg disabled:opacity-50"
                                    >
                                        {processing ? 'Submitting...' : 'Submit Request'}
                                    </button>
                                </div>
                            </div>
                        </section>
                    </form>
                </main>
            </div>
        </div>
    );
}
