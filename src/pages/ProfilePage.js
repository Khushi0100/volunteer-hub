import ChatBot from '../components/ChatBot';
import Navbar from '../components/Navbar';
import { useState, useEffect, useRef } from 'react';

function ProfilePage() {
    const name = localStorage.getItem('name') || 'Khushi';
    const savedEmail = localStorage.getItem('email') || 'khushi@volunteer.com';
    const savedPhoto = localStorage.getItem('profilePhoto') || null;

    const [darkMode, setDarkMode] = useState(() => localStorage.getItem('darkMode') === 'true');
    useEffect(() => {
        const interval = setInterval(() => setDarkMode(localStorage.getItem('darkMode') === 'true'), 500);
        return () => clearInterval(interval);
    }, []);

    const bg = darkMode ? '#121212' : '#f0f4f8';
    const cardBg = darkMode ? '#1e1e1e' : 'white';
    const textColor = darkMode ? 'white' : '#333';
    const subText = darkMode ? '#aaa' : '#777';
    const borderColor = darkMode ? '#333' : '#f0f0f0';
    const inputBg = darkMode ? '#2a2a2a' : 'white';
    const inputBorder = darkMode ? '#444' : '#ddd';

    const getMyRegs = () => {
        try {
            const all = JSON.parse(localStorage.getItem('registrations') || '[]');
            return all.filter(r => r.volunteerId === name);
        } catch { return []; }
    };

    const [myRegs, setMyRegs] = useState(getMyRegs());
    const [photo, setPhoto] = useState(savedPhoto);
    const fileInputRef = useRef();

    useEffect(() => {
        const interval = setInterval(() => setMyRegs(getMyRegs()), 2000);
        return () => clearInterval(interval);
    }, []);

    const approvedRegs = myRegs.filter(r => r.status === 'APPROVED');
    const totalHours = approvedRegs.length * 3;
    const activeRegs = myRegs.filter(r => r.status !== 'CANCELLED');
    const earnedBadges = [myRegs.length >= 1, myRegs.length >= 1, totalHours >= 10].filter(Boolean).length;

    const [showPhotoModal, setShowPhotoModal] = useState(false);
    const [editing, setEditing] = useState(false);
    const [activeStats, setActiveStats] = useState(null);
    const [profile, setProfile] = useState({
        name, email: savedEmail,
        skills: 'Coding, Teaching, Teamwork',
        availability: 'Weekends',
        bio: 'Passionate about making a difference in the community through volunteering.',
        location: 'Boston, MA'
    });
    const [saved, setSaved] = useState(false);
    const [errors, setErrors] = useState({});

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            const base64 = ev.target.result;
            setPhoto(base64);
            localStorage.setItem('profilePhoto', base64);
        };
        reader.readAsDataURL(file);
    };

    const rowStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: `1px solid ${borderColor}` };

    const statsDetails = {
        hours: {
            title: '⏱ Hours Breakdown', color: '#4CAF50',
            content: (
                <div>
                    {myRegs.filter(r => r.status !== 'CANCELLED').length === 0 ? (
                        <p style={{ color: subText, textAlign: 'center' }}>No registrations yet!</p>
                    ) : myRegs.filter(r => r.status !== 'CANCELLED').map((r, i) => (
                        <div key={i} style={rowStyle}>
                            <div>
                                <p style={{ margin: 0, fontWeight: 'bold', fontSize: '13px', color: textColor }}>{r.oppTitle}</p>
                                <p style={{ margin: 0, fontSize: '12px', color: subText }}>📍 {r.location}</p>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <span style={{ fontSize: '11px', fontWeight: 'bold', padding: '2px 8px', borderRadius: '8px',
                                    backgroundColor: r.status === 'APPROVED' ? '#e8f5e9' : r.status === 'PENDING' ? '#e3f2fd' : '#ffebee',
                                    color: r.status === 'APPROVED' ? '#2e7d32' : r.status === 'PENDING' ? '#1565c0' : '#c62828'
                                }}>{r.status}</span>
                                <p style={{ margin: '4px 0 0', fontWeight: 'bold', color: '#4CAF50', fontSize: '13px' }}>
                                    {r.status === 'APPROVED' ? '3 hrs' : '0 hrs'}
                                </p>
                            </div>
                        </div>
                    ))}
                    <div style={{ ...rowStyle, fontWeight: 'bold', borderBottom: 'none' }}>
                        <span style={{ color: textColor }}>Total Hours</span>
                        <span style={{ color: '#4CAF50' }}>{totalHours} hrs</span>
                    </div>
                </div>
            )
        },
        events: {
            title: '📋 My Events', color: '#2196F3',
            content: (
                <div>
                    {activeRegs.length === 0 ? (
                        <p style={{ color: subText, textAlign: 'center' }}>No active registrations yet!</p>
                    ) : activeRegs.map((r, i) => (
                        <div key={i} style={rowStyle}>
                            <div>
                                <p style={{ margin: 0, fontWeight: 'bold', fontSize: '13px', color: textColor }}>{r.oppTitle}</p>
                                <p style={{ margin: 0, fontSize: '12px', color: subText }}>📍 {r.location} | 📅 {r.date}</p>
                            </div>
                            <span style={{ fontSize: '11px', fontWeight: 'bold', padding: '3px 8px', borderRadius: '10px',
                                backgroundColor: r.status === 'APPROVED' ? '#e8f5e9' : r.status === 'PENDING' ? '#e3f2fd' : '#ffebee',
                                color: r.status === 'APPROVED' ? '#2e7d32' : r.status === 'PENDING' ? '#1565c0' : '#c62828'
                            }}>{r.status}</span>
                        </div>
                    ))}
                    <div style={{ ...rowStyle, fontWeight: 'bold', borderBottom: 'none' }}>
                        <span style={{ color: textColor }}>Total Active Events</span>
                        <span style={{ color: '#2196F3' }}>{activeRegs.length}</span>
                    </div>
                </div>
            )
        },
        badges: {
            title: '🏆 My Badges', color: '#FF9800',
            content: (
                <div>
                    {[
                        { icon: '🏅', name: 'First Step', earned: myRegs.length >= 1, desc: 'First registration' },
                        { icon: '🌟', name: 'Active Volunteer', earned: myRegs.length >= 1, desc: '3+ opportunities' },
                        { icon: '🔥', name: '10 Hours', earned: totalHours >= 10, desc: '10+ hours volunteered' },
                        { icon: '⭐', name: 'Top Rated', earned: false, desc: '5-star review needed' },
                        { icon: '🌍', name: 'Community Hero', earned: false, desc: '5+ communities needed' },
                    ].map((b, i) => (
                        <div key={i} style={{ ...rowStyle, opacity: b.earned ? 1 : 0.5 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <span style={{ fontSize: '20px' }}>{b.icon}</span>
                                <div>
                                    <p style={{ margin: 0, fontWeight: 'bold', fontSize: '13px', color: textColor }}>{b.name}</p>
                                    <p style={{ margin: 0, fontSize: '12px', color: subText }}>{b.desc}</p>
                                </div>
                            </div>
                            <span style={{ fontSize: '11px', fontWeight: 'bold', padding: '3px 8px', borderRadius: '10px',
                                backgroundColor: b.earned ? '#e8f5e9' : darkMode ? '#333' : '#f5f5f5',
                                color: b.earned ? '#2e7d32' : '#9e9e9e' }}>
                                {b.earned ? '✓ Earned' : '🔒 Locked'}
                            </span>
                        </div>
                    ))}
                </div>
            )
        },
        helped: {
            title: '❤️ Community Impact', color: '#9C27B0',
            content: (
                <div>
                    <div style={{ textAlign: 'center', padding: '10px 0 15px' }}>
                        <div style={{ fontSize: '40px' }}>🌍</div>
                        <h3 style={{ color: '#9C27B0', margin: '8px 0 4px' }}>{approvedRegs.length * 12} People Helped!</h3>
                    </div>
                    {approvedRegs.length === 0 ? (
                        <p style={{ color: subText, textAlign: 'center' }}>Get approved to see your impact!</p>
                    ) : approvedRegs.map((r, i) => (
                        <div key={i} style={rowStyle}>
                            <span style={{ fontSize: '13px', color: textColor }}>✅ {r.oppTitle}</span>
                            <span style={{ fontWeight: 'bold', color: '#9C27B0' }}>~{10 + i * 5} people</span>
                        </div>
                    ))}
                </div>
            )
        }
    };

    const validate = () => {
        const e = {};
        if (!profile.name) e.name = 'Name is required';
        if (!profile.email || !profile.email.includes('@')) e.email = 'Valid email required';
        if (!profile.skills) e.skills = 'Skills required';
        return e;
    };

    const handleSave = () => {
        const e = validate();
        if (Object.keys(e).length > 0) { setErrors(e); return; }
        setSaved(true); setEditing(false); setErrors({});
        localStorage.setItem('name', profile.name);
        localStorage.setItem('email', profile.email);
        setTimeout(() => setSaved(false), 3000);
    };

    const update = (field, val) => {
        setProfile({ ...profile, [field]: val });
        setErrors({ ...errors, [field]: '' });
    };

    const statsConfig = [
        { key: 'hours', value: totalHours, label: 'Hours', color: '#4CAF50' },
        { key: 'events', value: activeRegs.length, label: 'Events', color: '#2196F3' },
        { key: 'badges', value: earnedBadges, label: 'Badges', color: '#FF9800' },
        { key: 'helped', value: approvedRegs.length * 12, label: 'Helped', color: '#9C27B0' },
    ];

    const inputStyle = { width: '100%', padding: '10px 12px', borderRadius: '8px', border: `1px solid ${inputBorder}`, fontSize: '14px', boxSizing: 'border-box', display: 'block', backgroundColor: inputBg, color: textColor };

    return (
        <div style={{ backgroundColor: bg, minHeight: '100vh' }}>
            <Navbar />

            {showPhotoModal && (
                <div onClick={() => setShowPhotoModal(false)} style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div onClick={e => e.stopPropagation()} style={{ backgroundColor: cardBg, borderRadius: '16px', padding: '30px 24px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', width: '280px', position: 'relative', boxShadow: '0 8px 32px rgba(0,0,0,0.25)' }}>
                        <div style={{ width: '140px', height: '140px', borderRadius: '50%', backgroundColor: '#2e7d32', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.15)' }}>
                            {photo
                                ? <img src={photo} alt="profile" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                                : <span style={{ fontSize: '60px', color: 'white' }}>{profile.name.charAt(0).toUpperCase()}</span>
                            }
                        </div>
                        <h3 style={{ margin: '12px 0 4px', fontSize: '18px', color: textColor }}>{profile.name}</h3>
                        <p style={{ margin: 0, color: subText, fontSize: '14px' }}>{profile.email}</p>
                        <button onClick={() => { setShowPhotoModal(false); fileInputRef.current.click(); }}
                                style={{ marginTop: '16px', padding: '10px 20px', backgroundColor: darkMode ? '#2a2a2a' : '#f0f4f8', border: `1px solid ${inputBorder}`, borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold', color: textColor, width: '100%' }}>
                            📷 Change Photo
                        </button>
                        <button onClick={() => setShowPhotoModal(false)} style={{ position: 'absolute', top: '12px', right: '12px', background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: subText, lineHeight: 1 }}>✕</button>
                    </div>
                </div>
            )}

            <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
                <div style={{ backgroundColor: cardBg, borderRadius: '12px', padding: '25px', marginBottom: '20px', boxShadow: '0 2px 10px rgba(0,0,0,0.08)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '20px' }}>
                        <div style={{ position: 'relative', flexShrink: 0 }}>
                            <div style={{ width: '70px', height: '70px', borderRadius: '50%', backgroundColor: '#2e7d32', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '30px', fontWeight: 'bold', overflow: 'hidden', cursor: 'pointer' }} onClick={() => setShowPhotoModal(true)}>
                                {photo
                                    ? <img src={photo} alt="profile" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                                    : <span>{profile.name.charAt(0).toUpperCase()}</span>
                                }
                            </div>
                            <button onClick={() => fileInputRef.current.click()} title="Change photo"
                                    style={{ position: 'absolute', bottom: 0, right: 0, width: '26px', height: '26px', borderRadius: '50%', backgroundColor: cardBg, border: `2px solid ${inputBorder}`, cursor: 'pointer', fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.2)', padding: 0 }}>
                                📷
                            </button>
                            <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoChange} style={{ display: 'none' }} />
                        </div>
                        <div>
                            <h2 style={{ margin: 0, color: textColor }}>{profile.name}</h2>
                            <p style={{ margin: 0, color: subText }}>📍 {profile.location}</p>
                            <p style={{ margin: '4px 0 0', color: '#4CAF50', fontSize: '13px' }}>✅ Verified Volunteer</p>
                        </div>
                    </div>

                    {saved && (
                        <div style={{ backgroundColor: '#e8f5e9', color: '#2e7d32', padding: '10px', borderRadius: '8px', marginBottom: '15px', textAlign: 'center' }}>
                            ✅ Profile updated!
                        </div>
                    )}

                    {editing ? (
                        <>
                            {[{ field: 'name', label: 'Full Name' }, { field: 'email', label: 'Email' }, { field: 'location', label: 'Location' }, { field: 'skills', label: 'Skills' }].map((f, i) => (
                                <div key={i} style={{ marginBottom: '12px' }}>
                                    <label style={{ fontSize: '13px', fontWeight: 'bold', color: subText, display: 'block', marginBottom: '4px' }}>{f.label}</label>
                                    <input value={profile[f.field]} onChange={e => update(f.field, e.target.value)} style={inputStyle} />
                                    {errors[f.field] && <p style={{ color: '#f44336', fontSize: '12px', margin: '4px 0 0' }}>{errors[f.field]}</p>}
                                </div>
                            ))}
                            <div style={{ marginBottom: '12px' }}>
                                <label style={{ fontSize: '13px', fontWeight: 'bold', color: subText, display: 'block', marginBottom: '4px' }}>Availability</label>
                                <select value={profile.availability} onChange={e => update('availability', e.target.value)} style={inputStyle}>
                                    <option>Weekdays</option><option>Weekends</option><option>Both</option>
                                </select>
                            </div>
                            <div style={{ marginBottom: '12px' }}>
                                <label style={{ fontSize: '13px', fontWeight: 'bold', color: subText, display: 'block', marginBottom: '4px' }}>Bio</label>
                                <textarea value={profile.bio} onChange={e => update('bio', e.target.value)} style={{ ...inputStyle, height: '80px', resize: 'vertical' }} />
                            </div>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <button onClick={handleSave} style={{ flex: 1, padding: '10px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>💾 Save</button>
                                <button onClick={() => { setEditing(false); setErrors({}); }} style={{ flex: 1, padding: '10px', backgroundColor: '#9e9e9e', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>Cancel</button>
                            </div>
                        </>
                    ) : (
                        <>
                            {[{ label: '📧 Email', value: profile.email }, { label: '🛠️ Skills', value: profile.skills }, { label: '📅 Availability', value: profile.availability }, { label: '📝 Bio', value: profile.bio }].map((item, i) => (
                                <div key={i} style={{ display: 'flex', gap: '15px', padding: '12px 0', borderBottom: `1px solid ${borderColor}` }}>
                                    <span style={{ fontWeight: 'bold', minWidth: '120px', color: subText, fontSize: '14px' }}>{item.label}</span>
                                    <span style={{ color: textColor, flex: 1 }}>{item.value}</span>
                                </div>
                            ))}
                            <button onClick={() => setEditing(true)} style={{ marginTop: '15px', padding: '10px 20px', backgroundColor: '#2196F3', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>✏️ Edit Profile</button>
                        </>
                    )}
                </div>

                <div style={{ backgroundColor: cardBg, borderRadius: '12px', padding: '25px', marginBottom: '20px', boxShadow: '0 2px 10px rgba(0,0,0,0.08)' }}>
                    <h3 style={{ margin: '0 0 5px', color: textColor }}>📊 My Stats</h3>
                    <p style={{ margin: '0 0 15px', fontSize: '12px', color: subText }}>Click any stat to see details</p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                        {statsConfig.map((s, i) => (
                            <div key={i} onClick={() => setActiveStats(activeStats === s.key ? null : s.key)}
                                 style={{ textAlign: 'center', padding: '15px', borderRadius: '8px', cursor: 'pointer', transition: 'all 0.2s',
                                     border: activeStats === s.key ? `2px solid ${s.color}` : '2px solid transparent',
                                     backgroundColor: activeStats === s.key ? `${s.color}10` : darkMode ? '#2a2a2a' : '#f9f9f9' }}>
                                <h2 style={{ margin: 0, color: s.color }}>{s.value}</h2>
                                <p style={{ margin: '4px 0 0', fontSize: '12px', color: subText }}>{s.label}</p>
                                <p style={{ margin: '3px 0 0', fontSize: '10px', color: s.color }}>{activeStats === s.key ? '▲ hide' : '▼ details'}</p>
                            </div>
                        ))}
                    </div>
                    {activeStats && statsDetails[activeStats] && (
                        <div style={{ marginTop: '15px', padding: '15px', borderRadius: '8px', border: `2px solid ${statsDetails[activeStats].color}`, backgroundColor: darkMode ? '#2a2a2a' : '#fafafa' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                <h4 style={{ margin: 0, color: statsDetails[activeStats].color }}>{statsDetails[activeStats].title}</h4>
                                <button onClick={() => setActiveStats(null)} style={{ background: 'none', border: 'none', fontSize: '16px', cursor: 'pointer', color: subText }}>✕</button>
                            </div>
                            {statsDetails[activeStats].content}
                        </div>
                    )}
                </div>
            </div>
            <ChatBot />
        </div>
    );
}

export default ProfilePage;