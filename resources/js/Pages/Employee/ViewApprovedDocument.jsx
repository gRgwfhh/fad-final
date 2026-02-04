import React from 'react';
import { Head, Link } from '@inertiajs/react';
import Header from '../../Components/Header';

export default function ViewApprovedDocument({ employee, unreadNotifications = 0, request }) {
    const underline = {
        borderBottom: '1px solid #000',
        display: 'inline-block',
        minWidth: '140px',
        paddingBottom: '2px',
    };

    // Parse form data if it's a string
    const formData = typeof request.form_data === 'string' 
        ? JSON.parse(request.form_data) 
        : request.form_data || {};

    // Determine if it's a procurement request
    const isProcurement = request.form_type === 'PR' || request.type === 'procurement';

    // Calculate total sum for procurement requests
    const totalSum = isProcurement && formData.items 
        ? formData.items.reduce((sum, item) => {
            const value = parseFloat(item.totalCost || 0);
            return sum + (Number.isNaN(value) ? 0 : value);
        }, 0)
        : 0;

    return (
        <div className="bg-white min-h-screen">
            <div className="bg-[#091538] min-h-screen" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                <Head title="View Approved Document" />

                <Header
                    user={employee}
                    role="employee"
                    accountLabel="Employee Account"
                    unreadNotifications={unreadNotifications}
                />

                <main className="max-w-6xl mx-auto mt-6 px-8 py-10">
                    <Link
                        href="/employee_dashboard"
                        className="fixed left-6 top-32 z-30 bg-white rounded-full p-4 hover:bg-gray-100 transition-all shadow-lg"
                        aria-label="Back to Employee Dashboard"
                    >
                        <span className="text-xl">←</span>
                    </Link>

                    <div className="bg-white rounded-3xl shadow-2xl p-8">
                        {/* Status Badge */}
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold text-[#091538] mb-2">
                                    {request.title || 'Document'}
                                </h2>
                                <div className="flex items-center gap-4">
                                    <span className={`px-4 py-2 rounded-full text-sm font-bold ${
                                        request.status === 'approved' 
                                            ? 'bg-green-100 text-green-800' 
                                            : request.status === 'rejected'
                                            ? 'bg-red-100 text-red-800'
                                            : 'bg-yellow-100 text-yellow-800'
                                    }`}>
                                        {request.status?.toUpperCase()}
                                    </span>
                                    {request.pr_number && (
                                        <span className="text-gray-600 font-semibold">
                                            PR Number: {request.pr_number}
                                        </span>
                                    )}
                                    {request.request_code && (
                                        <span className="text-gray-600 font-semibold">
                                            Request Code: {request.request_code}
                                        </span>
                                    )}
                                </div>
                            </div>
                            {request.approved_at && (
                                <div className="text-right text-sm text-gray-600">
                                    <p className="font-semibold">Approved On:</p>
                                    <p>{new Date(request.approved_at).toLocaleDateString()}</p>
                                </div>
                            )}
                        </div>

                        {/* Procurement Request Display */}
                        {isProcurement ? (
                            <div style={{ 
                                width: '210mm', 
                                height: '297mm', 
                                margin: '0 auto',
                                padding: '20px',
                                backgroundColor: '#fff',
                                fontFamily: 'Arial, sans-serif',
                                fontSize: '11px',
                                lineHeight: '1.4',
                                border: '2px solid #000'
                            }}>
                                {/* Header with Logos */}
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'flex-start',
                                    marginBottom: '12px',
                                    paddingBottom: '8px',
                                    borderBottom: '2px solid #000'
                                }}>
                                    <img src="/images/tnf.png" alt="DMW Logo" style={{ height: '45px', width: '45px', objectFit: 'contain' }} />
                                    <div style={{ textAlign: 'center', flex: 1 }}>
                                        <div style={{ fontSize: '10px', fontWeight: 'bold' }}>Republic of the Philippines</div>
                                        <div style={{ fontSize: '12px', fontWeight: 'bold' }}>Department of Migrant Workers</div>
                                        <div style={{ fontSize: '9px', marginTop: '3px' }}>YMCA Building, #91, J. Pacana St., Brgy. 21, Cagayan de Oro City 9000</div>
                                        <div style={{ fontSize: '8px', marginTop: '2px' }}>Website: www.dmw.gov.ph | Email: cdo@dmw.gov.ph | Hotlines: (088)886044, 09569418162</div>
                                    </div>
                                    <img src="/images/bp.png" alt="Bagong Pilipinas" style={{ height: '45px', width: '45px', objectFit: 'contain' }} />
                                </div>

                                {/* Title */}
                                <div style={{
                                    textAlign: 'center',
                                    paddingBottom: '6px',
                                    marginBottom: '10px',
                                    borderBottom: '2px solid #000',
                                    fontWeight: 'bold',
                                    textTransform: 'uppercase',
                                    fontSize: '12px'
                                }}>
                                    Purchase Request
                                </div>

                                {/* Department and PR Info */}
                                <div style={{ marginBottom: '8px', fontSize: '10px', lineHeight: '1.6' }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '6px' }}>
                                        <div>
                                            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
                                                <span style={{ fontWeight: 'bold', marginRight: '8px', minWidth: '70px' }}>Department:</span>
                                                <span style={{ borderBottom: '1px solid #000', flex: 1, paddingBottom: '1px' }}>{formData.department || request.department}</span>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                                <span style={{ fontWeight: 'bold', marginRight: '8px', minWidth: '70px' }}>Section:</span>
                                                <span style={{ borderBottom: '1px solid #000', flex: 1, paddingBottom: '1px' }}>{formData.section}</span>
                                            </div>
                                        </div>
                                        <div>
                                            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
                                                <span style={{ fontWeight: 'bold', marginRight: '8px', minWidth: '70px' }}>PR No.:</span>
                                                <span style={{ borderBottom: '1px solid #000', flex: 1, paddingBottom: '1px' }}>{request.pr_number || '(Pending)'}</span>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                                <span style={{ fontWeight: 'bold', marginRight: '8px', minWidth: '70px' }}>Date:</span>
                                                <span style={{ borderBottom: '1px solid #000', flex: 1, paddingBottom: '1px' }}>{formData.request_date || request.request_date}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Items Table */}
                                <div style={{ marginBottom: '8px' }}>
                                    <table style={{ 
                                        width: '100%', 
                                        borderCollapse: 'collapse',
                                        border: '1px solid #000',
                                        fontSize: '9px'
                                    }}>
                                        <thead>
                                            <tr style={{ backgroundColor: '#e5e5e5', fontWeight: 'bold', textAlign: 'center' }}>
                                                <th style={{ border: '1px solid #000', padding: '4px' }}>Stock No.</th>
                                                <th style={{ border: '1px solid #000', padding: '4px' }}>Unit</th>
                                                <th style={{ border: '1px solid #000', padding: '4px' }}>Item Description</th>
                                                <th style={{ border: '1px solid #000', padding: '4px' }}>Quantity</th>
                                                <th style={{ border: '1px solid #000', padding: '4px' }}>Unit Cost</th>
                                                <th style={{ border: '1px solid #000', padding: '4px' }}>Total Cost</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {formData.items?.filter(item => item.description || item.quantity || item.unitCost).map((item, index) => (
                                                <tr key={index}>
                                                    <td style={{ border: '1px solid #000', padding: '3px', textAlign: 'center' }}>{item.stockNo || '-'}</td>
                                                    <td style={{ border: '1px solid #000', padding: '3px', textAlign: 'center' }}>{item.unit || '-'}</td>
                                                    <td style={{ border: '1px solid #000', padding: '3px' }}>{item.description}</td>
                                                    <td style={{ border: '1px solid #000', padding: '3px', textAlign: 'center' }}>{item.quantity}</td>
                                                    <td style={{ border: '1px solid #000', padding: '3px', textAlign: 'right' }}>₱{parseFloat(item.unitCost || 0).toFixed(2)}</td>
                                                    <td style={{ border: '1px solid #000', padding: '3px', textAlign: 'right' }}>₱{item.totalCost}</td>
                                                </tr>
                                            ))}
                                            <tr style={{ backgroundColor: '#f0f0f0', fontWeight: 'bold' }}>
                                                <td style={{ border: '1px solid #000', padding: '3px', textAlign: 'center' }} colSpan={5}>TOTAL</td>
                                                <td style={{ border: '1px solid #000', padding: '3px', textAlign: 'right' }}>
                                                    ₱{totalSum.toFixed(2)}
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>

                                {/* Purpose */}
                                <div style={{ marginBottom: '8px', fontSize: '10px' }}>
                                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                                        <span style={{ fontWeight: 'bold' }}>Purpose:</span>
                                        <div style={{ flex: 1, border: '1px solid #000', padding: '4px', backgroundColor: '#f9f9f9', minHeight: '40px' }}>
                                            {formData.purpose || request.purpose}
                                        </div>
                                    </div>
                                </div>

                                {/* Signature Section */}
                                <div style={{ paddingTop: '6px', borderTop: '2px solid #000', display: 'grid', gridTemplateColumns: '1fr 1.2fr 1.2fr', gap: '8px', fontSize: '9px' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
                                        <div style={{ marginBottom: '60px', fontWeight: 'bold' }}>Signature:</div>
                                        <div style={{ marginBottom: '40px', fontWeight: 'bold' }}>Printed Name:</div>
                                        <div style={{ fontWeight: 'bold' }}>Designation:</div>
                                    </div>
                                    <div style={{ borderLeft: '2px solid #000', borderRight: '2px solid #000', paddingLeft: '8px', paddingRight: '8px' }}>
                                        <div style={{ textAlign: 'center', fontWeight: 'bold', marginBottom: '8px' }}>Requested by:</div>
                                        <div style={{ marginBottom: '50px' }}></div>
                                        <div style={{ borderBottom: '1px solid #000', marginBottom: '30px', minHeight: '20px' }}></div>
                                        <div style={{ textAlign: 'center', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '20px', fontSize: '8px' }}>
                                            {formData.requested_by?.printedName || employee.first_name + ' ' + employee.last_name}
                                        </div>
                                        <div style={{ textAlign: 'center', fontSize: '8px' }}>
                                            {formData.requested_by?.designation || 'Employee'}
                                        </div>
                                    </div>
                                    <div style={{ paddingLeft: '8px' }}>
                                        <div style={{ textAlign: 'center', fontWeight: 'bold', marginBottom: '8px' }}>Approved by:</div>
                                        <div style={{ marginBottom: '50px' }}></div>
                                        <div style={{ borderBottom: '1px solid #000', marginBottom: '30px', minHeight: '20px' }}></div>
                                        <div style={{ textAlign: 'center', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '20px', fontSize: '8px' }}>
                                            {formData.approved_by?.printedName || 'APPROVED'}
                                        </div>
                                        <div style={{ textAlign: 'center', fontSize: '8px' }}>
                                            {formData.approved_by?.designation || 'Department Head'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : request.form_type === 'HR Request' ? (
                            /* HR Request Display - A4 Official Form Format */
                            <div style={{ 
                                width: '210mm', 
                                height: '297mm', 
                                margin: '0 auto',
                                padding: '20px',
                                backgroundColor: '#fff',
                                fontFamily: 'Arial, sans-serif',
                                fontSize: '11px',
                                lineHeight: '1.4'
                            }}>
                                {/* Main Form Container */}
                                <div style={{
                                    border: '2px solid #000',
                                    padding: '15px',
                                    minHeight: '350px'
                                }}>
                                    {/* Header with Logos */}
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'flex-start',
                                        marginBottom: '15px',
                                        paddingBottom: '10px',
                                        borderBottom: '2px solid #000'
                                    }}>
                                        <img src="/images/tnf.png" alt="DMW Logo" style={{ height: '50px', width: '50px' }} />
                                        <div style={{ textAlign: 'center', flex: 1, marginTop: '-10px' }}>
                                            <div style={{ fontSize: '10px', fontWeight: 'bold', letterSpacing: '1px' }}>
                                                DMW-HRMO-PERSONNEL-A-RQST-25-01-000_
                                            </div>
                                            <div style={{ fontSize: '14px', fontWeight: 'bold', marginTop: '5px' }}>
                                                DOCUMENT REQUEST FORM
                                            </div>
                                            <div style={{ fontSize: '9px', marginTop: '8px', textAlign: 'right', marginRight: '10px' }}>
                                                <span style={{ marginRight: '50px' }}>Date</span>
                                                <span style={{ borderBottom: '1px solid #000', paddingBottom: '2px', display: 'inline-block', width: '100px' }}>
                                                    {formData.date || '___________'}
                                                </span>
                                            </div>
                                        </div>
                                        <img src="/images/bp.png" alt="Bagong Pilipinas" style={{ height: '50px', width: '50px' }} />
                                    </div>

                                    {/* Organization Info */}
                                    <div style={{ marginBottom: '12px', lineHeight: '1.3', fontSize: '10px' }}>
                                        <div style={{ fontWeight: 'bold' }}>Human Resource Management Office</div>
                                        <div>Finance and Administrative Division</div>
                                        <div>Department of Migrant Workers</div>
                                        <div>Regional Office 10</div>
                                    </div>

                                    {/* Requested Documents Section */}
                                    <div style={{ marginBottom: '12px' }}>
                                        <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>May I request for issuance of:</div>
                                        <div style={{ marginLeft: '15px', lineHeight: '1.6', fontSize: '10px' }}>
                                            <div>☐ Service Record</div>
                                            <div>☐ Certificate of Employment</div>
                                            <div>☐ Certificate of Leave without Pay</div>
                                            <div>☐ Certificate of Leave Credits</div>
                                            <div>☐ Duly Accomplished Office Clearance Certificate Form</div>
                                            <div>
                                                ☐ Others (please specify): 
                                                <span style={{ borderBottom: '1px solid #000', marginLeft: '5px', paddingBottom: '2px', display: 'inline-block', width: '200px' }}>
                                                    {formData.documents?.othersSpecify || '_______'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Purpose Section */}
                                    <div style={{ marginBottom: '12px' }}>
                                        <div style={{ fontWeight: 'bold' }}>
                                            Purpose: 
                                            <span style={{ borderBottom: '1px solid #000', marginLeft: '5px', paddingBottom: '2px', display: 'inline-block', width: '350px' }}>
                                                {formData.purpose || '_______'}
                                            </span>
                                        </div>
                                        <div style={{ borderBottom: '1px solid #000', height: '20px', marginTop: '5px' }}></div>
                                    </div>

                                    {/* Additional Information Section */}
                                    <div style={{ marginBottom: '12px' }}>
                                        <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>Additional Information (if requested):</div>
                                        <div style={{ marginLeft: '15px', lineHeight: '1.6', fontSize: '10px' }}>
                                            <div>☐ Salary/Cost of Service</div>
                                            <div>☐ Service/Contract Gaps (if any)</div>
                                            <div>
                                                ☐ Others (please specify): 
                                                <span style={{ borderBottom: '1px solid #000', marginLeft: '5px', paddingBottom: '2px', display: 'inline-block', width: '180px' }}>
                                                    {formData.additionalInfo?.othersSpecify || '_______'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Office and Signature Section */}
                                    <div style={{
                                        display: 'grid',
                                        gridTemplateColumns: '1fr 1fr',
                                        gap: '40px',
                                        borderTop: '1px solid #000',
                                        paddingTop: '10px',
                                        marginTop: '20px'
                                    }}>
                                        <div>
                                            <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>Office</div>
                                            <div style={{ borderBottom: '1px solid #000', height: '20px', marginBottom: '3px' }}></div>
                                            <div style={{ fontSize: '9px', textAlign: 'center' }}>
                                                {formData.office || '__________'}
                                            </div>
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>Signature over Printed Name</div>
                                            <div style={{ borderBottom: '1px solid #000', height: '20px', marginBottom: '3px' }}></div>
                                            <div style={{ fontSize: '9px', textAlign: 'center' }}>
                                                {formData.signatureName || `${employee.first_name} ${employee.last_name}`}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Contact No */}
                                    <div style={{ marginTop: '12px', fontSize: '10px' }}>
                                        <span style={{ fontWeight: 'bold' }}>Contact no.:</span>
                                        <span style={{ borderBottom: '1px solid #000', marginLeft: '5px', paddingBottom: '2px', display: 'inline-block', width: '350px' }}>
                                            {formData.contactNo || '___________'}
                                        </span>
                                    </div>
                                </div>

                                {/* Divider */}
                                <div style={{
                                    textAlign: 'center',
                                    margin: '15px 0',
                                    borderTop: '2px dashed #666',
                                    paddingTop: '10px',
                                    fontSize: '9px',
                                    letterSpacing: '3px'
                                }}>
                                    ═════════════════════════════════════════════════════════════════
                                </div>

                                {/* Validation Section */}
                                <div style={{ marginBottom: '15px' }}>
                                    <div style={{ 
                                        textAlign: 'center', 
                                        fontWeight: 'bold', 
                                        fontSize: '11px',
                                        marginBottom: '15px'
                                    }}>
                                        PLEASE FILL-OUT COMPLETELY FOR VALIDATION PURPOSES.
                                    </div>

                                    {/* Name Section */}
                                    <div style={{ marginBottom: '12px' }}>
                                        <div style={{ display: 'flex', gap: '10px', marginBottom: '3px' }}>
                                            <span style={{ fontWeight: 'bold', minWidth: '50px' }}>NAME:</span>
                                            <div style={{ flex: 1, display: 'flex', gap: '30px' }}>
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ borderBottom: '1px solid #000', paddingBottom: '2px', minHeight: '18px', fontSize: '9px' }}>
                                                        {formData.firstName || '___________'}
                                                    </div>
                                                    <div style={{ fontSize: '8px', textAlign: 'center', marginTop: '2px' }}>(FIRST NAME)</div>
                                                </div>
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ borderBottom: '1px solid #000', paddingBottom: '2px', minHeight: '18px', fontSize: '9px' }}>
                                                        {formData.middleName || '___________'}
                                                    </div>
                                                    <div style={{ fontSize: '8px', textAlign: 'center', marginTop: '2px' }}>(MIDDLENAME)</div>
                                                </div>
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ borderBottom: '1px solid #000', paddingBottom: '2px', minHeight: '18px', fontSize: '9px' }}>
                                                        {formData.familyName || '___________'}
                                                    </div>
                                                    <div style={{ fontSize: '8px', textAlign: 'center', marginTop: '2px' }}>(FAMILY NAME)</div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Date of Birth and Place of Birth */}
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', marginBottom: '12px' }}>
                                        <div>
                                            <span style={{ fontWeight: 'bold' }}>DATE OF BIRTH:</span>
                                            <div style={{ borderBottom: '1px solid #000', paddingBottom: '2px', minHeight: '18px', fontSize: '9px', marginTop: '3px' }}>
                                                {formData.dateOfBirth || '___________'}
                                            </div>
                                        </div>
                                        <div>
                                            <span style={{ fontWeight: 'bold' }}>PLACE OF BIRTH:</span>
                                            <div style={{ borderBottom: '1px solid #000', paddingBottom: '2px', minHeight: '18px', fontSize: '9px', marginTop: '3px' }}>
                                                {formData.placeOfBirth || '___________'}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Email Address */}
                                    <div>
                                        <span style={{ fontWeight: 'bold' }}>EMAIL ADDRESS:</span>
                                        <span style={{ borderBottom: '1px solid #000', marginLeft: '5px', paddingBottom: '2px', display: 'inline-block', width: '300px', fontSize: '9px' }}>
                                            {formData.emailAddress || '___________'}
                                        </span>
                                    </div>
                                </div>

                                {request.admin_notes && (
                                    <div style={{ marginTop: '15px', paddingTop: '10px', borderTop: '2px solid #000' }}>
                                        <div style={{ fontWeight: 'bold', color: '#dc2626', marginBottom: '8px' }}>Admin Notes:</div>
                                        <div style={{ 
                                            padding: '8px', 
                                            backgroundColor: '#fef3c7', 
                                            border: '1px solid #fcd34d',
                                            fontSize: '9px'
                                        }}>
                                            {request.admin_notes}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            /* General Request Display - A4 Paper Format */
                            <div style={{ 
                                width: '210mm', 
                                height: '297mm', 
                                margin: '0 auto',
                                padding: '20px',
                                backgroundColor: '#fff',
                                fontFamily: 'Arial, sans-serif',
                                fontSize: '11px',
                                lineHeight: '1.4',
                                border: '2px solid #000'
                            }}>
                                {/* Header */}
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'flex-start',
                                    marginBottom: '15px',
                                    paddingBottom: '10px',
                                    borderBottom: '2px solid #000'
                                }}>
                                    <img src="/images/tnf.png" alt="DMW Logo" style={{ height: '50px', width: '50px' }} />
                                    <div style={{ textAlign: 'center', flex: 1 }}>
                                        <div style={{ fontSize: '10px', fontWeight: 'bold', letterSpacing: '1px' }}>
                                            GENERAL REQUEST FORM
                                        </div>
                                        <div style={{ fontSize: '9px', marginTop: '5px' }}>
                                            {new Date(request.submitted_at).toLocaleDateString()}
                                        </div>
                                    </div>
                                    <img src="/images/bp.png" alt="Bagong Pilipinas" style={{ height: '50px', width: '50px' }} />
                                </div>

                                {/* Form Details */}
                                <div style={{ marginBottom: '15px', fontSize: '10px', lineHeight: '1.8' }}>
                                    <div style={{ marginBottom: '8px' }}>
                                        <span style={{ fontWeight: 'bold' }}>Form Type:</span>
                                        <span style={{ marginLeft: '20px', borderBottom: '1px solid #000', paddingBottom: '1px', display: 'inline-block', minWidth: '200px' }}>{request.form_type}</span>
                                    </div>
                                    <div style={{ marginBottom: '8px' }}>
                                        <span style={{ fontWeight: 'bold' }}>Department:</span>
                                        <span style={{ marginLeft: '10px', borderBottom: '1px solid #000', paddingBottom: '1px', display: 'inline-block', minWidth: '200px' }}>{request.department}</span>
                                    </div>
                                    <div style={{ marginBottom: '8px' }}>
                                        <span style={{ fontWeight: 'bold' }}>Request Code:</span>
                                        <span style={{ marginLeft: '5px', borderBottom: '1px solid #000', paddingBottom: '1px', display: 'inline-block', minWidth: '150px' }}>{request.request_code || '___________'}</span>
                                    </div>
                                    {request.completed_at && (
                                        <div style={{ marginBottom: '8px' }}>
                                            <span style={{ fontWeight: 'bold' }}>Completed Date:</span>
                                            <span style={{ marginLeft: '5px', borderBottom: '1px solid #000', paddingBottom: '1px', display: 'inline-block', minWidth: '150px' }}>{new Date(request.completed_at).toLocaleDateString()}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Description/Details Section */}
                                {request.description && (
                                    <div style={{ marginBottom: '12px' }}>
                                        <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>Description:</div>
                                        <div style={{ border: '1px solid #000', padding: '6px', minHeight: '50px', whiteSpace: 'pre-wrap', wordWrap: 'break-word', fontSize: '9px' }}>
                                            {request.description}
                                        </div>
                                    </div>
                                )}

                                {/* Additional Details Section */}
                                {formData && Object.keys(formData).length > 0 && (
                                    <div style={{ marginBottom: '12px' }}>
                                        <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>Additional Details:</div>
                                        <div style={{ border: '1px solid #000', padding: '6px', backgroundColor: '#f9f9f9', fontSize: '9px', minHeight: '40px' }}>
                                            {Object.entries(formData).map(([key, value], index) => (
                                                <div key={key} style={{ marginBottom: '4px' }}>
                                                    <span style={{ fontWeight: 'bold' }}>{key}:</span>
                                                    <span style={{ marginLeft: '8px' }}>
                                                        {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Admin Notes Section */}
                                {request.admin_notes && (
                                    <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '2px solid #000' }}>
                                        <div style={{ fontWeight: 'bold', color: '#dc2626', marginBottom: '6px' }}>Admin Notes:</div>
                                        <div style={{ 
                                            padding: '6px', 
                                            backgroundColor: '#fef3c7', 
                                            border: '1px solid #fcd34d',
                                            fontSize: '9px',
                                            minHeight: '40px',
                                            whiteSpace: 'pre-wrap',
                                            wordWrap: 'break-word'
                                        }}>
                                            {request.admin_notes}
                                        </div>
                                    </div>
                                )}

                                {/* Signature Section */}
                                <div style={{ marginTop: '20px', paddingTop: '12px', borderTop: '2px solid #000', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', fontSize: '9px' }}>
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ marginBottom: '40px' }}></div>
                                        <div style={{ borderBottom: '1px solid #000', marginBottom: '6px', minHeight: '30px' }}></div>
                                        <div style={{ fontWeight: 'bold' }}>Received By</div>
                                    </div>
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ marginBottom: '40px' }}></div>
                                        <div style={{ borderBottom: '1px solid #000', marginBottom: '6px', minHeight: '30px' }}></div>
                                        <div style={{ fontWeight: 'bold' }}>Approved By</div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Action Buttons */}
                        <div className="mt-6 flex justify-between items-center">
                            <Link
                                href="/employee_dashboard"
                                className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-8 rounded-lg transition-all"
                            >
                                ← Back to Dashboard
                            </Link>
                            <button
                                onClick={() => window.print()}
                                className="bg-[#091538] hover:bg-[#0a1a45] text-white font-bold py-3 px-8 rounded-lg transition-all flex items-center gap-2"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                </svg>
                                Print Document
                            </button>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
