import React, { useState, useRef, useEffect } from 'react';
import { Head, useForm } from '@inertiajs/react';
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
    const [signaturePosition, setSignaturePosition] = useState({ x: 0, y: 0 });
    const [signatureSize, setSignatureSize] = useState({ width: 100, height: 50 });
    const [isDraggingSignature, setIsDraggingSignature] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const [isResizing, setIsResizing] = useState(false);
    const signatureContainerRef = useRef(null);
    const [successMessage, setSuccessMessage] = useState('');
    const [exportFormat, setExportFormat] = useState('word');
    const [importFormat, setImportFormat] = useState('word');
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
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

    // Handle ESC key to close PDF preview modal
    useEffect(() => {
        const handleEscKey = (e) => {
            if (e.key === 'Escape' && showPdfPreview) {
                handleClosePdfPreview();
            }
        };

        document.addEventListener('keydown', handleEscKey);
        return () => document.removeEventListener('keydown', handleEscKey);
    }, [showPdfPreview]);

    const handleESignatureUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            setESignatureFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setESignaturePreview(reader.result);
                setSignaturePosition({ x: 0, y: 0 });
                setSignatureSize({ width: 100, height: 50 });
            };
            reader.readAsDataURL(file);
        }
    };

    // Signature drag handlers
    const handleSignatureMouseDown = (e) => {
        if (e.button === 0 && !isResizing) {
            setIsDraggingSignature(true);
            setDragStart({
                x: e.clientX - signaturePosition.x,
                y: e.clientY - signaturePosition.y,
            });
        }
    };

    const handleMouseMove = (e) => {
        if (isDraggingSignature && signatureContainerRef.current) {
            const rect = signatureContainerRef.current.getBoundingClientRect();
            let newX = e.clientX - dragStart.x - rect.left;
            let newY = e.clientY - dragStart.y - rect.top;

            // Keep signature within bounds
            newX = Math.max(0, Math.min(newX, rect.width - signatureSize.width));
            newY = Math.max(0, Math.min(newY, rect.height - signatureSize.height));

            setSignaturePosition({ x: newX, y: newY });
        }
    };

    const handleMouseUp = () => {
        setIsDraggingSignature(false);
    };

    // Resize handlers
    const handleResizeStart = (e) => {
        e.stopPropagation();
        setIsResizing(true);
        setDragStart({ x: e.clientX, y: e.clientY });
    };

    const handleResizeMove = (e) => {
        if (isResizing) {
            const deltaX = e.clientX - dragStart.x;
            const deltaY = e.clientY - dragStart.y;

            const newWidth = Math.max(50, signatureSize.width + deltaX);
            const newHeight = Math.max(30, signatureSize.height + deltaY);

            setSignatureSize({ width: newWidth, height: newHeight });
            setDragStart({ x: e.clientX, y: e.clientY });
        }
    };

    const handleResizeEnd = () => {
        setIsResizing(false);
    };

    // Add event listeners for dragging and resizing
    useEffect(() => {
        if (isDraggingSignature) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
            return () => {
                document.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseup', handleMouseUp);
            };
        }
    }, [isDraggingSignature, signaturePosition, signatureSize, dragStart]);

    useEffect(() => {
        if (isResizing) {
            document.addEventListener('mousemove', handleResizeMove);
            document.addEventListener('mouseup', handleResizeEnd);
            return () => {
                document.removeEventListener('mousemove', handleResizeMove);
                document.removeEventListener('mouseup', handleResizeEnd);
            };
        }
    }, [isResizing, signatureSize, dragStart]);

    // Auto-hide success message after 3 seconds
    useEffect(() => {
        if (successMessage) {
            const timer = setTimeout(() => setSuccessMessage(''), 3000);
            return () => clearTimeout(timer);
        }
    }, [successMessage]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validation: Check if at least one document is requested
        const hasDocumentSelected = 
            formData.documents.serviceRecord ||
            formData.documents.certificateOfEmployment ||
            formData.documents.certificateOfLeaveWithoutPay ||
            formData.documents.certificateOfLeaveCredits ||
            formData.documents.clearanceCertificate ||
            (formData.documents.othersSpecify && formData.documents.othersSpecify.trim() !== '');

        if (!hasDocumentSelected) {
            alert('Please select at least one document or specify in "Others"');
            return;
        }

        // Validation: Check if purpose is filled
        if (!formData.purpose || formData.purpose.trim() === '') {
            alert('Please provide a purpose for your request');
            return;
        }

        // Validation: Check if office is filled
        if (!formData.office || formData.office.trim() === '') {
            alert('Please provide the office information');
            return;
        }

        // Validation: Check if contact number is filled
        if (!formData.contactNo || formData.contactNo.trim() === '') {
            alert('Please provide a contact number');
            return;
        }
        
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

                {/* Back Arrow Button */}
                <button
                    onClick={() => window.history.back()}
                    className="fixed left-6 top-32 z-30 bg-white rounded-full p-4 hover:bg-gray-100 transition-all shadow-lg"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-[#091538]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                </button>

                {/* Success Toast Notification */}
                {successMessage && (
                    <div className="fixed top-5 left-1/2 transform -translate-x-1/2 bg-green-200 text-black px-8 py-3 rounded-full font-black uppercase text-sm italic shadow-lg z-[1000]">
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
                <button
                    onClick={() => window.history.back()}
                    className="fixed left-6 top-32 z-30 bg-white rounded-full p-4 hover:bg-gray-100 transition-all shadow-lg"
                    aria-label="Back to previous page"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-[#091538]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                </button>

                <main className="w-full px-10 py-12">
                    <form onSubmit={handleSubmit}>
                        <div ref={formRef} className="bg-white rounded-3xl shadow-2xl p-8 space-y-8">
                            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                                <div>
                                    <h2 className="text-2xl font-black text-[#091538]">Human Resources Request</h2>
                                    <p className="text-sm text-gray-500">Document Request Form</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <label className="text-sm font-semibold text-gray-700">Date</label>
                                    <input
                                        type="date"
                                        value={formData.date}
                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                        className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                    />
                                </div>
                            </div>

                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="bg-gray-50 rounded-2xl p-5 border border-gray-200">
                                    <h3 className="text-sm font-bold text-[#091538] mb-3 uppercase">Requested Documents <span className="text-red-500">*</span></h3>
                                    <p className="text-xs text-gray-600 mb-3 italic">Please select at least one document</p>
                                    <div className="space-y-2 text-sm text-gray-700">
                                        {[
                                            { key: 'serviceRecord', label: 'Service Record' },
                                            { key: 'certificateOfEmployment', label: 'Certificate of Employment' },
                                            { key: 'certificateOfLeaveWithoutPay', label: 'Certificate of Leave without Pay' },
                                            { key: 'certificateOfLeaveCredits', label: 'Certificate of Leave Credits' },
                                            { key: 'clearanceCertificate', label: 'Duly Accomplished Office Clearance Certificate Form' },
                                        ].map((item) => (
                                            <label key={item.key} className="flex items-center gap-2">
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
                                    </div>
                                    <div className="mt-3">
                                        <label className="text-sm text-gray-700">Others (please specify)</label>
                                        <input
                                            type="text"
                                            value={formData.documents.othersSpecify}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                documents: { ...formData.documents, othersSpecify: e.target.value }
                                            })}
                                            className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                        />
                                    </div>
                                </div>

                                <div className="bg-gray-50 rounded-2xl p-5 border border-gray-200">
                                    <h3 className="text-sm font-bold text-[#091538] mb-3 uppercase">Additional Information</h3>
                                    <div className="space-y-2 text-sm text-gray-700">
                                        {[
                                            { key: 'salaryCost', label: 'Salary/Cost of Service' },
                                            { key: 'serviceGaps', label: 'Service/Contract Gaps (if any)' },
                                        ].map((item) => (
                                            <label key={item.key} className="flex items-center gap-2">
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
                                    </div>
                                    <div className="mt-3">
                                        <label className="text-sm text-gray-700">Others (please specify)</label>
                                        <input
                                            type="text"
                                            value={formData.additionalInfo.othersSpecify}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                additionalInfo: { ...formData.additionalInfo, othersSpecify: e.target.value }
                                            })}
                                            className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="bg-gray-50 rounded-2xl p-5 border border-gray-200">
                                <h3 className="text-sm font-bold text-[#091538] mb-3 uppercase">Purpose <span className="text-red-500">*</span></h3>
                                <textarea
                                    value={formData.purpose}
                                    onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                                    className="w-full border border-gray-300 rounded-lg p-3 text-sm min-h-[120px] focus:outline-none focus:border-[#091538]"
                                    placeholder="Please provide the purpose of your request"
                                    required
                                />
                            </div>

                            <div className="grid md:grid-cols-2 gap-6">
                                <div>
                                    <label className="text-sm font-semibold text-gray-700">Office <span className="text-red-500">*</span></label>
                                    <input
                                        type="text"
                                        value={formData.office}
                                        onChange={(e) => setFormData({ ...formData, office: e.target.value })}
                                        className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                        placeholder="Enter your office"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-semibold text-gray-700">Contact No.</label>
                                    <input
                                        type="text"
                                        value={formData.contactNo}
                                        readOnly
                                        className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100"
                                    />
                                </div>
                            </div>

                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="bg-gray-50 rounded-2xl p-5 border border-gray-200">
                                    <h3 className="text-sm font-bold text-[#091538] mb-3 uppercase">Signature</h3>
                                    <div 
                                        ref={signatureContainerRef}
                                        className="border border-dashed border-gray-300 rounded-lg p-4 min-h-[200px] bg-white flex items-center justify-center relative overflow-hidden select-none"
                                        onMouseMove={handleMouseMove}
                                        onMouseUp={handleMouseUp}
                                    >
                                        {eSignaturePreview ? (
                                            <div
                                                className="absolute bg-white border border-gray-400 rounded cursor-move hover:border-blue-500 transition-colors"
                                                style={{
                                                    left: `${signaturePosition.x}px`,
                                                    top: `${signaturePosition.y}px`,
                                                    width: `${signatureSize.width}px`,
                                                    height: `${signatureSize.height}px`,
                                                    cursor: isDraggingSignature ? 'grabbing' : 'grab',
                                                }}
                                                onMouseDown={handleSignatureMouseDown}
                                            >
                                                <img
                                                    src={eSignaturePreview.startsWith('/') ? eSignaturePreview : eSignaturePreview}
                                                    alt="Signature"
                                                    className="w-full h-full object-contain pointer-events-none"
                                                    draggable="false"
                                                />
                                                {/* Resize handle */}
                                                <div
                                                    className="absolute bottom-0 right-0 w-4 h-4 bg-blue-500 cursor-se-resize rounded-tr hover:bg-blue-700"
                                                    onMouseDown={handleResizeStart}
                                                    title="Drag to resize"
                                                />
                                            </div>
                                        ) : (
                                            <span className="text-sm text-gray-500">No signature uploaded - Upload and then drag/resize</span>
                                        )}
                                    </div>
                                    <div className="mt-3 p-3 bg-blue-50 rounded text-xs text-blue-700 border border-blue-200">
                                        <p>💡 <strong>How to use:</strong></p>
                                        <p>1. Upload your signature image</p>
                                        <p>2. Drag to move it around</p>
                                        <p>3. Use the blue handle (bottom-right) to resize</p>
                                    </div>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleESignatureUpload}
                                        className="mt-3 text-sm"
                                    />
                                    <input
                                        type="text"
                                        value={formData.signatureName}
                                        readOnly
                                        className="mt-3 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100"
                                    />
                                </div>

                                <div className="bg-gray-50 rounded-2xl p-5 border border-gray-200">
                                    <h3 className="text-sm font-bold text-[#091538] mb-3 uppercase">Validation Details</h3>
                                    <div className="grid grid-cols-1 gap-3">
                                        <input
                                            type="text"
                                            value={formData.firstName}
                                            readOnly
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100"
                                            placeholder="First Name"
                                        />
                                        <input
                                            type="text"
                                            value={formData.middleName}
                                            readOnly
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100"
                                            placeholder="Middle Name"
                                        />
                                        <input
                                            type="text"
                                            value={formData.familyName}
                                            readOnly
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100"
                                            placeholder="Family Name"
                                        />
                                        <input
                                            type="date"
                                            value={formData.dateOfBirth}
                                            readOnly
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100"
                                        />
                                        <input
                                            type="text"
                                            value={formData.placeOfBirth}
                                            readOnly
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100"
                                            placeholder="Place of Birth"
                                        />
                                        <input
                                            type="email"
                                            value={formData.emailAddress}
                                            readOnly
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100"
                                            placeholder="Email Address"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="bg-[#091538] text-white px-6 py-3 rounded-full font-bold uppercase tracking-widest hover:opacity-90 disabled:opacity-50"
                                >
                                    {processing ? 'Submitting...' : 'Submit Request'}
                                </button>
                            </div>
                        </div>
                    </form>
                </main>
            </div>
        </div>
    );
}
