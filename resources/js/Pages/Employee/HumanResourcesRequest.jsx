import React, { useState, useRef, useEffect } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import Header from '../../Components/Header';
import * as XLSX from 'xlsx';
import { Document, Packer, Paragraph, HeadingLevel } from 'docx';
import mammoth from 'mammoth/mammoth.browser';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/legacy/build/pdf.worker.min.js`;

export default function HumanResourcesRequest({ employee, unreadNotifications = 0 }) {
    const fileInputRef = useRef(null);
    const formRef = useRef(null);
    const [showPdfPreview, setShowPdfPreview] = useState(false);
    const [pdfPreviewUrl, setPdfPreviewUrl] = useState(null);
    const [eSignatureFile, setESignatureFile] = useState(null);
    const [eSignaturePreview, setESignaturePreview] = useState(employee?.e_signature || null);
    const [successMessage, setSuccessMessage] = useState('');
    const [exportFormat, setExportFormat] = useState('word');
    const [importFormat, setImportFormat] = useState('word');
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

    const buildTextLines = () => ([
        'DOCUMENT REQUEST FORM',
        '',
        `Date: ${formData.date}`,
        '',
        'REQUESTED DOCUMENTS:',
        `${formData.documents.serviceRecord ? '☑' : '☐'} Service Record`,
        `${formData.documents.certificateOfEmployment ? '☑' : '☐'} Certificate of Employment`,
        `${formData.documents.certificateOfLeaveWithoutPay ? '☑' : '☐'} Certificate of Leave without Pay`,
        `${formData.documents.certificateOfLeaveCredits ? '☑' : '☐'} Certificate of Leave Credits`,
        `${formData.documents.clearanceCertificate ? '☑' : '☐'} Clearance Certificate`,
        `${formData.documents.othersSpecify ? '☑ Others: ' + formData.documents.othersSpecify : '☐ Others:'}`,
        '',
        `Purpose: ${formData.purpose}`,
        '',
        'ADDITIONAL INFORMATION:',
        `${formData.additionalInfo.salaryCost ? '☑' : '☐'} Salary/Cost of Service`,
        `${formData.additionalInfo.serviceGaps ? '☑' : '☐'} Service/Contract Gaps`,
        `${formData.additionalInfo.othersSpecify ? '☑ Others: ' + formData.additionalInfo.othersSpecify : '☐ Others:'}`,
        '',
        `Office: ${formData.office}`,
        `Contact No: ${formData.contactNo}`,
        '',
        'PERSONAL INFORMATION:',
        `First Name: ${formData.firstName}`,
        `Middle Name: ${formData.middleName}`,
        `Family Name: ${formData.familyName}`,
        `Date of Birth: ${formData.dateOfBirth}`,
        `Place of Birth: ${formData.placeOfBirth}`,
        `Email Address: ${formData.emailAddress}`,
        '',
        `Signature Name: ${formData.signatureName}`,
    ]);

    const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const parseFormDataFromText = (text) => {
        const normalized = text.replace(/\r/g, '');
        const findValue = (label) => {
            const match = normalized.match(new RegExp(`${escapeRegExp(label)}:\\s*([^\n]+)`, 'i'));
            return match ? match[1].trim() : '';
        };
        const isChecked = (label) => {
            const safe = escapeRegExp(label);
            return new RegExp(`(☑|\\[x\\])\\s*${safe}`, 'i').test(normalized);
        };
        const othersMatches = [...normalized.matchAll(/Others:\s*([^\n]*)/gi)];
        const docOthers = othersMatches[0]?.[1]?.trim() || '';
        const addOthers = othersMatches[1]?.[1]?.trim() || '';

        return {
            date: findValue('Date'),
            documents: {
                serviceRecord: isChecked('Service Record'),
                certificateOfEmployment: isChecked('Certificate of Employment'),
                certificateOfLeaveWithoutPay: isChecked('Certificate of Leave without Pay'),
                certificateOfLeaveCredits: isChecked('Certificate of Leave Credits'),
                clearanceCertificate: isChecked('Clearance Certificate'),
                othersSpecify: docOthers,
            },
            purpose: findValue('Purpose'),
            additionalInfo: {
                salaryCost: isChecked('Salary/Cost of Service'),
                serviceGaps: isChecked('Service/Contract Gaps'),
                othersSpecify: addOthers,
            },
            office: findValue('Office'),
        };
    };

    const applyImportedText = (text) => {
        const imported = parseFormDataFromText(text || '');
        setFormData((prev) => ({
            ...prev,
            date: imported.date || prev.date,
            documents: {
                ...prev.documents,
                ...imported.documents,
            },
            purpose: imported.purpose || prev.purpose,
            additionalInfo: {
                ...prev.additionalInfo,
                ...imported.additionalInfo,
            },
            office: imported.office || prev.office,
        }));
    };

    const handleExport = async () => {
        if (exportFormat === 'excel') {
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
            return;
        }

        if (exportFormat === 'pdf') {
            await handleGeneratePdfPreview();
            return;
        }

        const lines = buildTextLines();
        const doc = new Document({
            sections: [{
                children: lines.map((line, index) => new Paragraph({
                    text: line || ' ',
                    heading: index === 0 ? HeadingLevel.HEADING_1 : undefined,
                })),
            }],
        });
        const blob = await Packer.toBlob(doc);
        saveAs(blob, `HR_Request_${new Date().getTime()}.docx`);
    };

    const handleImport = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        try {
            if (importFormat === 'excel') {
                const data = new Uint8Array(await file.arrayBuffer());
                const workbook = XLSX.read(data, { type: 'array' });
                const worksheet = workbook.Sheets[workbook.SheetNames[0]];
                const jsonData = XLSX.utils.sheet_to_json(worksheet);

                if (jsonData.length > 0) {
                    const imported = jsonData[0];
                    setFormData((prev) => ({
                        ...prev,
                        date: imported['Date'] || prev.date,
                        documents: {
                            ...prev.documents,
                            serviceRecord: imported['Service Record'] === 'Yes',
                            certificateOfEmployment: imported['Certificate of Employment'] === 'Yes',
                            certificateOfLeaveWithoutPay: imported['Certificate of Leave without Pay'] === 'Yes',
                            certificateOfLeaveCredits: imported['Certificate of Leave Credits'] === 'Yes',
                            clearanceCertificate: imported['Clearance Certificate'] === 'Yes',
                            othersSpecify: imported['Other Documents'] || prev.documents.othersSpecify,
                        },
                        purpose: imported['Purpose'] || prev.purpose,
                        additionalInfo: {
                            ...prev.additionalInfo,
                            salaryCost: imported['Salary/Cost'] === 'Yes',
                            serviceGaps: imported['Service Gaps'] === 'Yes',
                            othersSpecify: imported['Other Additional Info'] || prev.additionalInfo.othersSpecify,
                        },
                        office: imported['Office'] || prev.office,
                    }));
                }
                alert('Excel file imported successfully!');
                return;
            }

            if (importFormat === 'pdf') {
                const data = await file.arrayBuffer();
                const pdf = await pdfjsLib.getDocument({ data }).promise;
                let text = '';
                for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
                    const page = await pdf.getPage(pageNum);
                    const content = await page.getTextContent();
                    text += content.items.map((item) => item.str).join(' ') + '\n';
                }
                applyImportedText(text);
                alert('PDF imported successfully!');
                return;
            }

            const arrayBuffer = await file.arrayBuffer();
            const result = await mammoth.extractRawText({ arrayBuffer });
            applyImportedText(result.value || '');
            alert('Word document imported successfully!');
        } catch (error) {
            console.error('Error importing file:', error);
            alert('Error importing file. Please make sure it is valid for the selected format.');
        } finally {
            e.target.value = '';
        }
    };

    const importAccept = importFormat === 'excel'
        ? '.xlsx,.xls,.csv'
        : importFormat === 'pdf'
            ? '.pdf'
            : '.docx,.doc';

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

    // Auto-hide success message after 3 seconds
    useEffect(() => {
        if (successMessage) {
            const timer = setTimeout(() => setSuccessMessage(''), 3000);
            return () => clearTimeout(timer);
        }
    }, [successMessage]);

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
        
        // Then submit the form using fetch to avoid Inertia issues
        try {
            const response = await fetch('/request/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                },
                body: JSON.stringify({
                    title: 'HR Document Request',
                    form_type: 'HR Request',
                    department: 'Human Resources',
                    form_data: formData,
                }),
            });

            const data = await response.json();
            
            if (data.success) {
                setSuccessMessage('Request submitted successfully! The HR head will review your request.');
                setTimeout(() => {
                    window.location.href = '/employee_dashboard';
                }, 2000);
            } else {
                setSuccessMessage('Error submitting request. Please try again.');
            }
        } catch (error) {
            console.error('Error submitting request:', error);
            setSuccessMessage('Error submitting request. Please try again.');
        }
    };

    return (
        <div className="bg-white min-h-screen">
            <div className="bg-[#091538] min-h-screen text-gray-900" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                <Head title="Human Resources Request" />

                <Header
                    user={employee}
                    role="employee"
                    accountLabel="Employee Account"
                    unreadNotifications={unreadNotifications}
                />

                {/* Success Toast Notification */}
                {successMessage && (
                    <div className="fixed top-5 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-8 py-3 rounded-full font-black uppercase text-sm italic shadow-lg z-[1000] animate-pulse">
                        {successMessage}
                    </div>
                )}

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
                                    {/* Export/Import Buttons - Left */}
                                    <div className="flex flex-wrap gap-3">
                                        <div className="flex items-center gap-2 bg-white rounded-full px-4 py-2 shadow-lg">
                                            <span className="text-xs font-black uppercase text-gray-600">Export</span>
                                            <select
                                                value={exportFormat}
                                                onChange={(e) => setExportFormat(e.target.value)}
                                                className="text-sm font-bold text-gray-700 bg-transparent outline-none"
                                            >
                                                <option value="word">Word</option>
                                                <option value="excel">Excel</option>
                                                <option value="pdf">PDF</option>
                                            </select>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={handleExport}
                                            className="bg-green-500 text-white px-4 py-2 rounded-full font-bold hover:bg-green-600 transition shadow-lg flex items-center gap-2"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                            </svg>
                                            Export
                                        </button>

                                        <div className="flex items-center gap-2 bg-white rounded-full px-4 py-2 shadow-lg">
                                            <span className="text-xs font-black uppercase text-gray-600">Import</span>
                                            <select
                                                value={importFormat}
                                                onChange={(e) => setImportFormat(e.target.value)}
                                                className="text-sm font-bold text-gray-700 bg-transparent outline-none"
                                            >
                                                <option value="word">Word</option>
                                                <option value="excel">Excel</option>
                                                <option value="pdf">PDF</option>
                                            </select>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => fileInputRef.current.click()}
                                            className="bg-blue-500 text-white px-4 py-2 rounded-full font-bold hover:bg-blue-600 transition shadow-lg flex items-center gap-2"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                            </svg>
                                            Import
                                        </button>
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept={importAccept}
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
