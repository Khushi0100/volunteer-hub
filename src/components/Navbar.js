import { useState, useEffect } from 'react';

function Navbar() {
    const name = localStorage.getItem('name') || 'Volunteer';
    const [darkMode, setDarkMode] = useState(() => localStorage.getItem('darkMode') === 'true');

    useEffect(() => {
        localStorage.setItem('darkMode', darkMode);
        document.body.style.backgroundColor = darkMode ? '#121212' : '#f0f4f8';
        document.body.style.color = darkMode ? 'white' : '#333';
    }, [darkMode]);

    const getNotifications = () => {
        try {
            const all = JSON.parse(localStorage.getItem('notifications') || '{}');
            return all[name] || [];
        } catch { return []; }
    };

    const [notifications, setNotifications] = useState(getNotifications());
    const [showNotif, setShowNotif] = useState(false);

    useEffect(() => {
        const interval = setInterval(() => setNotifications(getNotifications()), 2000);
        return () => clearInterval(interval);
    }, []);

    const unreadCount = notifications.filter(n => !n.read).length;

    const markAllRead = () => {
        try {
            const all = JSON.parse(localStorage.getItem('notifications') || '{}');
            all[name] = (all[name] || []).map(n => ({ ...n, read: true }));
            localStorage.setItem('notifications', JSON.stringify(all));
            setNotifications(all[name]);
        } catch {}
    };

    const currentPath = window.location.pathname;

    const navLinks = [
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Opportunities', href: '/opportunities' },
        { label: 'Reviews', href: '/review' },
        { label: 'My Profile', href: '/profile' },
    ];

    const navBg = darkMode ? '#121212' : '#2e7d32';
    const borderBottom = darkMode ? '1px solid #333' : 'none';

    return (
        <div style={{ backgroundColor: navBg, padding: '15px 20px', borderBottom,
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            position: 'sticky', top: 0, zIndex: 1000, boxShadow: darkMode ? '0 2px 10px rgba(0,0,0,0.5)' : '0 2px 10px rgba(0,0,0,0.2)' }}>

            {/* Logo */}
            <a href="/dashboard" style={{ textDecoration: 'none' }}>
                <h2 style={{ margin: 0, color: 'white', fontSize: '18px' }}>🌍 Community Volunteer Hub</h2>
            </a>

            {/* Right side */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <span style={{ color: 'white', fontSize: '13px' }}>Welcome, {name}!</span>

                {navLinks.map((link, i) => (
                    <a key={i} href={link.href} style={{
                        color: 'white', textDecoration: 'none', fontWeight: 'bold', fontSize: '14px',
                        padding: '4px 8px', borderRadius: '6px',
                        backgroundColor: currentPath === link.href ? 'rgba(255,255,255,0.2)' : 'transparent'
                    }}>{link.label}</a>
                ))}

                {/* Dark Mode Toggle */}
                <button onClick={() => setDarkMode(!darkMode)}
                        style={{ background: 'none', border: '1px solid white', borderRadius: '20px',
                            padding: '4px 10px', cursor: 'pointer', fontSize: '16px', color: 'white' }}>
                    {darkMode ? '☀️' : '🌙'}
                </button>

                {/* Notifications */}
                <div style={{ position: 'relative' }}>
                    <button onClick={() => setShowNotif(!showNotif)}
                            style={{ background: 'none', border: 'none', fontSize: '22px',
                                cursor: 'pointer', position: 'relative', padding: 0 }}>
                        🔔
                        {unreadCount > 0 && (
                            <span style={{ position: 'absolute', top: '-6px', right: '-6px',
                                backgroundColor: '#f44336', color: 'white', borderRadius: '50%',
                                width: '16px', height: '16px', fontSize: '10px',
                                display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                {unreadCount}
                            </span>
                        )}
                    </button>
                    {showNotif && (
                        <div style={{ position: 'absolute', right: 0, top: '35px', width: '300px',
                            backgroundColor: darkMode ? '#1e1e1e' : 'white',
                            borderRadius: '12px', padding: '15px',
                            boxShadow: '0 4px 20px rgba(0,0,0,0.15)', zIndex: 1000,
                            border: darkMode ? '1px solid #333' : 'none' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                <b style={{ color: darkMode ? 'white' : '#333' }}>Notifications</b>
                                <span onClick={markAllRead}
                                      style={{ cursor: 'pointer', color: '#2196F3', fontSize: '12px' }}>
                                    Mark all read
                                </span>
                            </div>
                            {notifications.length === 0 ? (
                                <p style={{ color: '#777', textAlign: 'center', fontSize: '13px' }}>No notifications yet!</p>
                            ) : notifications.map(n => (
                                <div key={n.id} style={{ padding: '10px', borderRadius: '8px',
                                    marginBottom: '8px', border: `1px solid ${darkMode ? '#333' : '#eee'}`,
                                    backgroundColor: n.read ? (darkMode ? '#2a2a2a' : '#f9f9f9') : (darkMode ? '#1a3a5c' : '#e8f4fd') }}>
                                    <p style={{ margin: 0, fontSize: '13px', color: darkMode ? 'white' : '#333' }}>{n.msg}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <a href="/" style={{ color: 'white', textDecoration: 'none', fontWeight: 'bold', fontSize: '14px' }}>
                    Logout
                </a>
            </div>
        </div>
    );
}

export default Navbar;