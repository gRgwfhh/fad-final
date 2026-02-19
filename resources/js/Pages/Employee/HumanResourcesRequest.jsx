import React, { useState, useRef, useEffect } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import Header from '../../Components/Header';
import * as XLSX from 'xlsx';
import { Document, Packer, Paragraph, HeadingLevel } from 'docx';
import mammoth from 'mammoth/mammoth.browser';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/legacy/build/pdf.worker.min.js`;

export default function HumanResourcesRequest({ employee, unreadNotifications = 0, role = 'employee' }) {
    const fileInputRef = useRef(null);
    const formRef = useRef(null);
    const [showDocumentModal, setShowDocumentModal] = useState(false);
    const [offices, setOffices] = useState([]);
    const [successMessage, setSuccessMessage] = useState('');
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
        contactNo: '',
        firstName: '',
        middleName: '',
        familyName: '',
        dateOfBirth: '',
        placeOfBirth: '',
        emailAddress: '',
    });


    // Show the document modal for approved requests (simulate for demo)
    useEffect(() => {
        if (window.location.hash === '#approved') {
            setShowDocumentModal(true);
        }
    }, []);

    return (
        <div className="bg-white min-h-screen">
            <div className="bg-[#091538] min-h-screen text-gray-900" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                <Head title="Human Resources Request" />
                <Header
                    user={employee}
                    role={role}
                    accountLabel={role === 'head' ? 'Head Account' : 'Employee Account'}
                    unreadNotifications={unreadNotifications}
                />

                        {/* Success Toast Notification */}
                        {successMessage && (
                            <div className="fixed top-5 left-1/2 transform -translate-x-1/2 bg-green-200 text-black px-8 py-3 rounded-full font-black uppercase text-sm italic shadow-lg z-[1000]">
                                {successMessage}
                            </div>
                        )}

                        {/* Approved HR Request Document Modal */}
                        {showDocumentModal && (
                            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black bg-opacity-75 p-4">
                                <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[95vh] flex flex-col">
                                    <div className="flex justify-between items-center p-6 border-b">
                                        <h3 className="text-xl font-black text-[#091538]">REQUEST DETAILS</h3>
                                        <button
                                            onClick={() => setShowDocumentModal(false)}
                                            className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
                                        >
                                            ×
                                        </button>
                                    </div>
                                    <div className="flex-1 overflow-auto p-6 bg-gray-50 flex justify-center items-center">
                                        <div style={{ background: 'white', width: '595px', minHeight: '842px', boxShadow: '0 0 8px #ccc', padding: '32px', position: 'relative', fontFamily: 'Arial, sans-serif', fontSize: '13px' }}>
                                            {/* Header Logos and Title */}
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                                <img src="/images/logo1.png" alt="Logo1" style={{ height: 48 }} />
                                                <img src="/images/logo2.png" alt="Logo2" style={{ height: 48 }} />
                                            </div>
                                            <div style={{ textAlign: 'right', fontSize: 12, marginBottom: 8 }}>
                                                <span style={{ fontWeight: 'bold' }}>DMW-HRMO-PERSONNEL-A-ROST-25-01-000</span><br />
                                                <span>Date: {formData.date}</span>
                                            </div>
                                            <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: 16, marginBottom: 8 }}>DOCUMENT REQUEST FORM</div>
                                            <div style={{ marginBottom: 8 }}>
                                                <div>Human Resource Management Office<br />Finance and Administrative Division<br />Department of Migrant Workers<br />Regional Office 10</div>
                                            </div>
                                            <div style={{ marginBottom: 8 }}>
                                                <div>May I request for issuance of:</div>
                                                <div style={{ marginLeft: 16 }}>
                                                    <div><input type="checkbox" checked={formData.documents.serviceRecord} readOnly /> Service Record</div>
                                                    <div><input type="checkbox" checked={formData.documents.certificateOfEmployment} readOnly /> Certificate of Employment</div>
                                                    <div><input type="checkbox" checked={formData.documents.certificateOfLeaveWithoutPay} readOnly /> Certificate of Leave without Pay</div>
                                                    <div><input type="checkbox" checked={formData.documents.certificateOfLeaveCredits} readOnly /> Certificate of Leave Credits</div>
                                                    <div><input type="checkbox" checked={formData.documents.clearanceCertificate} readOnly /> Duly Accomplished Office Clearance Certificate Form</div>
                                                    <div><input type="checkbox" checked={!!formData.documents.othersSpecify} readOnly /> Others (please specify): {formData.documents.othersSpecify}</div>
                                                </div>
                                            </div>
                                            <div style={{ marginBottom: 8 }}>
                                                <div>Purpose: <span style={{ borderBottom: '1px solid #000', minWidth: 200, display: 'inline-block' }}>{formData.purpose}</span></div>
                                            </div>
                                            <div style={{ marginBottom: 8 }}>
                                                <div>Additional information (if requested):</div>
                                                <div style={{ marginLeft: 16 }}>
                                                    <div><input type="checkbox" checked={formData.additionalInfo.salaryCost} readOnly /> Salary/Cost of Service</div>
                                                    <div><input type="checkbox" checked={formData.additionalInfo.serviceGaps} readOnly /> Service/Contract Gaps (if any)</div>
                                                    <div><input type="checkbox" checked={!!formData.additionalInfo.othersSpecify} readOnly /> Others (please specify): {formData.additionalInfo.othersSpecify}</div>
                                                </div>
                                            </div>
                                            <div style={{ marginBottom: 8 }}>
                                                <div>Contact no.: <span style={{ borderBottom: '1px solid #000', minWidth: 120, display: 'inline-block' }}>{formData.contactNo}</span></div>
                                            </div>
                                            <div style={{ margin: '24px 0 8px 0', textAlign: 'right' }}>
                                                <div style={{ minWidth: 200, borderBottom: '1px solid #000', display: 'inline-block', marginBottom: 2 }}>&nbsp;</div><br />
                                                <span style={{ fontSize: 12 }}>Signature over Printed Name</span>
                                            </div>
                                            <div style={{ margin: '32px 0 8px 0', fontWeight: 'bold', textAlign: 'center', fontSize: 13 }}>PLEASE FILL-OUT COMPLETELY FOR VALIDATION PURPOSES.</div>
                                            <div style={{ marginBottom: 8 }}>
                                                <div>NAME: <span style={{ borderBottom: '1px solid #000', minWidth: 120, display: 'inline-block' }}>{formData.firstName}</span> <span style={{ borderBottom: '1px solid #000', minWidth: 120, display: 'inline-block' }}>{formData.middleName}</span> <span style={{ borderBottom: '1px solid #000', minWidth: 120, display: 'inline-block' }}>{formData.familyName}</span></div>
                                                <div style={{ fontSize: 11, marginLeft: 60 }}>(FIRST NAME) <span style={{ marginLeft: 60 }}>(MIDDLE NAME)</span> <span style={{ marginLeft: 60 }}>(FAMILY NAME)</span></div>
                                            </div>
                                            <div style={{ marginBottom: 8 }}>
                                                <div>DATE OF BIRTH: <span style={{ borderBottom: '1px solid #000', minWidth: 100, display: 'inline-block' }}>{formData.dateOfBirth}</span> PLACE OF BIRTH: <span style={{ borderBottom: '1px solid #000', minWidth: 100, display: 'inline-block' }}>{formData.placeOfBirth}</span></div>
                                            </div>
                                            <div style={{ marginBottom: 8 }}>
                                                <div>EMAIL ADDRESS: <span style={{ borderBottom: '1px solid #000', minWidth: 200, display: 'inline-block' }}>{formData.emailAddress}</span></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* ...existing code for the rest of the page (form, etc.)... */}

                        <main className="w-full px-10 py-12">
                            <form onSubmit={handleSubmit}>
                                <div ref={formRef} className="bg-white rounded-3xl shadow-2xl p-8 space-y-8">
                                    <button type="button" onClick={() => router.visit(role === 'head' ? '/head_dashboard' : '/employee_dashboard')} className="flex items-center gap-1 text-sm text-gray-500 hover:text-blue-600 mb-6 transition-colors">
                                        <ArrowLeft className="w-4 h-4" />
                                        <span>Back to Dashboard</span>
                                    </button>
                                    {/* ...existing code for the form fields... */}
                                </div>
                            </form>
                        </main>
                    </div>
                </div>
            );
        // End of main component return
    // Remove stray code after return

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
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const margin = 15;
        const bottomMargin = 20;
        let yPos = 20;

        // Helper function to check if we need a new page
        const checkPageBreak = (requiredSpace = 10) => {
            if (yPos + requiredSpace > pageHeight - bottomMargin) {
                pdf.addPage();
                yPos = 20;
            }
        };

        // Helper function to draw checkbox
        const drawCheckbox = (x, y, checked) => {
            pdf.rect(x, y, 4, 4);
            if (checked) {
                pdf.setFont('helvetica', 'bold');
                pdf.text('✓', x + 0.5, y + 3);
                pdf.setFont('helvetica', 'normal');
            }
        };

        // Title Section
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(11);
        pdf.text('DMW-HRMO-PERSONNEL-A-ROGT-25-01-00b', pageWidth / 2, yPos, { align: 'center' });
        yPos += 7;

        pdf.setFontSize(14);
        pdf.text('DOCUMENT REQUEST FORM', pageWidth / 2, yPos, { align: 'center' });
        yPos += 10;

        // Date
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'normal');
        const currentDate = new Date().toLocaleDateString();
        pdf.text(`Date: ${currentDate}`, pageWidth - margin - 30, yPos);
        yPos += 8;

        // Office Information
        pdf.setFontSize(9);
        pdf.text('Human Resource Management Office', margin, yPos);
        yPos += 4;
        pdf.text('Finance and Administrative Division', margin, yPos);
        yPos += 4;
        pdf.text('Atty. Hans Leo J. Cacdac', margin, yPos);
        yPos += 4;
        pdf.text('Regional Office 10', margin, yPos);
        yPos += 8;

        // Document Request Section
        pdf.setFont('helvetica', 'normal');
        pdf.text('May I request for issuance of:', margin, yPos);
        yPos += 6;

        const documents = [
            { label: 'Service Record', checked: formData.documents.serviceRecord },
            { label: 'Certificate of Employment', checked: formData.documents.certificateOfEmployment },
            { label: 'Certificate of Leave without Pay', checked: formData.documents.certificateOfLeaveWithoutPay },
            { label: 'Certificate of Leave Credits', checked: formData.documents.certificateOfLeaveCredits },
            { label: 'Duly Accomplished Office Clearance Certificate Form', checked: formData.documents.clearanceCertificate }
        ];

        documents.forEach(doc => {
            drawCheckbox(margin + 2, yPos - 3, doc.checked);
            pdf.text(doc.label, margin + 8, yPos);
            yPos += 5;
        });

        if (formData.documents.othersSpecify) {
            pdf.text(`Others (please specify): ${formData.documents.othersSpecify}`, margin + 2, yPos);
            yPos += 6;
        } else {
            yPos += 6;
        }

        // Purpose Section
        checkPageBreak(30);
        pdf.text('Purpose:', margin, yPos);
        yPos += 5;
        
        const purposeLines = pdf.splitTextToSize(formData.purpose || '', pageWidth - 2 * margin);
        purposeLines.forEach(line => {
            pdf.text(line, margin + 2, yPos);
            yPos += 5;
        });
        yPos += 3;

        // Additional Information Section
        checkPageBreak(25);
        pdf.text('Additional Information (if requested):', margin, yPos);
        yPos += 6;

        const additionalInfo = [
            { label: 'Salary/Cost of Service', checked: formData.additionalInfo.salaryCost },
            { label: 'Service/Contract Gaps (if any)', checked: formData.additionalInfo.serviceGaps }
        ];

        additionalInfo.forEach(info => {
            drawCheckbox(margin + 2, yPos - 3, info.checked);
            pdf.text(info.label, margin + 8, yPos);
            yPos += 5;
        });

        if (formData.additionalInfo.othersSpecify) {
            pdf.text(`Others (please specify): ${formData.additionalInfo.othersSpecify}`, margin + 2, yPos);
            yPos += 6;
        } else {
            yPos += 6;
        }

        // Contact Information
        checkPageBreak(20);
        pdf.text(`Contact no: ${formData.contactNo || '____________'}`, margin, yPos);
        yPos += 10;

        // Separator line
        pdf.setLineWidth(0.5);
        pdf.line(margin, yPos, pageWidth - margin, yPos);
        yPos += 8;

        // Validation Section
        checkPageBreak(50);
        pdf.setFont('helvetica', 'bold');
        pdf.text('PLEASE FILL-OUT COMPLETELY FOR VALIDATION PURPOSES.', pageWidth / 2, yPos, { align: 'center' });
        yPos += 8;

        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(9);
        
        // Name fields with Office on the same line
        const nameLineY = yPos;
        pdf.text('NAME:', margin, nameLineY);
        pdf.text(`Office: ${formData.office || '________________________'}`, pageWidth - margin - 60, nameLineY);
        yPos += 5;
        
        const nameY = yPos;
        pdf.text(`${formData.firstName || '________________'}`, margin + 5, nameY);
        pdf.text('(FIRST NAME)', margin + 10, nameY + 4);
        
        pdf.text(`${formData.middleName || '________________'}`, margin + 60, nameY);
        pdf.text('(MIDDLENAME)', margin + 65, nameY + 4);
        
        pdf.text(`${formData.familyName || '________________'}`, margin + 115, nameY);
        pdf.text('(FATHER\'S NAME)', margin + 120, nameY + 4);
        
        yPos += 12;

        // Date and Place of Birth
        pdf.text('DATE OF BIRTH:', margin, yPos);
        pdf.text(`${formData.dateOfBirth || '____________'}`, margin + 35, yPos);
        
        pdf.text('PLACE OF BIRTH:', margin + 80, yPos);
        pdf.text(`${formData.placeOfBirth || '____________'}`, margin + 115, yPos);
        yPos += 8;

        // Email Address
        pdf.text('EMAIL ADDRESS:', margin, yPos);
        pdf.text(`${formData.emailAddress || '________________________'}`, margin + 35, yPos);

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

    const handleESignatureUpload = (e) => {};

    // Auto-hide success message after 3 seconds
    useEffect(() => {
        if (successMessage) {
            const timer = setTimeout(() => setSuccessMessage(''), 3000);
            return () => clearTimeout(timer);
        }
    }, [successMessage]);

    // Fetch offices from API
    useEffect(() => {
        const fetchOffices = async () => {
            try {
                const response = await fetch('/api/offices');
                const data = await response.json();
                setOffices(data);
            } catch (error) {
                console.error('Error fetching offices:', error);
            }
        };
        fetchOffices();
    }, []);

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
        
        // First submit the form using fetch to avoid Inertia issues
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
                setSuccessMessage('Request submitted successfully!');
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
                    role={role}
                    accountLabel={role === 'head' ? 'Head Account' : 'Employee Account'}
                    unreadNotifications={unreadNotifications}
                />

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

                <main className="w-full px-10 py-12">
                    <form onSubmit={handleSubmit}>
                        <div ref={formRef} className="bg-white rounded-3xl shadow-2xl p-8 space-y-8">
                            <button type="button" onClick={() => router.visit(role === 'head' ? '/head_dashboard' : '/employee_dashboard')} className="flex items-center gap-1 text-sm text-gray-500 hover:text-blue-600 mb-6 transition-colors">
                                <ArrowLeft className="w-4 h-4" />
                                <span>Back to Dashboard</span>
                            </button>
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
                                    <select
                                        value={formData.office}
                                        onChange={(e) => setFormData({ ...formData, office: e.target.value })}
                                        className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                        required
                                    >
                                        <option value="">-- Select an Office --</option>
                                        {offices.map((office) => (
                                            <option key={office.id} value={office.name}>
                                                {office.name}
                                            </option>
                                        ))}
                                    </select>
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

                            <div className="grid md:grid-cols-1 gap-6">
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
