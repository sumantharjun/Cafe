import cookie from 'js-cookie';
import Link from 'next/link';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from "react";

export default function ModernSidebar() {
    const router = useRouter();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [activeTab, setActiveTab] = useState('');
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [showComingSoon, setShowComingSoon] = useState(false);
    const [navLoading, setNavLoading] = useState(false);

    useEffect(() => {
        if (localStorage.getItem('sidebarOpen')) {
            setIsSidebarOpen(JSON.parse(localStorage.getItem('sidebarOpen')));
        } else if (window.matchMedia('(max-width: 1024px)').matches) {
            setIsSidebarOpen(false);
        }
    }, []);

    const toggleSidebar = () => {
        const newState = !isSidebarOpen;
        setIsSidebarOpen(newState);
        localStorage.setItem('sidebarOpen', JSON.stringify(newState));
    };

    const navigateWithDelay = (href, delay = 1000) => {
        setNavLoading(true);
        setTimeout(() => {
            router.push(href).finally(() => setNavLoading(false));
        }, delay);
    };

    const menuItems = [
        { icon: 'fa-chart-line', label: 'Dashboard', href: '/', key: 'home' },
        { icon: 'fa-gear', label: 'Home Settings', href: '/admin-home', key: 'home-setting' },
        { icon: 'fa-users', label: 'Customers', href: '/customers', key: 'customers' },
        { icon: 'fa-shopping-bag', label: 'Orders', href: '/orders', key: 'orders' },
        { icon: 'fa-box', label: 'Products', href: '/product', key: 'products' },
        { icon: 'fa-layer-group', label: 'Categories', href: '/categories', key: 'categories' },
        { icon: 'fa-warehouse', label: 'Inventory', href: '/inventory', key: 'inventory', comingSoon: true },
        { icon: 'fa-store', label: 'Vendors', href: '/vendors', key: 'vendors' },
        { icon: 'fa-ticket', label: 'Coupons', href: '/coupons', key: 'coupons' },
        { icon: 'fa-truck', label: 'Delivery Agents', href: '/drivers', key: 'drivers' },
        { icon: 'fa-map-pin', label: 'Pincodes', href: '/serviceable-pincodes', key: 'pincodes' },
        { icon: 'fa-user-shield', label: 'Admins', href: '/admins', key: 'admins' },
        { icon: 'fa-user-tag', label: 'Admin Roles', href: '/admin-roles', key: 'admin-roles', comingSoon: true },
        { icon: 'fa-sliders', label: 'Delivery Settings', href: '/delivery-settings', key: 'delivery-settings' },
        { icon: 'fa-question-circle', label: 'Queries', href: '/queries', key: 'queries' },
    ];

    const handleMenuClick = (e, item) => {
        if (item.comingSoon) {
            e.preventDefault();
            setShowComingSoon(true);
            setTimeout(() => setShowComingSoon(false), 3000);
        }
    };

    return (
        <>
            {/* Modern Topbar */}
            <div className={`modern-topbar ${isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
                <div className="topbar-left">
                    <button className="sidebar-toggle-btn" onClick={toggleSidebar} aria-label="Toggle sidebar">
                        <i className={`fas ${isSidebarOpen ? 'fa-times' : 'fa-bars'}`}></i>
                    </button>
                    <div className="brand-logo">
                        <a href="/"><img src="/images/Cheroney-removebg-preview.png" alt="Cheroney" style={{width:"150px", height:"48px"}}/></a>
                    </div>
                </div>

                <div className="topbar-right">
                    <div className="user-menu-wrapper">
                        <button className="user-menu-btn" onClick={() => setUserMenuOpen(!userMenuOpen)}>
                            <div className="user-avatar">
                                <i className="fas fa-user"></i>
                            </div>
                            <div className="user-info">
                                <span className="user-name" suppressHydrationWarning>{typeof window !== 'undefined' ? (cookie.get("userName") || "Admin") : "Admin"}</span>
                                <span className="user-role" suppressHydrationWarning>{typeof window !== 'undefined' ? (cookie.get("userRole") || "Administrator") : "Administrator"}</span>
                            </div>
                            <i className="fas fa-chevron-down"></i>
                        </button>

                        {userMenuOpen && (
                            <div className="user-dropdown">
                                <Link href="/profile" className="dropdown-item" onClick={(e)=>{ e.preventDefault(); navigateWithDelay('/profile'); }}>
                                    <i className="fas fa-user-circle"></i>
                                    <span>Profile</span>
                                </Link>
                                <Link href="/admin-login" className="dropdown-item" onClick={(e) => { e.preventDefault();
                                    cookie.remove('permissions');
                                    cookie.remove('adminToken');
                                    cookie.remove('adminID');
                                    cookie.remove('userName');
                                    cookie.remove('userRole');
                                    navigateWithDelay('/admin-login');
                                }}>
                                    <i className="fas fa-sign-out-alt"></i>
                                    <span>Logout</span>
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modern Sidebar */}
            <aside className={`modern-sidebar ${isSidebarOpen ? 'open' : 'closed'}`}>
                <nav className="sidebar-nav">
                    <ul className="nav-list">
                        {menuItems.map((item) => {
                            const isActive = item.href === '/'
                                ? router.pathname === '/'
                                : router.pathname.startsWith(item.href);

                            // Debug logging
                            if (isActive) {
                                console.log('Active item:', item.label, 'Path:', router.pathname, 'Href:', item.href);
                            }

                            // Match the fill-button gradient and shadow so active tabs look the same as buttons
                            const activeLinkStyle = isActive ? {
                                background: 'linear-gradient(90deg, #5A3818 0%, #8B6A47 100%)',
                                color: 'white',
                                boxShadow: '0 6px 14px rgba(90,55,24,0.12)',
                                transform: 'translateX(3px)',
                                borderRadius: '12px',
                                display: 'flex',
                                width: '100%',
                                padding: '12px 14px',
                                alignItems: 'center',
                                gap: '12px'
                            } : {
                                display: 'flex',
                                width: '100%',
                                padding: '12px 14px',
                                alignItems: 'center',
                                gap: '12px'
                            };

                            return (
                                <li key={item.key} className={isActive ? 'active' : ''} style={{position: 'relative'}}>
                                    <Link
                                        href={item.comingSoon ? '#' : item.href}
                                        onClick={(e) => {
                                            handleMenuClick(e, item);
                                            if (item.comingSoon) return;
                                            e.preventDefault();
                                            setActiveTab(item.key);
                                            navigateWithDelay(item.href);
                                        }}
                                        style={activeLinkStyle}
                                    >
                                        <i className={`fas ${item.icon}`}></i>
                                        <span className="nav-text">{item.label}</span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                <div className="sidebar-footer">
                    <div className="help-box">
                        <button className="help-cta" title="Help Center">
                            <span className="help-label">Need Help</span>
                            <i className="fas fa-headset" aria-hidden="true"></i>
                        </button>
                    </div>
                </div>
            </aside>

            {/* Overlay for mobile */}
            {isSidebarOpen && (
                <div className="sidebar-overlay" onClick={toggleSidebar}></div>
            )}

            {/* Coming Soon Toast */}
            {showComingSoon && (
                <div className="coming-soon-toast">
                    <i className="fas fa-info-circle"></i>
                    <span>Coming soon...</span>
                </div>
            )}

            {navLoading && (
                <div className="nav-loading-overlay" role="status" aria-live="polite" aria-busy="true">
                    <div className="nav-spinner-container">
                        <div className="nav-spinner" />
                        <img src="/images/Grow Your Business Smarter (5).png" alt="Loading" className="nav-spinner-logo" />
                    </div>
                    <span className="nav-loading-text">Loading...</span>
                </div>
            )}

            <style jsx>{`
                /* Modern Topbar */
                .modern-topbar {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    height: 65px;
                    background: linear-gradient(180deg, rgba(247,243,233,1) 0%, rgba(252,250,247,1) 100%);
                    border-bottom: 1px solid rgba(122,78,39,0.12);
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 0 1rem;
                    z-index: 1000;
                    box-shadow: 0 4px 10px rgba(122, 78, 39, 0.06);
                    backdrop-filter: blur(4px);
                }

                /* Topbar adjustments when sidebar is collapsed */
                .modern-topbar.sidebar-closed {
                    padding-left: 0.75rem;
                }

                .modern-topbar .sidebar-toggle-btn {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .modern-topbar.sidebar-closed .sidebar-toggle-btn {
                    margin-left: 6px;
                }

                .topbar-left {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                }

                .sidebar-toggle-btn {
                    width: 40px;
                    height: 40px;
                    border: none;
                    background: transparent;
                    border-radius: 8px;
                    color: #000000;
                    font-size: 18px;
                    cursor: pointer;
                    transition: all 0.18s ease;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                }

                .sidebar-toggle-btn:hover {
                    background: rgba(122, 78, 39, 0.1);
                    color: #7A4E27;
                }

                .brand-logo {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                }

                .logo-img {
                    width: 150px;
                    height: 48px;
                    object-fit: contain;
                }

                .brand-name {
                    font-size: 18px;
                    font-weight: 700;
                    color: var(--cafe-primary);
                    font-family: "PlusJakartaSans-Bold", sans-serif;
                }

                .topbar-right {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                }

                .search-box {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    background: var(--cafe-warm);
                    border-radius: 10px;
                    padding: 8px 14px;
                    min-width: 250px;
                }

                .search-box i {
                    color: var(--cafe-warm-gray);
                }

                .search-box input {
                    border: none;
                    background: transparent;
                    outline: none;
                    width: 100%;
                    font-size: 14px;
                    color: var(--cafe-warm-dark);
                }

                .topbar-actions {
                    display: flex;
                    gap: 8px;
                }

                .action-btn {
                    position: relative;
                    width: 40px;
                    height: 40px;
                    border: none;
                    background: transparent;
                    border-radius: 8px;
                    color: var(--cafe-warm-gray);
                    font-size: 18px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                }

                .action-btn:hover {
                    background: var(--cafe-warm);
                    color: var(--cafe-primary);
                }

                .badge-dot {
                    position: absolute;
                    top: 8px;
                    right: 8px;
                    width: 8px;
                    height: 8px;
                    background: var(--cafe-error);
                    border-radius: 50%;
                    border: 2px solid white;
                }

                .user-menu-wrapper {
                    position: relative;
                }

                .user-menu-btn {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 8px 12px;
                    border: none;
                    background: transparent;
                    border-radius: 12px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                }

                .user-menu-btn:hover {
                    background: var(--cafe-warm);
                }

                .user-avatar {
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    background: linear-gradient(135deg, #5A3818, #8B6A47);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    font-size: 18px;
                }

                .user-info {
                    display: flex;
                    flex-direction: column;
                    align-items: flex-start;
                }

                .user-name {
                    font-size: 14px;
                    font-weight: 600;
                    color: #000000;
                }

                .user-role {
                    font-size: 12px;
                    color: #7A4E27;
                }

                .user-dropdown {
                    position: absolute;
                    top: 100%;
                    right: 0;
                    margin-top: 8px;
                    background: white;
                    border-radius: 12px;
                    box-shadow: var(--shadow-card);
                    min-width: 200px;
                    overflow: hidden;
                    border: 1px solid var(--cafe-beige);
                }

                .user-dropdown .dropdown-item {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 12px 16px;
                    color: var(--cafe-warm-dark);
                    text-decoration: none;
                    transition: all 0.3s ease;
                }

                .user-dropdown .dropdown-item:hover {
                    background: var(--cafe-warm);
                    color: var(--cafe-primary);
                }

                /* Modern Sidebar */
                .modern-sidebar {
                    position: fixed;
                    top: 65px;
                    left: 0;
                    width: 270px;
                    height: calc(100vh - 65px);
                    background: #ffffff;
                    border-right: 1px solid rgba(122,78,39,0.06);
                    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
                    z-index: 999;
                    display: flex;
                    flex-direction: column;
                    box-shadow: 0 4px 10px rgba(122, 78, 39, 0.04);
                    overflow: hidden;
                }

                .modern-sidebar.closed {
                    width: 90px;
                }

                /* Adjust collapsed sidebar: center icons and reduce paddings */
                .modern-sidebar.closed .nav-list li {
                    margin: 6px 8px 8px 8px !important;
                }

                /* Force collapsed anchors to fixed square so inline styles won't shift layout */
                .modern-sidebar.closed .nav-list li a {
                    display: inline-flex !important;
                    width: 48px !important;
                    height: 48px !important;
                    padding: 0 !important;
                    justify-content: center !important;
                    align-items: center !important;
                    transform: none !important;
                    border-radius: 12px !important;
                    margin: 6px auto !important;
                    gap: 0 !important;
                    box-sizing: border-box;
                }

                .modern-sidebar.closed .nav-list li a i {
                    width: 36px;
                    height: 36px;
                    font-size: 18px;
                    line-height: 36px;
                }

                /* Center the list item itself to avoid offset issues */
                .modern-sidebar.closed .nav-list li {
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    margin: 6px 0 !important;
                    width: 100%;
                }

                /* Ensure the scroll area reserves space for the scrollbar so icons remain centered */
                .modern-sidebar.closed .sidebar-nav {
                    padding-right: 14px;
                }

                /* Active state in collapsed mode: show a centered pill/circle behind the icon */
                .modern-sidebar.closed .nav-list li.active a {
                    background: linear-gradient(90deg, #5A3818 0%, #8B6A47 100%) !important;
                    color: white !important;
                    box-shadow: 0 6px 18px rgba(90,55,24,0.14) !important;
                    transform: none !important;
                    padding: 0 !important;
                    width: 48px !important;
                    height: 48px !important;
                    display: inline-flex !important;
                    align-items: center !important;
                    justify-content: center !important;
                    margin: 6px auto !important;
                    border-radius: 10px !important;
                }

                .modern-sidebar.closed .nav-list li.active a i {
                    color: #fff !important;
                    transform: none !important;
                }

                .sidebar-nav {
                    flex: 1;
                    overflow-y: auto;
                    overflow-x: hidden;
                    padding: 1rem 0;
                    max-height: calc(100vh - 130px);
                }

                /* Visible styled scrollbar for the sidebar navigation */
                .sidebar-nav::-webkit-scrollbar {
                    width: 10px;
                }

                .sidebar-nav::-webkit-scrollbar-track {
                    background: transparent;
                }

                .sidebar-nav::-webkit-scrollbar-thumb {
                    background: rgba(122,78,39,0.22);
                    border-radius: 6px;
                    border: 2px solid transparent;
                    background-clip: padding-box;
                }

                .sidebar-nav:hover::-webkit-scrollbar-thumb {
                    background: rgba(122,78,39,0.32);
                }

                /* Firefox scrollbar styling */
                .sidebar-nav {
                    scrollbar-width: thin;
                    scrollbar-color: rgba(122,78,39,0.12) transparent;
                }

                .nav-list {
                    list-style: none;
                    padding: 0;
                    margin: 0;
                }

                /* Reduced vertical spacing between menu tabs */
                .nav-list li {
                    margin: 4px 8px 4px 8px !important;
                    position: relative;
                    padding-bottom: 0 !important;
                }

                .nav-list li a {
                    display: flex !important;
                    align-items: center !important;
                    gap: 12px !important;
                    padding: 12px 14px !important;
                    color: #000000;
                    text-decoration: none;
                    border-radius: 10px;
                    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
                    font-size: 15px;
                    font-weight: 600;
                    letter-spacing: 0.2px;
                    position: relative;
                    overflow: hidden;
                    background: transparent;
                    min-height: 44px !important;
                    margin-bottom: 4px !important;
                }

                .nav-list li a::before {
                    content: '';
                    position: absolute;
                    left: 0;
                    top: 0;
                    height: 100%;
                    width: 4px;
                    background: var(--cafe-primary);
                    transform: scaleY(0);
                    transition: transform 0.25s ease;
                }

                .nav-list li a i {
                    font-size: 22px;
                    width: 28px;
                    height: 28px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    text-align: center;
                    transition: all 0.25s ease;
                    flex-shrink: 0;
                }

                /* Hover effect for expanded sidebar: subtle brown overlay, lift and icon pop */
                .modern-sidebar:not(.closed) .nav-list li:not(.active) a:hover {
                    background: linear-gradient(90deg, rgba(90,55,24,0.06), rgba(139,106,71,0.06));
                    color: #7A4E27;
                    transform: translateX(3px) scale(1.02);
                    box-shadow: 0 6px 18px rgba(90,55,24,0.06);
                }

                .modern-sidebar:not(.closed) .nav-list li:not(.active) a:hover i {
                    transform: translateY(-2px) scale(1.06);
                    color: #7A4E27;
                }

                /* Keep collapsed sidebar hover subtle and non-shifting */
                .modern-sidebar.closed .nav-list li:not(.active) a:hover {
                    transform: none !important;
                    background: rgba(122, 78, 39, 0.06);
                    box-shadow: none !important;
                }

                .modern-sidebar.closed .nav-list li:not(.active) a:hover i {
                    transform: none !important;
                    color: #7A4E27 !important;
                }

                /* Keep active tab appearance stable on hover */
                .modern-sidebar:not(.closed) .nav-list li.active a:hover {
                    background: linear-gradient(90deg, #5A3818 0%, #8B6A47 100%) !important;
                    color: #fff !important;
                    transform: translateX(3px) !important;
                    box-shadow: 0 6px 14px rgba(90,55,24,0.12) !important;
                }

                .modern-sidebar.closed .nav-list li.active a:hover {
                    background: linear-gradient(90deg, #5A3818 0%, #8B6A47 100%) !important;
                    color: #fff !important;
                    transform: none !important;
                }

                .nav-list li.active a {
                    background: linear-gradient(90deg, #5A3818 0%, #8B6A47 100%) !important;
                    color: white !important;
                    box-shadow: 0 6px 14px rgba(90,55,24,0.12) !important;
                    transform: translateX(3px) !important;
                }

                .nav-list li.active a::before {
                    transform: scaleY(1) !important;
                }

                .nav-list li.active a i {
                    transform: none !important;
                    color: #fff !important;
                    filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.12)) !important;
                }

                .nav-list li.active a .nav-text { color: white !important; }

                /* On hover, keep active background but change text/icon to brown */
                .nav-list li.active a:hover { color: #7A4E27 !important; }
                .nav-list li.active a:hover .nav-text { color: #7A4E27 !important; }
                .nav-list li.active a:hover i { color: #7A4E27 !important; }

                .modern-sidebar.closed .nav-text {
                    opacity: 0;
                    display: none;
                }

                /* Hide the left active indicator when collapsed */
                .modern-sidebar.closed .nav-list li a::before {
                    display: none;
                }

                /* Ensure icons remain visible and centered when collapsed */
                .modern-sidebar.closed .nav-list li a i {
                    color: #7A4E27 !important;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                }

                /* Prevent hover translate on collapsed sidebar so icons don't shift */
                .modern-sidebar.closed .nav-list li a:hover {
                    transform: none !important;
                    background: rgba(122, 78, 39, 0.08);
                    box-shadow: none !important;
                }

                .sidebar-footer {
                    padding: 0.75rem;
                    border-top: 1px solid var(--cafe-beige);
                }

                .help-box {
                    background: transparent;
                    border-radius: 10px;
                    padding: 0.75rem;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    width: 100%;
                }

                /* Help icon/button - match brown filled button style */
                .help-box i {
                    width: 28px;
                    height: 28px;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    color: #fff;
                    font-size: 14px;
                    pointer-events: none;
                }

                /* Single CTA combining icon + label */
                .help-cta {
                    display: inline-flex;
                    align-items: center;
                    gap: 10px;
                    padding: 8px 12px;
                    background: linear-gradient(90deg, #5A3818 0%, #8B6A47 100%);
                    color: #fff;
                    border: none;
                    border-radius: 12px;
                    box-shadow: 0 6px 14px rgba(90,55,24,0.12);
                    cursor: pointer;
                    font-weight: 600;
                    font-size: 13px;
                }

                .help-cta:hover { transform: translateY(-2px); box-shadow: 0 8px 18px rgba(90,55,24,0.16); }

                /* When sidebar is collapsed show only the icon */
                .modern-sidebar.closed .help-cta { padding: 6px; width: 48px; height: 48px; justify-content: center; }
                .modern-sidebar.closed .help-cta .help-label { display: none; }
                .modern-sidebar.closed .help-cta i { width: 28px; height: 28px; }

                .help-box i:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 18px rgba(90,55,24,0.16);
                }

                .help-content {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 6px;
                    text-align: center;
                }


                /* Ensure heading spacing matches global heading rules */
                .help-content h4 {
                    margin: 0 0 1rem 0; font-size: 14px; font-weight: 700; color: #000;
                }

                .help-content p { margin: 0; font-size: 13px; color: #6b665f; }

                .help-box i {
                    font-size: 32px;
                    color: var(--cafe-primary);
                    margin-bottom: 8px;
                }

                .help-content h4 {
                    font-size: 14px;
                    font-weight: 600;
                    color: var(--cafe-warm-dark);
                    margin-bottom: 1rem;
                }

                .help-content p {
                    font-size: 12px;
                    color: var(--cafe-warm-gray);
                    margin-bottom: 12px;
                }

                /* Navigation loading overlay */
                .nav-loading-overlay {
                    position: fixed;
                    inset: 0;
                    background: rgba(247,243,233,0.95);
                    backdrop-filter: blur(4px);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 2000;
                    flex-direction: column;
                    gap: 18px;
                }

                .nav-spinner-container {
                    position: relative;
                    width: 90px;
                    height: 90px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .nav-spinner {
                    position: absolute;
                    width: 90px;
                    height: 90px;
                    border: 3px solid #e8dcc8;
                    border-top-color: #7A4E27;
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                }

                .nav-spinner-logo {
                    position: relative;
                    width: 55px;
                    height: 55px;
                    object-fit: contain;
                    z-index: 1;
                    border-radius: 50%;
                    background: white;
                    padding: 8px;
                    box-shadow: 0 4px 12px rgba(90, 56, 24, 0.1);
                }

                .nav-loading-text { 
                    color: #5A3818; 
                    font-weight: 600; 
                    font-size: 15px;
                }

                @keyframes spin { 
                    from { transform: rotate(0deg); } 
                    to { transform: rotate(360deg); } 
                }

                .btn-help {
                    width: 140px;
                    padding: 8px 12px;
                    border: none;
                    background: linear-gradient(90deg, #5A3818 0%, #8B6A47 100%);
                    color: white;
                    border-radius: 8px;
                    font-size: 13px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.18s ease;
                    box-shadow: 0 6px 14px rgba(90,55,24,0.12);
                }

                .btn-help:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 18px rgba(90,55,24,0.16);
                }

                .modern-sidebar.closed .help-content {
                    display: none;
                }

                .sidebar-overlay {
                    display: none;
                }

                /* Coming Soon Toast */
                .coming-soon-toast {
                    position: fixed;
                    top: 80px;
                    right: 20px;
                    background: var(--brown-gradient);
                    color: white;
                    padding: 1rem 1.5rem;
                    border-radius: 8px;
                    box-shadow: var(--shadow-hover);
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    z-index: 10000;
                    animation: slideInRight 0.3s ease;
                    border: 2px solid var(--cafe-brown);
                }

                .coming-soon-toast i {
                    font-size: 18px;
                }

                .coming-soon-toast span {
                    font-size: 14px;
                    font-weight: 600;
                }

                @keyframes slideInRight {
                    from {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }

                @media (max-width: 1024px) {
                    .modern-sidebar {
                        transform: translateX(-100%);
                    }

                    .modern-sidebar.open {
                        transform: translateX(0);
                    }

                    .sidebar-overlay {
                        display: block;
                        position: fixed;
                        top: 65px;
                        left: 0;
                        right: 0;
                        bottom: 0;
                        background: rgba(0, 0, 0, 0.5);
                        z-index: 998;
                    }

                    .search-box {
                        display: none;
                    }

                    .brand-name {
                        display: none;
                    }
                }
            `}</style>
        </>
    );
}
