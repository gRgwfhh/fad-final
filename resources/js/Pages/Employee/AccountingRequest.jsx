import React, { useState, useEffect } from 'react';
import { Head, router } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import Header from '../../Components/Header';

export default function AccountingRequest({ employee, unreadNotifications = 0, role = 'employee' }) {
    const [activeForm, setActiveForm] = useState('coaf'); // coaf or cnpca

    const [formData, setFormData] = useState({
        // Certificate of Availability of Funds (COAF)
        coafDate: new Date().toISOString().split('T')[0],
        coafProcurementDescription: '',
        coafTotalAmount: '',
        coafIssuedDate: new Date().toISOString().split('T')[0],
        coafSignatoryName: '',
        coafSignatoryPosition: '',
        // Certification of No Pending Cash Advance (CNPCA)
        cnpcaEmployeeName: '',
        cnpcaEmployeePosition: '',
        cnpcaIssuedDate: new Date().toISOString().split('T')[0],
        cnpcaIssuedPlace: 'Cagayan de Oro City',
        cnpcaSignatoryName: '',
        cnpcaSignatoryPosition: '',
    });

    useEffect(() => {
        if (employee) {
            setFormData(prev => ({
                ...prev,
                cnpcaEmployeeName: `${employee.first_name} ${employee.last_name}`, // auto-fill name
                cnpcaEmployeePosition: employee.designation || '', // auto-fill position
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

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log('Submitting form data:', formData);

        const submitData = activeForm === 'coaf' 
            ? {
                documentType: 'coaf',
                coafDate: formData.coafDate,
                coafProcurementDescription: formData.coafProcurementDescription,
                coafTotalAmount: formData.coafTotalAmount,
                coafIssuedDate: formData.coafIssuedDate,
                coafSignatoryName: formData.coafSignatoryName,
                coafSignatoryPosition: formData.coafSignatoryPosition,
            }
            : {
                documentType: 'cnpca',
                employeeName: formData.cnpcaEmployeeName,
                employeePosition: formData.cnpcaEmployeePosition,
                issuedDate: formData.cnpcaIssuedDate,
                signatoryName: formData.cnpcaSignatoryName,
                signatoryPosition: formData.cnpcaSignatoryPosition,
                issuedPlace: formData.cnpcaIssuedPlace,
            };

        console.log('Prepared submission data:', submitData);

        router.post('/accounting/submit', submitData, {
            onSuccess: () => {
                alert(`${activeForm === 'coaf' ? 'Certificate of Availability of Funds' : 'Certification of No Pending Cash Advance'} submitted successfully!`);
                window.location.href = '/employee_dashboard';
            },
            onError: (errors) => {
                console.error('Submission errors:', errors);
                alert('Failed to submit the form. Please check the fields and try again.');
            }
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
                                                onChange={handleInputChange}
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                                placeholder="₱0.00"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1">
                                                Signatory Name <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                name="coafSignatoryName"
                                                value={formData.coafSignatoryName}
                                                onChange={handleInputChange}
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1">
                                                Signatory Position <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                name="coafSignatoryPosition"
                                                value={formData.coafSignatoryPosition}
                                                onChange={handleInputChange}
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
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
                                                Employee Position <span className="text-red-500">*</span>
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