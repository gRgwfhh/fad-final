import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import Header from '../../Components/Header';

export default function AccountingRequest({ employee, unreadNotifications = 0 }) {
    const [activeForm, setActiveForm] = useState('coaf'); // coaf or cnpca

    const [formData, setFormData] = useState({
        // Certificate of Availability of Funds (COAF)
        coafDate: new Date().toISOString().split('T')[0],
        coafProcurementDescription: '',
        coafTotalAmount: '',
        coafIssuedDate: new Date().toISOString().split('T')[0],
        coafSignatoryName: 'Janice B. Beating',
        coafSignatoryPosition: 'Accountant III',
        
        // Certification of No Pending Cash Advance (CNPCA)
        cnpcaEmployeeName: '',
        cnpcaEmployeePosition: '',
        cnpcaIssuedDate: new Date().toISOString().split('T')[0],
        cnpcaSignatoryName: 'Mary Claire P. Zalsos',
        cnpcaSignatoryPosition: 'Accountant-Designate',
        cnpcaIssuedPlace: 'Cagayan de Oro City',
    });

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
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
                coafSignatoryName: formData.coafSignatoryName,
                coafSignatoryPosition: formData.coafSignatoryPosition,
            }
            : {
                documentType: 'cnpca',
                cnpcaEmployeeName: formData.cnpcaEmployeeName,
                cnpcaEmployeePosition: formData.cnpcaEmployeePosition,
                cnpcaIssuedDate: formData.cnpcaIssuedDate,
                cnpcaSignatoryName: formData.cnpcaSignatoryName,
                cnpcaSignatoryPosition: formData.cnpcaSignatoryPosition,
                cnpcaIssuedPlace: formData.cnpcaIssuedPlace,
            };

        router.post('/accounting/submit', submitData, {
            onSuccess: () => {
                alert(`${activeForm === 'coaf' ? 'Certificate of Availability of Funds' : 'Certification of No Pending Cash Advance'} submitted successfully!`);
            },
            onError: (errors) => {
                console.log('Submit error:', errors);
            }
        });
    };

    return (
        <div className="bg-white min-h-screen">
            <div className="bg-[#091538] min-h-screen text-gray-900" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                <Head title="Accounting Request" />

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

                <main className="max-w-7xl mx-auto mt-8 px-10 py-12">
                    <div className="bg-white rounded-3xl shadow-2xl p-8">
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
                                            <label className="block text-sm font-bold text-slate-700 mb-1">Date</label>
                                            <input
                                                type="date"
                                                name="coafDate"
                                                value={formData.coafDate}
                                                onChange={handleInputChange}
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1">Issued Date</label>
                                            <input
                                                type="date"
                                                name="coafIssuedDate"
                                                value={formData.coafIssuedDate}
                                                onChange={handleInputChange}
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block text-sm font-bold text-slate-700 mb-1">Procurement Description</label>
                                            <textarea
                                                name="coafProcurementDescription"
                                                value={formData.coafProcurementDescription}
                                                onChange={handleInputChange}
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm min-h-[110px]"
                                                placeholder="Procurement of Supply and Delivery of..."
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1">Total Amount</label>
                                            <input
                                                type="text"
                                                name="coafTotalAmount"
                                                value={formData.coafTotalAmount}
                                                onChange={handleInputChange}
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                                placeholder="₱0.00"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1">Signatory Name</label>
                                            <input
                                                type="text"
                                                name="coafSignatoryName"
                                                value={formData.coafSignatoryName}
                                                onChange={handleInputChange}
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block text-sm font-bold text-slate-700 mb-1">Signatory Position</label>
                                            <input
                                                type="text"
                                                name="coafSignatoryPosition"
                                                value={formData.coafSignatoryPosition}
                                                onChange={handleInputChange}
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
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
                                            <label className="block text-sm font-bold text-slate-700 mb-1">Employee Name</label>
                                            <input
                                                type="text"
                                                name="cnpcaEmployeeName"
                                                value={formData.cnpcaEmployeeName}
                                                onChange={handleInputChange}
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1">Employee Position</label>
                                            <input
                                                type="text"
                                                name="cnpcaEmployeePosition"
                                                value={formData.cnpcaEmployeePosition}
                                                onChange={handleInputChange}
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1">Issued Date</label>
                                            <input
                                                type="date"
                                                name="cnpcaIssuedDate"
                                                value={formData.cnpcaIssuedDate}
                                                onChange={handleInputChange}
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1">Issued Place</label>
                                            <input
                                                type="text"
                                                name="cnpcaIssuedPlace"
                                                value={formData.cnpcaIssuedPlace}
                                                onChange={handleInputChange}
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1">Signatory Name</label>
                                            <input
                                                type="text"
                                                name="cnpcaSignatoryName"
                                                value={formData.cnpcaSignatoryName}
                                                onChange={handleInputChange}
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1">Signatory Position</label>
                                            <input
                                                type="text"
                                                name="cnpcaSignatoryPosition"
                                                value={formData.cnpcaSignatoryPosition}
                                                onChange={handleInputChange}
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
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
