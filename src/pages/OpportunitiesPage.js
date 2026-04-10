import { useState, useEffect } from 'react';
import ALL_OPPORTUNITIES from '../data';
import Navbar from '../components/Navbar';

const loadRegistrations = () => {
    try { return JSON.parse(localStorage.getItem('registrations') || '[]'); }
    catch { return []; }
};
const saveRegistrations = (regs) => localStorage.setItem('registrations', JSON.stringify(regs));
const loadSlots = () => {
    try { return JSON.parse(localStorage.getItem('slots') || '{}'); }
    catch { return {}; }
};
const saveSlots = (slots) => localStorage.setItem('slots', JSON.stringify(slots));
const saveNotification = (userId, msg, type = 'info') => {
    try {
        const all = JSON.parse(localStorage.getItem('notifications') || '{}');
        const userNotifs = all[userId] || [];
        all[userId] = [{ id: Date.now(), msg, type, read: false,
            time: new Date().toLocaleTimeString() }, ...userNotifs].slice(0, 20);
        localStorage.setItem('notifications', JSON.stringify(all));
    } catch {}
};

function OpportunitiesPage() {
    const name = localStorage.getItem('name') || 'Volunteer';

    const [darkMode, setDarkMode] = useState(() => localStorage.getItem('darkMode') === 'true');
    useEffect(() => {
        const interval = setInterval(() => setDarkMode(localStorage.getItem('darkMode') === 'true'), 500);
        return () => clearInterval(interval);
    }, []);

    const bg = darkMode ? '#121212' : '#f0f4f8';
    const cardBg = darkMode ? '#1e1e1e' : 'white';
    const textColor = darkMode ? 'white' : '#333';
    const subText = darkMode ? '#aaa' : '#777';
    const inputBg = darkMode ? '#2a2a2a' : 'white';
    const inputBorder = darkMode ? '#444' : '#ddd';
    const filterCardBg = darkMode ? '#1e1e1e' : 'white';

    const [slots, setSlots] = useState(() => {
        const saved = loadSlots();
        const init = {};
        ALL_OPPORTUNITIES.forEach(o => {
            init[o.id] = saved[o.id] !== undefined ? saved[o.id] : o.slots;
        });
        return init;
    });

    const [registrations, setRegistrations] = useState(loadRegistrations);
    const [search, setSearch] = useState('');
    const [filterCategory, setFilterCategory] = useState('All');
    const [filterLocation, setFilterLocation] = useState('All');
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState(null);
    const [activeStatPanel, setActiveStatPanel] = useState(null);

    useEffect(() => { setTimeout(() => setLoading(false), 1000); }, []);

    const showToast = (msg, color) => {
        setToast({ msg, color });
        setTimeout(() => setToast(null), 3000);
    };

    const getMyReg = (oppId) =>
        registrations.find(r => r.volunteerId === name && r.oppId === oppId);

    const handleRegister = (opp) => {
        const existing = getMyReg(opp.id);
        if (existing && existing.status !== 'CANCELLED') {
            const updated = registrations.map(r =>
                r.volunteerId === name && r.oppId === opp.id ? { ...r, status: 'CANCELLED' } : r);
            setRegistrations(updated); saveRegistrations(updated);
            const newSlots = { ...slots, [opp.id]: slots[opp.id] + 1 };
            setSlots(newSlots); saveSlots(newSlots);
            saveNotification(name, `🚫 You cancelled registration for "${opp.title}"`, 'cancel');
            showToast('🚫 Registration Cancelled!', '#f44336');
        } else if (existing && existing.status === 'CANCELLED') {
            if (slots[opp.id] <= 0) { showToast('🔴 Fully booked!', '#c62828'); return; }
            const updated = registrations.map(r =>
                r.volunteerId === name && r.oppId === opp.id
                    ? { ...r, status: 'PENDING', registeredAt: new Date().toLocaleDateString() } : r);
            setRegistrations(updated); saveRegistrations(updated);
            const newSlots = { ...slots, [opp.id]: slots[opp.id] - 1 };
            setSlots(newSlots); saveSlots(newSlots);
            saveNotification(name, `🔄 You re-registered for "${opp.title}" — Status: PENDING`, 're-register');
            showToast('🔄 Re-registered! Status: PENDING', '#4CAF50');
        } else {
            if (slots[opp.id] <= 0) { showToast('🔴 Fully booked!', '#c62828'); return; }
            const newReg = {
                id: Date.now(), volunteerId: name, oppId: opp.id,
                oppTitle: opp.title, location: opp.location, date: opp.date,
                status: 'PENDING', registeredAt: new Date().toLocaleDateString()
            };
            const updated = [...registrations, newReg];
            setRegistrations(updated); saveRegistrations(updated);
            const newSlots = { ...slots, [opp.id]: slots[opp.id] - 1 };
            setSlots(newSlots); saveSlots(newSlots);
            saveNotification(name, `📋 You registered for "${opp.title}" — Status: PENDING`, 'register');
            showToast('⏳ Registered! Status: PENDING', '#2196F3');
        }
    };

    const myActiveRegs = registrations.filter(r => r.volunteerId === name && r.status !== 'CANCELLED');
    const fullOpps = ALL_OPPORTUNITIES.filter(o => slots[o.id] <= 0);
    const almostFullOpps = ALL_OPPORTUNITIES.filter(o => slots[o.id] > 0 && slots[o.id] <= 3);

    const statPanels = {
        total: {
            title: '📋 All Opportunities', color: '#4CAF50',
            items: ALL_OPPORTUNITIES.map(o => ({
                title: o.title,
                sub: `📍 ${o.location} | ${slots[o.id] > 0 ? `${slots[o.id]} slots left` : 'FULL'}`,
                color: slots[o.id] <= 0 ? '#f44336' : '#4CAF50'
            }))
        },
        registered: {
            title: '✅ My Registered', color: '#2196F3',
            items: myActiveRegs.length === 0
                ? [{ title: 'No registrations yet!', sub: 'Register for opportunities below', color: '#777' }]
                : myActiveRegs.map(r => ({
                    title: r.oppTitle, sub: `📍 ${r.location} | 📅 ${r.date}`,
                    badge: r.status,
                    color: r.status === 'APPROVED' ? '#4CAF50' : r.status === 'PENDING' ? '#2196F3' : '#f44336'
                }))
        },
        full: {
            title: '🔴 Fully Booked', color: '#f44336',
            items: fullOpps.length === 0
                ? [{ title: 'No fully booked!', sub: 'All slots available', color: '#777' }]
                : fullOpps.map(o => ({ title: o.title, sub: `📍 ${o.location} | ${o.total}/${o.total} taken`, color: '#f44336' }))
        },
        almostFull: {
            title: '⚠️ Almost Full', color: '#FF9800',
            items: almostFullOpps.length === 0
                ? [{ title: 'No almost full!', sub: 'Slots available', color: '#777' }]
                : almostFullOpps.map(o => ({ title: o.title, sub: `📍 ${o.location} | Only ${slots[o.id]} left!`, color: '#FF9800' }))
        }
    };

    const filtered = ALL_OPPORTUNITIES.filter(o => {
        const q = search.toLowerCase();
        if (search && !o.title.toLowerCase().includes(q) && !o.location.toLowerCase().includes(q)) return false;
        if (filterCategory !== 'All' && o.category !== filterCategory) return false;
        if (filterLocation !== 'All' && o.location !== filterLocation) return false;
        return true;
    }).map(o => ({ ...o, slots: slots[o.id] }));

    const getSlotStatus = (s, total) => {
        if (s <= 0) return { label: '🔴 FULL', color: '#f44336', bg: '#ffebee' };
        if (s <= 3) return { label: `⚠️ Only ${s} left!`, color: '#FF9800', bg: '#fff3e0' };
        return { label: `${s}/${total} slots available`, color: '#4CAF50', bg: '#e8f5e9' };
    };

    const statusStyle = (status) => ({
        PENDING:   { bg: '#e3f2fd', color: '#1565c0', icon: '⏳' },
        APPROVED:  { bg: '#e8f5e9', color: '#2e7d32', icon: '✅' },
        REJECTED:  { bg: '#ffebee', color: '#c62828', icon: '❌' },
        CANCELLED: { bg: '#fff3e0', color: '#e65100', icon: '🚫' },
    }[status] || { bg: '#e3f2fd', color: '#1565c0', icon: '⏳' });

    const getButtonConfig = (opp, myReg) => {
        const isFull = opp.slots <= 0;
        if (!myReg) return isFull
            ? { label: '🔴 Fully Booked', color: '#9e9e9e', disabled: true }
            : { label: '✅ Register', color: '#2196F3', disabled: false };
        switch (myReg.status) {
            case 'PENDING':
            case 'APPROVED': return { label: '❌ Cancel Registration', color: '#f44336', disabled: false };
            case 'CANCELLED': return isFull
                ? { label: '🔴 Fully Booked', color: '#9e9e9e', disabled: true }
                : { label: '🔄 Re-register', color: '#4CAF50', disabled: false };
            case 'REJECTED': return isFull
                ? { label: '🔴 Fully Booked', color: '#9e9e9e', disabled: true }
                : { label: '🔄 Apply Again', color: '#9C27B0', disabled: false };
            default: return { label: '✅ Register', color: '#2196F3', disabled: false };
        }
    };

    const categories = ['All', 'Environment', 'Education', 'Community', 'Healthcare', 'Animals'];
    const locations = ['All', 'Boston', 'Cambridge', 'Newton', 'Roxbury', 'Brookline', 'Somerville', 'Malden', 'Quincy'];

    const statsConfig = [
        { key: 'total', label: 'Total', value: ALL_OPPORTUNITIES.length, color: '#4CAF50' },
        { key: 'registered', label: 'Registered', value: myActiveRegs.length, color: '#2196F3' },
        { key: 'full', label: 'Full', value: fullOpps.length, color: '#f44336' },
        { key: 'almostFull', label: 'Almost Full', value: almostFullOpps.length, color: '#FF9800' },
    ];

    return (
        <div style={{ backgroundColor: bg, minHeight: '100vh' }}>
            {toast && (
                <div style={{ position: 'fixed', top: '20px', right: '20px',
                    backgroundColor: toast.color, color: 'white', padding: '12px 20px',
                    borderRadius: '8px', zIndex: 9999, fontSize: '14px', fontWeight: 'bold' }}>
                    {toast.msg}
                </div>
            )}

            <Navbar />

            <div style={{ padding: '20px' }}>
                {/* Clickable Stats */}
                <div style={{ display: 'flex', gap: '12px', marginBottom: '10px', flexWrap: 'wrap' }}>
                    {statsConfig.map((s, i) => (
                        <div key={i} onClick={() => setActiveStatPanel(activeStatPanel === s.key ? null : s.key)}
                             style={{ padding: '10px 15px', borderRadius: '8px', display: 'flex',
                                 flexDirection: 'column', alignItems: 'center', minWidth: '80px',
                                 cursor: 'pointer', transition: 'all 0.2s',
                                 backgroundColor: activeStatPanel === s.key ? `${s.color}15` : cardBg,
                                 border: activeStatPanel === s.key ? `2px solid ${s.color}` : `1px solid ${inputBorder}` }}>
                            <b style={{ color: s.color }}>{s.value}</b>
                            <span style={{ fontSize: '12px', color: subText }}>{s.label}</span>
                            <span style={{ fontSize: '10px', color: s.color }}>{activeStatPanel === s.key ? '▲' : '▼'}</span>
                        </div>
                    ))}
                </div>

                {/* Stat Panel */}
                {activeStatPanel && statPanels[activeStatPanel] && (
                    <div style={{ backgroundColor: cardBg, borderRadius: '12px', padding: '15px',
                        marginBottom: '15px', boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
                        borderTop: `3px solid ${statPanels[activeStatPanel].color}` }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                            <h4 style={{ margin: 0, color: statPanels[activeStatPanel].color }}>
                                {statPanels[activeStatPanel].title}
                            </h4>
                            <button onClick={() => setActiveStatPanel(null)}
                                    style={{ background: 'none', border: 'none', fontSize: '16px', cursor: 'pointer', color: subText }}>✕</button>
                        </div>
                        {statPanels[activeStatPanel].items.map((item, i) => (
                            <div key={i} style={{ display: 'flex', justifyContent: 'space-between',
                                alignItems: 'center', padding: '8px 0', borderBottom: `1px solid ${inputBorder}` }}>
                                <div>
                                    <p style={{ margin: 0, fontWeight: 'bold', fontSize: '13px', color: textColor }}>{item.title}</p>
                                    <p style={{ margin: 0, fontSize: '12px', color: subText }}>{item.sub}</p>
                                </div>
                                {item.badge && (
                                    <span style={{ fontSize: '11px', fontWeight: 'bold', padding: '3px 8px',
                                        borderRadius: '10px', backgroundColor: `${item.color}20`, color: item.color }}>
                                        {item.badge}
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {/* Search & Filter */}
                <div style={{ padding: '20px', borderRadius: '12px', marginBottom: '20px', boxShadow: '0 2px 10px rgba(0,0,0,0.08)', backgroundColor: filterCardBg }}>
                    <h3 style={{ margin: '0 0 15px', color: textColor }}>🔍 Search & Filter</h3>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <input placeholder="Search opportunities..." value={search}
                               onChange={e => setSearch(e.target.value)}
                               style={{ flex: 1, minWidth: '200px', padding: '10px 12px', borderRadius: '8px', border: `1px solid ${inputBorder}`, fontSize: '13px', backgroundColor: inputBg, color: textColor }} />
                        <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)}
                                style={{ padding: '10px 12px', borderRadius: '8px', border: `1px solid ${inputBorder}`, fontSize: '13px', backgroundColor: inputBg, color: textColor }}>
                            {categories.map(c => <option key={c}>{c}</option>)}
                        </select>
                        <select value={filterLocation} onChange={e => setFilterLocation(e.target.value)}
                                style={{ padding: '10px 12px', borderRadius: '8px', border: `1px solid ${inputBorder}`, fontSize: '13px', backgroundColor: inputBg, color: textColor }}>
                            {locations.map(l => <option key={l}>{l}</option>)}
                        </select>
                        <button onClick={() => { setSearch(''); setFilterCategory('All'); setFilterLocation('All'); }}
                                style={{ padding: '10px 16px', backgroundColor: '#FF9800', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Reset</button>
                    </div>
                    <p style={{ margin: '10px 0 0', fontSize: '13px', color: subText }}>
                        Showing {filtered.length} of {ALL_OPPORTUNITIES.length} opportunities
                    </p>
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '40px' }}>
                        <div style={{ fontSize: '40px' }}>⏳</div>
                        <p style={{ color: textColor }}>Loading...</p>
                    </div>
                ) : filtered.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px' }}>
                        <div style={{ fontSize: '40px' }}>😕</div>
                        <p style={{ color: textColor }}>No opportunities found! Try different filters.</p>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                        {filtered.map(opp => {
                            const myReg = getMyReg(opp.id);
                            const isFull = opp.slots <= 0;
                            const isActive = myReg && myReg.status !== 'CANCELLED';
                            const slotStatus = getSlotStatus(opp.slots, opp.total);
                            const filledPct = ((opp.total - opp.slots) / opp.total) * 100;
                            const ss = myReg ? statusStyle(myReg.status) : null;
                            const btnConfig = getButtonConfig(opp, myReg);
                            return (
                                <div key={opp.id} style={{ padding: '20px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.08)', transition: 'all 0.2s',
                                    backgroundColor: cardBg,
                                    border: isActive ? '2px solid #4CAF50'
                                        : myReg?.status === 'CANCELLED' ? '2px solid #FF9800'
                                            : isFull ? '2px solid #f44336' : `2px solid ${inputBorder}` }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ padding: '3px 10px', backgroundColor: '#e8f5e9', color: '#2e7d32', borderRadius: '10px', fontSize: '11px', fontWeight: 'bold' }}>{opp.category}</span>
                                        {isFull && !isActive && (
                                            <span style={{ padding: '3px 10px', borderRadius: '10px', fontSize: '11px', fontWeight: 'bold', backgroundColor: '#ffebee', color: '#c62828' }}>🔴 FULL</span>
                                        )}
                                    </div>
                                    <h3 style={{ color: darkMode ? '#4CAF50' : '#2e7d32', margin: '10px 0 5px' }}>{opp.title}</h3>
                                    <p style={{ color: subText, fontSize: '13px', margin: '0 0 8px' }}>{opp.desc}</p>
                                    <p style={{ color: textColor, fontSize: '13px', margin: '3px 0' }}>📍 {opp.location}</p>
                                    <p style={{ color: textColor, fontSize: '13px', margin: '3px 0' }}>📅 {opp.date}</p>
                                    <div style={{ padding: '5px 10px', borderRadius: '6px', margin: '8px 0', backgroundColor: slotStatus.bg, display: 'inline-block' }}>
                                        <span style={{ fontSize: '12px', fontWeight: 'bold', color: slotStatus.color }}>{slotStatus.label}</span>
                                    </div>
                                    <div style={{ height: '6px', backgroundColor: darkMode ? '#333' : '#e0e0e0', borderRadius: '3px', overflow: 'hidden' }}>
                                        <div style={{ height: '100%', width: `${filledPct}%`, borderRadius: '3px', transition: 'width 0.3s',
                                            backgroundColor: isFull ? '#f44336' : opp.slots <= 3 ? '#FF9800' : '#4CAF50' }}/>
                                    </div>
                                    <p style={{ fontSize: '11px', color: subText, margin: '4px 0 8px' }}>
                                        {opp.total - opp.slots}/{opp.total} spots taken
                                    </p>
                                    {myReg && (
                                        <div style={{ padding: '8px 12px', borderRadius: '8px', backgroundColor: ss.bg, marginBottom: '8px', display: 'flex', justifyContent: 'space-between' }}>
                                            <span style={{ fontSize: '13px', color: ss.color, fontWeight: 'bold' }}>{ss.icon} Status: {myReg.status}</span>
                                            <span style={{ fontSize: '11px', color: subText }}>{myReg.registeredAt}</span>
                                        </div>
                                    )}
                                    {myReg?.status === 'CANCELLED' && (
                                        <p style={{ fontSize: '12px', color: '#FF9800', margin: '0 0 8px', backgroundColor: '#fff3e0', padding: '6px 10px', borderRadius: '6px' }}>
                                            💡 You cancelled. Click below to re-register!
                                        </p>
                                    )}
                                    {myReg?.status === 'REJECTED' && (
                                        <p style={{ fontSize: '12px', color: '#9C27B0', margin: '0 0 8px', backgroundColor: '#f3e5f5', padding: '6px 10px', borderRadius: '6px' }}>
                                            💡 Rejected. You can apply again!
                                        </p>
                                    )}
                                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', margin: '6px 0' }}>
                                        {opp.skills.map((s, i) => (
                                            <span key={i} style={{ padding: '3px 10px', backgroundColor: darkMode ? '#1a3a5c' : '#e3f2fd', color: darkMode ? '#90caf9' : '#1565c0', borderRadius: '10px', fontSize: '11px' }}>{s}</span>
                                        ))}
                                    </div>
                                    <button onClick={() => !btnConfig.disabled && handleRegister(opp)}
                                            disabled={btnConfig.disabled}
                                            style={{ padding: '10px', color: 'white', border: 'none', borderRadius: '8px', width: '100%', marginTop: '10px', fontWeight: 'bold', fontSize: '14px',
                                                backgroundColor: btnConfig.color,
                                                cursor: btnConfig.disabled ? 'not-allowed' : 'pointer',
                                                opacity: btnConfig.disabled ? 0.7 : 1 }}>
                                        {btnConfig.label}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

export default OpportunitiesPage;