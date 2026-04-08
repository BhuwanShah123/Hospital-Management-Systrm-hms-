import React, { useState, useEffect } from 'react';
import api from '../api';
import { toast } from 'react-toastify';

const Settings = () => {
    const [activeTab, setActiveTab] = useState('general');
    const [user, setUser] = useState({ name: '', email: '' });
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);

    // Reset Password States
    const [forgotEmail, setForgotEmail] = useState('');
    const [newPass, setNewPass] = useState('');
    const [confirmNewPass, setConfirmNewPass] = useState('');

    // General Settings State
    const [websiteTitle, setWebsiteTitle] = useState('Hospital Management System');
    const [userTypes, setUserTypes] = useState(['Admin']);
    const [allowSignup, setAllowSignup] = useState(true);
    const [adminApproval, setAdminApproval] = useState(true);
    const [apiEnabled, setApiEnabled] = useState(true);
    const [tokenExpiration, setTokenExpiration] = useState('30 Days');

    const token = localStorage.getItem('token');

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const { data } = await api.get('/auth/profile');
                setUser({ name: data.name, email: data.email });
            } catch (err) {
                toast.error('Failed to load profile');
            }
        };
        if (token) fetchProfile();
    }, [token]);

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        if (password && password !== confirmPassword) {
            return toast.error('Passwords do not match');
        }

        setLoading(true);
        try {
            const { data } = await api.put(
                '/auth/profile',
                { name: user.name, email: user.email, password }
            );
            localStorage.setItem('token', data.token);
            toast.success('Profile updated successfully!');
            setPassword('');
            setConfirmPassword('');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Update failed');
        } finally {
            setLoading(false);
        }
    };

    const handleForgotPassword = async (e) => {
        e.preventDefault();
        if (newPass !== confirmNewPass) return toast.error('Passwords do not match');

        try {
            await api.post('/auth/forgot-password', {
                email: forgotEmail,
                password: newPass
            });
            toast.success('Password has been reset successfully!');
            setForgotEmail('');
            setNewPass('');
            setConfirmNewPass('');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Reset failed');
        }
    };

    const handleAddUserType = () => {
        const newType = prompt('Enter new staff role name:');
        if (newType) setUserTypes([...userTypes, newType]);
    };

    const handleRemoveUserType = (index) => {
        setUserTypes(userTypes.filter((_, i) => i !== index));
    };

    const tabIcons = {
        general: (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
        ),
        profile: (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
        ),
        reset_password: (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"></path></svg>
        ),
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case 'general':
                return (
                    <div className="space-y-10 animate-fade-in">
                        {/* Section: Hospital Info */}
                        <div className="flex flex-col gap-2">
                            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                🏥 Hospital Information
                            </h3>
                            <p className="text-sm text-gray-500">Set the name of your hospital displayed across the system.</p>
                        </div>
                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-semibold text-gray-600 px-1">Hospital Name</label>
                            <input
                                type="text"
                                className="w-full bg-gray-50 border-gray-200 focus:ring-2 focus:ring-blue-500 p-4 rounded-xl border transition-all font-medium text-gray-800 placeholder:text-gray-300"
                                placeholder="e.g. City General Hospital"
                                value={websiteTitle}
                                onChange={(e) => setWebsiteTitle(e.target.value)}
                            />
                        </div>


                        {/* Section: Access & Security */}
                        <div className="flex flex-col gap-4 pt-4 border-t border-gray-100">
                            <div>
                                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                    🔒 Access & Security
                                </h3>
                                <p className="text-sm text-gray-500 mt-1">Control who can register and how sessions are managed.</p>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2">
                                <div className="flex items-center gap-3 cursor-pointer group p-4 bg-gray-50 rounded-xl border border-gray-100 hover:border-blue-200 transition-all" onClick={() => setAllowSignup(!allowSignup)}>
                                    <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all flex-shrink-0 ${allowSignup ? 'bg-blue-600 border-blue-600 shadow-lg shadow-blue-200' : 'border-gray-300 bg-white'}`}>
                                        {allowSignup && <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7"></path></svg>}
                                    </div>
                                    <div>
                                        <span className="text-sm font-semibold text-gray-700 group-hover:text-gray-900 transition-colors block">Allow Public Registration</span>
                                        <span className="text-xs text-gray-400">Let new users sign up on their own</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 cursor-pointer group p-4 bg-gray-50 rounded-xl border border-gray-100 hover:border-blue-200 transition-all" onClick={() => setAdminApproval(!adminApproval)}>
                                    <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all flex-shrink-0 ${adminApproval ? 'bg-blue-600 border-blue-600 shadow-lg shadow-blue-200' : 'border-gray-300 bg-white'}`}>
                                        {adminApproval && <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7"></path></svg>}
                                    </div>
                                    <div>
                                        <span className="text-sm font-semibold text-gray-700 group-hover:text-gray-900 transition-colors block">Require Admin Approval</span>
                                        <span className="text-xs text-gray-400">New accounts need admin to approve</span>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2">
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-gray-600 px-1">API Status</label>
                                    <select
                                        className="w-full bg-gray-50 border-gray-200 p-4 rounded-xl border font-medium text-gray-700 focus:ring-2 focus:ring-blue-500"
                                        value={apiEnabled ? 'Active' : 'Inactive'}
                                        onChange={(e) => setApiEnabled(e.target.value === 'Active')}
                                    >
                                        <option>Active</option>
                                        <option>Inactive</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-gray-600 px-1">Session Duration</label>
                                    <select
                                        className="w-full bg-gray-50 border-gray-200 p-4 rounded-xl border font-medium text-gray-700 focus:ring-2 focus:ring-blue-500"
                                        value={tokenExpiration}
                                        onChange={(e) => setTokenExpiration(e.target.value)}
                                    >
                                        <option>10 Minutes</option>
                                        <option>1 Hour</option>
                                        <option>24 Hours</option>
                                        <option>30 Days</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end pt-6 border-t border-gray-100">
                            <button onClick={() => toast.success('Settings saved successfully!')} className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-10 py-4 rounded-2xl shadow-lg shadow-blue-500/20 text-sm transition-all hover:scale-105 active:scale-95 flex items-center gap-2">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                                Save Changes
                            </button>
                        </div>
                    </div>
                );
            case 'profile':
                return (
                    <form onSubmit={handleUpdateProfile} className="space-y-8 animate-fade-in">
                        <div className="flex flex-col gap-2">
                            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                👤 Your Profile
                            </h3>
                            <p className="text-sm text-gray-500">Update your personal information and change your password.</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-gray-600 px-1">Full Name</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full bg-gray-50 border-gray-200 focus:ring-2 focus:ring-blue-500 p-4 rounded-xl border transition-all font-medium text-gray-800"
                                    placeholder="e.g. Dr. John Smith"
                                    value={user.name}
                                    onChange={(e) => setUser({ ...user, name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-gray-600 px-1">Email Address</label>
                                <input
                                    type="email"
                                    required
                                    className="w-full bg-gray-50 border-gray-200 focus:ring-2 focus:ring-blue-500 p-4 rounded-xl border transition-all font-medium text-gray-800"
                                    placeholder="e.g. john@hospital.com"
                                    value={user.email}
                                    onChange={(e) => setUser({ ...user, email: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-gray-600 px-1">New Password</label>
                                <input
                                    type="password"
                                    placeholder="Leave blank to keep current"
                                    className="w-full bg-gray-50 border-gray-200 focus:ring-2 focus:ring-blue-500 p-4 rounded-xl border transition-all font-medium placeholder:text-gray-300"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-gray-600 px-1">Confirm New Password</label>
                                <input
                                    type="password"
                                    placeholder="Re-enter your new password"
                                    className="w-full bg-gray-50 border-gray-200 focus:ring-2 focus:ring-blue-500 p-4 rounded-xl border transition-all font-medium placeholder:text-gray-300"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="flex justify-end pt-6 border-t border-gray-100">
                            <button
                                type="submit"
                                disabled={loading}
                                className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold px-10 py-4 rounded-2xl shadow-lg shadow-blue-500/20 text-sm flex items-center gap-2 transition-all hover:scale-105"
                            >
                                {loading ? <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div> : (
                                    <>
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                                        Update Profile
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                );
            case 'reset_password':
                return (
                    <form onSubmit={handleForgotPassword} className="space-y-8 animate-fade-in max-w-2xl mx-auto">
                        <div className="flex flex-col gap-2">
                            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                🔑 Reset Password
                            </h3>
                            <p className="text-sm text-gray-500">Forgot your password? Enter your email and set a new one below.</p>
                        </div>

                        <div className="p-5 bg-amber-50 rounded-2xl border border-amber-200 flex items-start gap-3">
                            <span className="text-amber-500 text-lg mt-0.5">⚠️</span>
                            <p className="text-sm text-amber-800 leading-relaxed">This will immediately update the password for the specified account. Make sure you have the correct email address before proceeding.</p>
                        </div>

                        <div className="flex flex-col gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-gray-600 px-1">Email Address</label>
                                <input
                                    type="email"
                                    placeholder="Enter the account email address"
                                    required
                                    className="w-full bg-gray-50 border-gray-200 focus:ring-2 focus:ring-blue-500 p-4 rounded-xl border transition-all font-medium text-gray-800"
                                    value={forgotEmail}
                                    onChange={(e) => setForgotEmail(e.target.value)}
                                />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-gray-600 px-1">New Password</label>
                                    <input
                                        type="password"
                                        placeholder="Enter new password"
                                        required
                                        className="w-full bg-gray-50 border-gray-200 focus:ring-2 focus:ring-blue-500 p-4 rounded-xl border transition-all font-medium text-gray-800"
                                        value={newPass}
                                        onChange={(e) => setNewPass(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-gray-600 px-1">Confirm New Password</label>
                                    <input
                                        type="password"
                                        placeholder="Re-enter new password"
                                        required
                                        className="w-full bg-gray-50 border-gray-200 focus:ring-2 focus:ring-blue-500 p-4 rounded-xl border transition-all font-medium text-gray-800"
                                        value={confirmNewPass}
                                        onChange={(e) => setConfirmNewPass(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-center pt-6">
                            <button
                                type="submit"
                                className="bg-red-600 hover:bg-red-700 text-white font-bold px-12 py-4 rounded-2xl shadow-lg shadow-red-500/20 text-sm transition-all hover:scale-105 active:scale-95 flex items-center gap-2"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"></path></svg>
                                Reset Password
                            </button>
                        </div>
                    </form>
                );
            default:
                return null;
        }
    };

    return (
        <div className="max-w-[1200px] mx-auto space-y-10">
            {/* Header Area */}
            <div className="flex flex-col gap-2">
                <h1 className="text-4xl font-black text-gray-900 tracking-tight flex items-center gap-3">
                    <span className="text-blue-600">⚙️</span> Settings
                </h1>
                <p className="text-sm text-gray-500 ml-1">Manage your account and system preferences</p>
            </div>

            <div className="bg-white rounded-[2rem] shadow-xl overflow-hidden border border-gray-100">
                <div className="flex border-b border-gray-100 px-6 bg-gray-50/50 overflow-x-auto">
                    {[
                        { id: 'general', label: 'General Settings' },
                        { id: 'profile', label: 'My Profile' },
                        { id: 'reset_password', label: 'Reset Password' },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-6 py-5 text-sm font-semibold relative transition-all whitespace-nowrap flex items-center gap-2 ${activeTab === tab.id ? 'text-blue-600' : 'text-gray-400 hover:text-gray-700'}`}
                        >
                            {tabIcons[tab.id]}
                            {tab.label}
                            {activeTab === tab.id && (
                                <div className="absolute bottom-0 left-0 w-full h-[3px] bg-blue-600 rounded-full"></div>
                            )}
                        </button>
                    ))}
                </div>

                <div className="p-10 min-h-[500px]">
                    {renderTabContent()}
                </div>
            </div>
        </div>
    );
};

export default Settings;
