import React, { useState, useEffect } from 'react';
import { Head, router } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import Header from '../../Components/Header';

export default function AccountingRequest({ employee, unreadNotifications = 0, role = 'employee' }) {
    const [activeForm, setActiveForm] = useState('coaf'); // coaf or cnpca
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    const [formData, setFormData] = useState({
        // Certificate of Availability of Funds (COAF)
        coafDate: new Date().toISOString().split('T')[0],
        coafProcurementDescription: '',
        coafTotalAmount: '',
        coafIssuedDate: new Date().toISOString().split('T')[0],
        // Certification of No Pending Cash Advance (CNPCA)
        cnpcaEmployeeName: '',
        cnpcaEmployeePosition: '',
        cnpcaIssuedDate: new Date().toISOString().split('T')[0],
        cnpcaIssuedPlace: 'Cagayan de Oro City',
    });

    useEffect(() => {
        if (employee) {
            const designation = employee.designation || employee.designation_name || employee.position || '';

            setFormData(prev => ({
                ...prev,
                cnpcaEmployeeName: [employee.first_name, employee.middle_name, employee.last_name, employee.suffix].filter(Boolean).join(' '), // auto-fill name
                cnpcaEmployeePosition: designation, // auto-fill designation
            }));
        }
    }, [employee]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleAmountChange = (e) => {
        const rawValue = e.target.value;
        const sanitizedValue = rawValue
            .replace(/[^\d.]/g, '')
            .replace(/(\..*)\./g, '$1');

        const [wholePart, decimalPart] = sanitizedValue.split('.');
        const finalValue = decimalPart !== undefined
            ? `${wholePart}.${decimalPart.slice(0, 2)}`
            : wholePart;

        setFormData(prev => ({
            ...prev,
            coafTotalAmount: finalValue,
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const submitData = activeForm === 'coaf' 
            ? {
                documentType: 'coaf',
                coafDate: formData.coafDate,
                coafProcurementDescription: formData.coafProcurementDescription,
                coafTotalAmount: formData.coafTotalAmount,
                coafIssuedDate: formData.coafIssuedDate,
            }
            : {
                documentType: 'cnpca',
                employeeName: formData.cnpcaEmployeeName,
                employeePosition: formData.cnpcaEmployeePosition,
                issuedDate: formData.cnpcaIssuedDate,
                issuedPlace: formData.cnpcaIssuedPlace,
            };

        const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';

        fetch('/accounting/submit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': token,
                'Accept': 'application/json',
            },
            body: JSON.stringify(submitData),
        })
            .then(async (res) => {
                const data = await res.json().catch(() => ({}));

                if (!res.ok || data.success === false) {
                    const errMsg = data.error || 'Failed to submit the form. Please check the fields and try again.';
                    throw new Error(errMsg);
                }

                const message = data.message || (activeForm === 'coaf'
                    ? 'Certificate of Availability of Funds submitted successfully!'
                    : 'Certification of No Pending Cash Advance submitted successfully!');

                setSuccessMessage(message);
                setErrorMessage('');
                setTimeout(() => {
                    router.visit(role === 'head' ? '/head_dashboard' : '/employee_dashboard');
                }, 2000);
            })
            .catch((error) => {
                setSuccessMessage('');
                setErrorMessage(error.message || 'Failed to submit the form. Please check the fields and try again.');
                setTimeout(() => setErrorMessage(''), 3000);
            });
    };

    return (
        <div className="bg-white min-h-screen">
            <div className="bg-[#091538] min-h-screen text-gray-900" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                <Head title="Accounting Request" />

                <Header
                    user={employee}
                    role={role}
                    accountLabel={role === 'head' ? 'Head Account' : 'Employee Account'}
                    unreadNotifications={unreadNotifications}
                />

                {successMessage && (
                    <div className="fixed top-5 left-1/2 transform -translate-x-1/2 bg-green-200 text-black px-8 py-3 rounded-full font-black uppercase text-sm italic shadow-lg z-[1000]">
                        {successMessage}
                    </div>
                )}

                {errorMessage && (
                    <div className="fixed top-5 left-1/2 transform -translate-x-1/2 bg-red-200 text-black px-8 py-3 rounded-full font-black uppercase text-sm italic shadow-lg z-[1000]">
                        {errorMessage}
                    </div>
                )}

                <main className="w-full px-10 py-12">
                    <div className="bg-white rounded-3xl shadow-2xl p-8">
                        <button onClick={() => router.visit(role === 'head' ? '/head_dashboard' : '/employee_dashboard')} className="flex items-center gap-1 text-sm text-gray-500 hover:text-blue-600 mb-6 transition-colors">
                            <ArrowLeft className="w-4 h-4" />
                            <span>Back to Dashboard</span>
                        </button>
                        {/* Form Selection Tabs */}
                        <div className="flex flex-wrap gap-4 mb-6 justify-center">
                            <button
                                onClick={() => setActiveForm('coaf')}
                                className={`px-6 py-3 rounded-full font-black uppercase tracking-widest transition-all ${
                                    activeForm === 'coaf'
                                        ? 'bg-[#091538] text-white'
                                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                }`}
                            >
                                Certificate of Availability of Funds
                            </button>
                            <button
                                onClick={() => setActiveForm('cnpca')}
                                className={`px-6 py-3 rounded-full font-black uppercase tracking-widest transition-all ${
                                    activeForm === 'cnpca'
                                        ? 'bg-[#091538] text-white'
                                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                }`}
                            >
                                Certification of No Pending Cash Advance
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* CERTIFICATE OF AVAILABILITY OF FUNDS Form */}
                            {activeForm === 'coaf' && (
                                <section className="bg-[#f8fafc] border border-slate-200 rounded-2xl p-6">
                                    <h2 className="text-2xl font-black text-[#091538] mb-6">Certificate of Availability of Funds</h2>

                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1">
                                                Date <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="date"
                                                name="coafDate"
                                                value={formData.coafDate}
                                                onChange={handleInputChange}
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1">
                                                Issued Date <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="date"
                                                name="coafIssuedDate"
                                                value={formData.coafIssuedDate}
                                                onChange={handleInputChange}
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                                required
                                            />
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block text-sm font-bold text-slate-700 mb-1">
                                                Procurement Description <span className="text-red-500">*</span>
                                            </label>
                                            <textarea
                                                name="coafProcurementDescription"
                                                value={formData.coafProcurementDescription}
                                                onChange={handleInputChange}
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm min-h-[110px]"
                                                placeholder="Procurement of Supply and Delivery of..."
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1">
                                                Total Amount <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                name="coafTotalAmount"
                                                value={formData.coafTotalAmount}
                                                onChange={handleAmountChange}
                                                inputMode="decimal"
                                                pattern="^\d+(\.\d{1,2})?$"
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                                placeholder="0.00"
                                                required
                                            />
                                        </div>
                                    </div>
                                </section>
                            )}

                            {/* CERTIFICATION OF NO PENDING CASH ADVANCE Form */}
                            {activeForm === 'cnpca' && (
                                <section className="bg-[#f8fafc] border border-slate-200 rounded-2xl p-6">
                                    <h2 className="text-2xl font-black text-[#091538] mb-6">Certification of No Pending Cash Advance</h2>

                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1">
                                                Employee Name <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                name="cnpcaEmployeeName"
                                                value={formData.cnpcaEmployeeName} // auto-filled
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-gray-100 cursor-not-allowed"
                                                readOnly
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1">
                                                Designation <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                name="cnpcaEmployeePosition"
                                                value={formData.cnpcaEmployeePosition} // auto-filled
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-gray-100 cursor-not-allowed"
                                                readOnly
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1">
                                                Issued Date <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="date"
                                                name="cnpcaIssuedDate"
                                                value={formData.cnpcaIssuedDate}
                                                onChange={handleInputChange}
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1">
                                                Issued Place <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                name="cnpcaIssuedPlace"
                                                value={formData.cnpcaIssuedPlace}
                                                onChange={handleInputChange}
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                                required
                                            />
                                        </div>
                                    </div>
                                </section>
                            )}

                            {/* Action Buttons */}
                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    className="bg-[#091538] text-white px-6 py-3 rounded-lg font-bold"
                                >
                                    Submit Document
                                </button>
                            </div>
                        </form>
                    </div>
                </main>
            </div>
        </div>
    );
}