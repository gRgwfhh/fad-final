// ...existing code...
export default EmployeeReviewLog;
import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import Header from '../Components/Header';
import Modal from '../Components/Modal';


function EmployeeReviewLog(props) {
    // Fallbacks for required props/variables
    const statistics = props.statistics || { pending: 0, approved: 0, rejected: 0, completed: 0 };
    const employee = props.employee || {};
    const requestsByStatus = props.requestsByStatus || { pending: [], approved: [], rejected: [], completed: [] };

    // Debug: Log the first request and employee object to verify structure
    if (process.env.NODE_ENV !== 'production') {
        const debugStatus = Object.keys(requestsByStatus)[0];
        const debugRequests = requestsByStatus[debugStatus] || [];
        if (debugRequests.length > 0) {
            // Log the first request object
            console.log('DEBUG: First request object:', debugRequests[0]);
        } else {
            console.log('DEBUG: No requests in first status');
        }
            Object.entries(requestsByStatus).forEach(([status, requests]) => {
                console.log(`DEBUG: Status group '${status}' has ${requests.length} requests.`);
                requests.forEach((req, idx) => {
                    let formData;
                    try {
                        formData = typeof req.form_data === 'string' ? JSON.parse(req.form_data) : req.form_data;
                    } catch (e) { formData = {}; }
                    console.log(`  [${idx}] id=${req.id}, title='${req.title}', type='${req.form_type}', email='${formData?.emailAddress || formData?.email || ''}'`);
                });
            });
            // Log the employee object
            console.log('DEBUG: Employee object:', employee);
    }
    // Inline StatusPill component (since it's missing)
    const StatusPill = ({ status, count, isActive, onClick, bgColor, textColor }) => (
        <button
            type="button"
            onClick={onClick}
            className={`px-4 py-2 rounded-full font-semibold shadow text-sm mr-2 mb-2 border-2 ${bgColor} ${textColor} ${isActive ? 'ring-2 ring-offset-2 ring-[#091538]' : ''}`}
            style={{ borderColor: bgColor.replace('bg-', '#') }}
        >
            {status} <span className="ml-2">({count})</span>
        </button>
    );
    const [activeStatus, setActiveStatus] = useState('pending');
    const [searchFilter, setSearchFilter] = useState('');
    const [dateFilter, setDateFilter] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState(null);

    // Helper functions for modal
    const openRequestModal = (request) => {
        setSelectedRequest(request);
        setIsModalOpen(true);
    };
    const closeRequestModal = () => {
        setIsModalOpen(false);
        setSelectedRequest(null);
    };
    const RequestItem = ({ request, statusColor, onView }) => {
        return (
            <div className="bg-white border-l-4 hover:shadow-md transition-shadow rounded-lg p-4 mb-4" style={{ borderLeftColor: statusColor }}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-2">
                        <h4 className="font-bold text-gray-900 text-lg mb-1">{request.title}</h4>
                        <p className="text-sm text-gray-600 mb-2">Type: <span className="font-semibold">{request.form_type}</span></p>
                        {request.description && (
                            <p className="text-sm text-gray-700 line-clamp-2">{request.description}</p>
                        )}
                    </div>
                    <div className="flex flex-col justify-between">
                        <div>
                            <p className="text-xs text-gray-500 mb-2">Submitted: {request.submitted_at}</p>
                            {request.completed_at && (
                                <p className="text-xs text-gray-500 mb-2">Completed: {request.completed_at}</p>
                            )}
                            {request.admin_notes && (
                                <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded">
                                    <p className="text-xs font-semibold text-yellow-900 mb-1">Admin Notes:</p>
                                    <p className="text-xs text-yellow-800 line-clamp-2">{request.admin_notes}</p>
                                </div>
                            )}
                        </div>
                        <div className="flex justify-end pt-2">
                            <button
                                type="button"
                                onClick={onView}
                                className="px-4 py-2 bg-[#091538] text-white font-semibold rounded-lg hover:opacity-90 transition-all text-sm"
                            >
                                View
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const renderBudgetDetails = (data) => {
        const particulars = Array.isArray(data.particulars) ? data.particulars : [];
        const amounts = Array.isArray(data.amounts) ? data.amounts : [];

        return (
            <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <p className="text-xs text-gray-500">PCV No.</p>
                        <p className="text-sm font-semibold text-gray-900">{data.pcvNo || 'N/A'}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">PCV Date</p>
                        <p className="text-sm font-semibold text-gray-900">{data.pcvDate || 'N/A'}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">Fund Cluster</p>
                        <p className="text-sm font-semibold text-gray-900">{data.fundCluster || 'N/A'}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">Responsibility Center Code</p>
                        <p className="text-sm font-semibold text-gray-900">{data.responsibilityCenterCode || 'N/A'}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">Payee Office</p>
                        <p className="text-sm font-semibold text-gray-900">{data.payeeOffice || 'N/A'}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">Address</p>
                        <p className="text-sm font-semibold text-gray-900">{data.address || 'N/A'}</p>
                    </div>
                </div>

                {(particulars.length || amounts.length) && (
                    <div>
                        <p className="text-xs text-gray-500 mb-2">Particulars</p>
                        <div className="overflow-x-auto">
                            <table className="w-full border border-gray-200 text-sm">
                                <thead>
                                    <tr className="bg-gray-50">
                                        <th className="border border-gray-200 p-2 text-left">Particular</th>
                                        <th className="border border-gray-200 p-2 text-left">Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {Math.max(particulars.length, amounts.length, 1)
                                        ? Array.from({ length: Math.max(particulars.length, amounts.length) || 1 }).map((_, idx) => (
                                            <tr key={idx}>
                                                <td className="border border-gray-200 p-2">{particulars[idx] || ''}</td>
                                                <td className="border border-gray-200 p-2">{amounts[idx] || ''}</td>
                                            </tr>
                                        ))
                                        : null}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <p className="text-xs text-gray-500">Requested By</p>
                        <p className="text-sm font-semibold text-gray-900">{data.requestedByName || 'N/A'}</p>
            <Modal show={isModalOpen} onClose={closeRequestModal} maxWidth="xl">
                <div className="bg-white p-8 rounded-xl border border-black shadow-xl max-w-3xl mx-auto relative">
                    {/* Close Button */}
                    <button
                        type="button"
                        onClick={closeRequestModal}
                        className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
                        aria-label="Close"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>

                    {selectedRequest && (
                        <div className="flex flex-col items-center">
                            <div className="bg-white px-8 py-6 w-full border border-black" style={{ boxShadow: '0 0 0 4px #f3f4f6', maxWidth: '900px' }}>
                                {/* Header with logos and title, and all modal content */}
                                ...existing code...
                            </div>
                        </div>
                    )}
                </div>
            </Modal>
                        <p className="text-xs text-gray-500">Department</p>
                        <p className="text-sm font-semibold text-gray-900">{data.department || 'N/A'}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">Section</p>
                        <p className="text-sm font-semibold text-gray-900">{data.section || 'N/A'}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">Request Date</p>
                        <p className="text-sm font-semibold text-gray-900">{data.request_date || 'N/A'}</p>
                    </div>
                </div>

                {data.purpose && (
                    <div>
                        <p className="text-xs text-gray-500">Purpose</p>
                        <p className="text-sm text-gray-800 bg-gray-50 border border-gray-200 rounded p-3">{data.purpose}</p>
                    </div>
                )}

                {Array.isArray(data.items) && data.items.length > 0 && (
                    <div>
                        <p className="text-xs text-gray-500 mb-2">Items</p>
                        <div className="overflow-x-auto">
                            <table className="w-full border border-gray-200 text-sm">
                                <thead>
                                    <tr className="bg-gray-50">
                                        <th className="border border-gray-200 p-2 text-left">Stock No.</th>
                                        <th className="border border-gray-200 p-2 text-left">Unit</th>
                                        <th className="border border-gray-200 p-2 text-left">Description</th>
                                        <th className="border border-gray-200 p-2 text-left">Qty</th>
                                        <th className="border border-gray-200 p-2 text-left">Unit Cost</th>
                                        <th className="border border-gray-200 p-2 text-left">Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.items.map((item, idx) => (
                                        <tr key={idx}>
                                            <td className="border border-gray-200 p-2">{item.stockNo || ''}</td>
                                            <td className="border border-gray-200 p-2">{item.unit || ''}</td>
                                            <td className="border border-gray-200 p-2">{item.description || ''}</td>
                                            <td className="border border-gray-200 p-2">{item.quantity || ''}</td>
                                            <td className="border border-gray-200 p-2">{item.unitCost || ''}</td>
                                            <td className="border border-gray-200 p-2">{item.totalCost || ''}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    const renderAccountingDetails = (data) => {
        if (data.documentType === 'cnpca') {
            return (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <p className="text-xs text-gray-500">Employee Name</p>
                        <p className="text-sm font-semibold text-gray-900">{data.cnpcaEmployeeName || 'N/A'}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">Employee Position</p>
                        <p className="text-sm font-semibold text-gray-900">{data.cnpcaEmployeePosition || 'N/A'}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">Issued Date</p>
                        <p className="text-sm font-semibold text-gray-900">{data.cnpcaIssuedDate || 'N/A'}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">Issued Place</p>
                        <p className="text-sm font-semibold text-gray-900">{data.cnpcaIssuedPlace || 'N/A'}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">Signatory Name</p>
                        <p className="text-sm font-semibold text-gray-900">{data.cnpcaSignatoryName || 'N/A'}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">Signatory Position</p>
                        <p className="text-sm font-semibold text-gray-900">{data.cnpcaSignatoryPosition || 'N/A'}</p>
                    </div>
                </div>
            );
        }

        return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <p className="text-xs text-gray-500">Date</p>
                    <p className="text-sm font-semibold text-gray-900">{data.coafDate || 'N/A'}</p>
                </div>
                <div>
                    <p className="text-xs text-gray-500">Issued Date</p>
                    <p className="text-sm font-semibold text-gray-900">{data.coafIssuedDate || 'N/A'}</p>
                </div>
                <div className="md:col-span-2">
                    <p className="text-xs text-gray-500">Procurement Description</p>
                    <p className="text-sm text-gray-800 bg-gray-50 border border-gray-200 rounded p-3">{data.coafProcurementDescription || 'N/A'}</p>
                </div>
                <div>
                    <p className="text-xs text-gray-500">Total Amount</p>
                    <p className="text-sm font-semibold text-gray-900">{data.coafTotalAmount || 'N/A'}</p>
                </div>
                <div>
                    <p className="text-xs text-gray-500">Signatory Name</p>
                    <p className="text-sm font-semibold text-gray-900">{data.coafSignatoryName || 'N/A'}</p>
                </div>
                <div className="md:col-span-2">
                    <p className="text-xs text-gray-500">Signatory Position</p>
                    <p className="text-sm font-semibold text-gray-900">{data.coafSignatoryPosition || 'N/A'}</p>
                </div>
            </div>
        );
    };

    const renderFormData = (request) => {
        const data = parseFormData(request?.form_data);
        if (isBudgetForm(request, data)) {
            return renderBudgetDetails(data);
        }
        if (isProcurementForm(request, data)) {
            return renderProcurementDetails(data);
        }
        if (isAccountingForm(data)) {
            return renderAccountingDetails(data);
        }
        return renderKeyValueGrid(data);
    };

    // Define status configurations
    const statuses = [
        {
            key: 'pending',
            label: 'Pending',
            bgColor: 'bg-[#091538]',
            textColor: 'text-white',
            borderColor: '#F59E0B',
            count: statistics.pending || 0,
        },
        {
            key: 'approved',
            label: 'Approved',
            bgColor: 'bg-green-500',
            textColor: 'text-white',
            borderColor: '#10B981',
            count: statistics.approved || 0,
        },
        {
            key: 'rejected',
            label: 'Rejected',
            bgColor: 'bg-red-500',
            textColor: 'text-white',
            borderColor: '#EF4444',
            count: statistics.rejected || 0,
        },
        {
            key: 'completed',
            label: 'Completed',
            bgColor: 'bg-indigo-500',
            textColor: 'text-white',
            borderColor: '#6366F1',
            count: statistics.completed || 0,
        },
    ];

    // Get current status data
    const currentStatusData = statuses.find(s => s.key === activeStatus);
    // Only show requests made by the logged-in employee (match by email in form_data)
    const allRequestsForStatus = requestsByStatus[activeStatus] || [];
    const currentRequests = allRequestsForStatus.filter(req => {
        // Try to match by email in form_data
        try {
            const formData = typeof req.form_data === 'string' ? JSON.parse(req.form_data) : req.form_data;
            // Try both emailAddress and email fields
            return (
                (formData && (formData.emailAddress === employee.email || formData.email === employee.email))
            );
        } catch (e) {
            return false;
        }
    });

    // Filter requests based on search and date
    const filteredRequests = currentRequests.filter(req => {
        const matchesSearch = req.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
            req.description.toLowerCase().includes(searchFilter.toLowerCase()) ||
            req.form_type.toLowerCase().includes(searchFilter.toLowerCase());
        const matchesDate = !dateFilter || req.submitted_at.includes(dateFilter);
        return matchesSearch && matchesDate;
    });

    // Clear filters
    const clearFilters = () => {
        setSearchFilter('');
        setDateFilter('');
    };

    return (
        <>
            <Head title="My Request Review Log" />
            
            <div className="min-h-screen" style={{ backgroundColor: '#091538' }}>
                {/* Header Component */}
                <Header
                    user={employee}
                    role="employee"
                    accountLabel="Employee Account"
                />

                {/* Main Content Area */}
                <div className="pt-12 px-6 pb-8 max-w-7xl mx-auto">
                    <Link
                        href="/employee_dashboard"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all bg-blue-800/50 text-blue-200 hover:bg-blue-800 hover:text-white shadow-sm mb-6"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back to Dashboard</span>
                    </Link>
                    {/* Title Section */}
                    <div className="mb-12">
                        <h1 className="text-white text-3xl font-bold mb-2">My Request Review Log</h1>
                        <p className="text-gray-300 text-base">Track and manage all your requests</p>
                    </div>

                    {/* Status Pills */}
                    <div className="flex flex-wrap gap-4 mb-12 justify-start">
                        {statuses.map((status) => (
                            <StatusPill
                                key={status.key}
                                status={status.label}
                                count={status.count}
                                isActive={activeStatus === status.key}
                                onClick={() => setActiveStatus(status.key)}
                                bgColor={status.bgColor}
                                textColor={status.textColor}
                            />
                        ))}
                    </div>

                    {/* White Content Box */}
                    <div className="bg-white rounded-3xl p-8 shadow-xl">
                        {/* Filter Section */}
                        <div className="mb-8 pb-6 border-b-2 border-gray-200">
                            <h3 className="text-gray-900 font-bold text-lg mb-4">Filter Requests</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {/* Search Filter */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        SEARCH
                                    </label>
                                    <input
                                        type="text"
                                        value={searchFilter}
                                        onChange={(e) => setSearchFilter(e.target.value)}
                                        placeholder="Enter title or description..."
                                        className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[#091538] text-gray-700"
                                    />
                                </div>

                                {/* Date Filter */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        DATE
                                    </label>
                                    <input
                                        type="date"
                                        value={dateFilter}
                                        onChange={(e) => setDateFilter(e.target.value)}
                                        className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[#091538] text-gray-700"
                                    />
                                </div>

                                {/* Clear Button */}
                                <div className="flex items-end">
                                    <button
                                        onClick={clearFilters}
                                        className="w-full px-6 py-2 bg-[#091538] text-white font-bold rounded-lg hover:opacity-90 transition-all"
                                    >
                                        Clear Filters
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Results Count */}
                        {/* Requests List */}
                        <div>
                            {filteredRequests.length > 0 ? (
                                <div className="space-y-4 max-h-96 overflow-y-auto">
                                    {filteredRequests.map((request) => (
                                        <RequestItem
                                            key={request.id}
                                            request={request}
                                            statusColor={currentStatusData?.borderColor}
                                            onView={() => openRequestModal(request)}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-12">
                                    <div className="text-4xl mb-4">📭</div>
                                    <p className="text-gray-500 text-lg font-semibold mb-2">
                                        {currentRequests.length === 0 
                                            ? `No ${currentStatusData?.label.toLowerCase()} requests`
                                            : 'No matching requests found'}
                                    </p>
                                    <p className="text-gray-400 text-base">
                                        {currentRequests.length === 0 
                                            ? 'Try a different status'
                                            : 'Try adjusting your filters'}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <Modal show={isModalOpen} onClose={closeRequestModal} maxWidth="xl">
                <div className="bg-white p-8 rounded-xl border border-black shadow-xl max-w-3xl mx-auto relative">
                    {/* Close Button */}
                    <button
                        type="button"
                        onClick={closeRequestModal}
                        className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
                        aria-label="Close"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>

                    {selectedRequest && (
                        <div className="flex flex-col items-center">
                            <div className="bg-white px-8 py-6 w-full border border-black" style={{ boxShadow: '0 0 0 4px #f3f4f6', maxWidth: '900px' }}>
                                {/* Header with logos and title */}
                                <div className="flex justify-between items-center mb-2">
                                    <img src="/images/tnf.png" alt="Logo 1" className="h-20 w-auto ml-4" style={{ objectFit: 'contain', maxWidth: '120px' }} />
                                    <div className="flex-1 flex flex-col items-center">
                                        <div className="font-bold text-lg tracking-wider">DMW-HRMO-PERSONNEL-A-RQST-25-01-000_</div>
                                        <div className="font-bold text-2xl mt-1 mb-1">DOCUMENT REQUEST FORM</div>
                                    </div>
                                    <img src="/images/bp.png" alt="Logo 2" className="h-20 w-auto mr-4" style={{ objectFit: 'contain', maxWidth: '120px' }} />
                                </div>
                                <div className="flex justify-end items-center mb-2">
                                    <span className="text-sm font-semibold mr-2">Date</span>
                                    <span className="text-sm underline min-w-[120px] text-center">{selectedRequest.submitted_at}</span>
                                </div>
                                <hr className="border-t border-black mb-2" />
                                {/* Office info */}
                                <div className="mb-2 text-base">
                                    <div className="font-bold">Human Resource Management Office</div>
                                    <div>Finance and Administrative Division</div>
                                    <div>Department of Migrant Workers</div>
                                    <div>Regional Office 10</div>
                                </div>
                                {/* Request types */}
                                <div className="mb-2">
                                    <div className="font-bold text-base mb-1">May I request for issuance of:</div>
                                    <div className="ml-6">
                                        {['Service Record','Certificate of Employment','Certificate of Leave without Pay','Certificate of Leave Credits','Duly Accomplished Office Clearance Certificate Form'].map((type) => (
                                            <label key={type} className="flex items-center mb-1">
                                                <input type="checkbox" className="accent-blue-600 w-4 h-4 mr-2" checked={Array.isArray(selectedRequest.form_types) ? selectedRequest.form_types.includes(type) : selectedRequest.form_type === type} readOnly /> {type}
                                            </label>
                                        ))}
                                        <label className="flex items-center mb-1">
                                            <input type="checkbox" className="accent-blue-600 w-4 h-4 mr-2" checked={Array.isArray(selectedRequest.form_types) ? selectedRequest.form_types.includes('Others') : selectedRequest.form_type === 'Others'} readOnly />
                                            Others (please specify): <span className="underline ml-2">{selectedRequest.title || ''}</span>
                                        </label>
                                    </div>
                                </div>
                                {/* Purpose */}
                                <div className="mb-2">
                                    <div className="font-bold text-base mb-1">Purpose:</div>
                                    <div className="ml-6 font-semibold">{selectedRequest.purpose || selectedRequest.description || ''}</div>
                                    <div className="ml-6 border-b border-black h-4 w-full"></div>
                                </div>
                                <hr className="border-t border-black mb-2" />
                                {/* Additional info */}
                                <div className="mb-2">
                                    <div className="font-bold text-base mb-1">Additional Information (if requested):</div>
                                    <div className="ml-6">
                                        {['Salary/Cost of Service','Service/Contract Gaps (if any)'].map((info) => (
                                            <label key={info} className="flex items-center mb-1">
                                                <input type="checkbox" className="accent-blue-600 w-4 h-4 mr-2" checked={Array.isArray(selectedRequest.additional_infos) ? selectedRequest.additional_infos.includes(info) : selectedRequest.additional_info === info} readOnly /> {info}
                                            </label>
                                        ))}
                                        <label className="flex items-center mb-1">
                                            <input type="checkbox" className="accent-blue-600 w-4 h-4 mr-2" checked={Array.isArray(selectedRequest.additional_infos) ? selectedRequest.additional_infos.includes('Others') : selectedRequest.additional_info === 'Others'} readOnly />
                                            Others (please specify): <span className="underline ml-2">{selectedRequest.additional_info_others || ''}</span>
                                        </label>
                                    </div>
                                </div>
                                <hr className="border-t border-black mb-2" />
                                {/* Division, contact, signature */}
                                <div className="flex justify-between items-center mb-2">
                                    <div className="font-bold text-base">Division</div>
                                    <div className="font-bold text-base">Signature over Printed Name</div>
                                </div>
                                <div className="flex justify-between items-center mb-2">
                                    <div className="underline text-base min-w-[220px]">{selectedRequest.division || 'Regional Office'}</div>
                                    <div className="underline text-base min-w-[220px]">{employee?.first_name} {employee?.last_name}</div>
                                </div>
                                <div className="flex justify-between items-center mb-2">
                                    <div className="font-bold text-base">Contact no.:</div>
                                    <div className="text-base">{employee?.contact_no || ''}</div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </Modal>
        </>
    );
}
