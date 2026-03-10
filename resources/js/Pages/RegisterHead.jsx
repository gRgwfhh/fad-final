import React from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import Header from '../Components/Header';
import DesignationDropdown from '../Components/DesignationDropdown';

export default function RegisterHead() {
    const [showBack, setShowBack] = React.useState(true);
    const { admin } = usePage().props;
    const { data, setData, post, processing, errors } = useForm({
        first_name: '',
        last_name: '',
        department: '',
        designation_id: '',
        contact: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const departments = [
        'Human Resources',
        'Records',
        'Budget',
        'Accounting',
        'Procurement',
    ];

    const submit = (e) => {
        e.preventDefault();
        post('/register-head');
    };

    return (
        <div className="min-h-screen bg-[#091538]" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            <Head title="Head Registration - FAD Portal" />

            <Header
                user={admin}
                role="admin"
                accountLabel="Admin Account"
            />

            <main className="flex items-center justify-center py-10 px-6">
                <div className="bg-white w-full max-w-lg p-10 rounded-2xl shadow-2xl">
                    <a href="/admin/dashboard" className="flex items-center gap-1 text-sm text-gray-500 hover:text-blue-600 mb-6 transition-colors">
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back to Admin Dashboard</span>
                    </a>
                    <h1 className="text-4xl font-black text-[#091538] mb-2 uppercase tracking-tight">Head Account</h1>
                    <p className="text-gray-400 font-bold mb-8 text-sm uppercase">Administrative Access Only</p>

                    {Object.keys(errors).length > 0 && (
                        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded mb-4 w-full text-center text-sm">
                            {Object.values(errors)[0]}
                        </div>
                    )}

                    <form onSubmit={submit} className="w-full space-y-4">
                        <input 
                            type="text" 
                            name="first_name" 
                            placeholder="First Name" 
                            value={data.first_name}
                            required
                            className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none" 
                            onChange={e => setData('first_name', e.target.value)} 
                        />
                        {errors.first_name && <p className="text-red-500 text-sm mt-1">{errors.first_name}</p>}

                        <input 
                            type="text" 
                            name="last_name" 
                            placeholder="Last Name" 
                            value={data.last_name}
                            required
                            className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none" 
                            onChange={e => setData('last_name', e.target.value)} 
                        />
                        {errors.last_name && <p className="text-red-500 text-sm mt-1">{errors.last_name}</p>}

                        <select 
                            name="department" 
                            value={data.department}
                            required
                            className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none" 
                            onChange={e => setData('department', e.target.value)}
                        >
                            <option value="">Select Department</option>
                            {departments.map((dept) => (
                                <option key={dept} value={dept}>{dept}</option>
                            ))}
                        </select>
                        {errors.department && <p className="text-red-500 text-sm mt-1">{errors.department}</p>}

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Designation</label>
                            <DesignationDropdown 
                                value={data.designation_id}
                                onChange={(id) => setData('designation_id', id)}
                                placeholder="Select designation..."
                            />
                            {errors.designation_id && <p className="text-red-500 text-sm mt-1">{errors.designation_id}</p>}
                        </div>

                        <input
                            type="text"
                            name="contact"
                            placeholder="Contact Number"
                            value={data.contact}
                            required
                            className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none"
                            onChange={e => setData('contact', e.target.value)}
                        />
                        {errors.contact && <p className="text-red-500 text-sm mt-1">{errors.contact}</p>}

                        <input 
                            type="email" 
                            name="email" 
                            placeholder="Email" 
                            value={data.email}
                            required
                            className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none" 
                            onChange={e => setData('email', e.target.value)} 
                        />
                        {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}

                        <input 
                            type="password" 
                            name="password" 
                            placeholder="Password" 
                            value={data.password}
                            required
                            className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none" 
                            onChange={e => setData('password', e.target.value)} 
                        />
                        {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}

                        <input 
                            type="password" 
                            name="password_confirmation" 
                            placeholder="Confirm Password" 
                            value={data.password_confirmation}
                            required
                            className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none" 
                            onChange={e => setData('password_confirmation', e.target.value)} 
                        />
                        {errors.password_confirmation && <p className="text-red-500 text-sm mt-1">{errors.password_confirmation}</p>}

                        <div className="flex flex-col items-center pt-4">
                            <button 
                                type="submit" 
                                disabled={processing}
                                className="bg-[#091538] text-white font-black px-12 py-3 rounded-xl text-xl hover:opacity-90 transform hover:scale-105 transition-all shadow-lg uppercase"
                            >
                                Register Head
                            </button>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
}