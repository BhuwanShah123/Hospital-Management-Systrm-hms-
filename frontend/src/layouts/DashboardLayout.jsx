import React, { useEffect, useState } from 'react';
import { Outlet, Navigate, Link, useNavigate } from 'react-router-dom';
import hospitalIcon from '../assets/hospital_icon.png';

const DashboardLayout = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const storedRole = localStorage.getItem('role');
  const role = storedRole === 'undefined' || !storedRole ? 'Admin' : storedRole;
  const userName = localStorage.getItem('userName') || (role === 'Admin' ? 'Admin User' : 'Staff Member');

  const [showHeader, setShowHeader] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = (e) => {
      const currentScrollY = e.target.scrollTop;
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setShowHeader(false);
      } else {
        setShowHeader(true);
      }
      setLastScrollY(currentScrollY);
    };

    const container = document.getElementById('main-scroll-container');
    if (container) {
      container.addEventListener('scroll', handleScroll);
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, [lastScrollY]);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [window.location.pathname]);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };


  return (
    <div className="flex h-screen bg-gray-50 transition-colors duration-300 overflow-hidden">
      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 transition-opacity duration-300 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed md:relative z-40 h-full bg-[#1e293b] text-white flex flex-col shadow-2xl transition-all duration-300 border-r border-white/5
        ${isMobileMenuOpen ? 'translate-x-0 w-72' : '-translate-x-full md:translate-x-0'}
        ${isSidebarCollapsed ? 'md:w-24' : 'md:w-72'}
      `}>
        {/* Toggle Button (Desktop Only) */}
        <button
          onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          className="hidden md:flex absolute -right-4 top-24 bg-blue-600 text-white w-8 h-8 rounded-full items-center justify-center shadow-xl z-50 hover:bg-blue-700 transition-all hover:scale-110 border-4 border-gray-50"
        >
          <span className={`transition-transform duration-500 ${isSidebarCollapsed ? 'rotate-180' : ''}`}>◀</span>
        </button>

        <div className={`p-8 flex flex-col items-center border-b border-gray-700 bg-[#0f172a] transition-all duration-300 overflow-hidden relative ${isSidebarCollapsed ? 'md:p-4' : 'p-8'}`}>
          {/* Mobile Close Button */}
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="md:hidden absolute right-4 top-4 text-gray-400 hover:text-white transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>

          <div className={`bg-blue-600 rounded-2xl flex items-center justify-center shadow-xl transition-all duration-300 ${isSidebarCollapsed ? 'md:w-12 md:h-12 md:text-xl mb-0 rotate-0' : 'w-16 h-16 text-3xl mb-4 rotate-3'}`}>🏥</div>
          <div className={`flex flex-col items-center transition-all duration-300 ${isSidebarCollapsed ? 'md:opacity-0 md:h-0' : 'opacity-100 h-auto'} ${isMobileMenuOpen ? 'opacity-100 h-auto' : ''}`}>
            <h1 className="text-lg font-black tracking-widest uppercase italic text-blue-400 whitespace-nowrap">Hospital </h1>
            <p className="text-[10px] font-bold text-gray-500 mt-1 uppercase tracking-[0.3em] whitespace-nowrap">Management System</p>
          </div>
        </div>


        <nav className="mt-6 px-4 flex-grow overflow-y-auto space-y-2 sidebar-scroll py-4">
          {[
            { to: '/dashboard', label: 'Dashboard', icon: '📊' },
            { to: '/doctors', label: ' Manage Doctor ', icon: '👨‍⚕️' },
            { to: '/medical-staff', label: 'Medical Staff', icon: '👩‍⚕️' },
            { to: '/departments', label: 'Departments', icon: '🏢' },
            { to: '/patients', label: 'Patient Entry', icon: '👤' },
            { to: '/services', label: 'Hospital Services', icon: <img src={hospitalIcon} className="w-6 h-6 object-contain" alt="H" /> },
            { to: '/appointments', label: 'Appointments', icon: '📅' },
            { to: '/blood-bank', label: 'Blood Bank', icon: '🩸' },
            { to: '/bed-allotments', label: 'Bed Allotments', icon: '🛏️' },
            { to: '/billing', label: 'Billing', icon: '💰' },
            { to: '/settings', label: 'Settings', icon: '⚙️' },
          ].map((item, idx) => (
            ((item.label !== 'Departments' || role === 'Admin') && (
              <Link
                key={idx}
                to={item.to}
                className={`flex items-center gap-4 py-3 rounded-xl hover:bg-white/5 hover:translate-x-1 transition-all duration-200 group border border-transparent hover:border-white/10 ${isSidebarCollapsed ? 'px-0 justify-center' : 'px-4'}`}
                title={isSidebarCollapsed ? item.label : ''}
              >
                <span className={`transition-transform duration-200 group-active:scale-95 group-hover:scale-110 ${isSidebarCollapsed ? 'md:text-2xl text-lg' : 'text-lg'}`}>{item.icon}</span>
                <span className={`sidebar-label text-xs font-black uppercase tracking-widest transition-all duration-300 ${isSidebarCollapsed ? 'md:opacity-0 md:w-0' : 'opacity-100 w-auto'} ${isMobileMenuOpen ? 'opacity-100 w-auto' : ''} text-gray-400 group-hover:text-white`}>
                  {item.label}
                </span>
              </Link>
            ))
          ))}
        </nav>

        {/* Logout at bottom */}
        <div className={`p-6 border-t border-gray-700 bg-[#0f172a]/50 transition-all duration-300 ${isSidebarCollapsed ? 'md:p-4' : 'p-6'}`}>
          <button
            onClick={handleLogout}
            className={`flex items-center justify-center gap-3 py-4 rounded-2xl bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white transition-all duration-300 font-black uppercase tracking-widest border border-red-950 hover:border-red-400 shadow-lg shadow-red-900/20 ${isSidebarCollapsed ? 'md:w-12 md:h-12 md:text-sm px-0 mx-auto' : 'w-full text-[10px]'}`}
            title={isSidebarCollapsed ? 'Log Out' : ''}
          >
            <span>🚪</span>
            <span className={` transition-all duration-300 ${isSidebarCollapsed ? 'md:opacity-0 md:w-0' : 'opacity-100 w-auto'} ${isMobileMenuOpen ? 'opacity-100 w-auto' : ''}`}>
              Log Out
            </span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div id="main-scroll-container" className="flex-1 overflow-y-auto bg-gray-50/50 scroll-smooth">


        <header className={`relative z-50 bg-white/60 backdrop-blur-xl border-b border-white/50 px-6 md:px-10 py-4 md:py-5 flex justify-between items-center sticky top-0 shadow-sm transition-all duration-300 ${showHeader ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'}`}>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
            </button>
            <div className="flex flex-col">
              <h2 className="text-[10px] md:text-sm font-black text-black italic uppercase tracking-widest border-l-4 border-blue-600 pl-3 md:pl-4">
                {role === 'Admin' ? 'Hospital' : 'Operational'} Control Center
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-4 md:gap-6">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-[9px] font-black uppercase tracking-widest text-gray-400">Authenticated As</span>
              <span className="text-[11px] font-black text-black italic">{userName.toUpperCase()}</span>
            </div>
            <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-tr from-blue-600 to-blue-400 rounded-full border-2 border-white shadow-lg flex items-center justify-center font-black text-white text-[10px] md:text-xs">
              {userName.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <main className="relative z-10 p-4 md:p-10 max-w-[1600px] mx-auto transition-all duration-300">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;