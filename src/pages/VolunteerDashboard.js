import ChatBot from '../components/ChatBot';
import Navbar from '../components/Navbar';
import { useState, useEffect } from 'react';

const ALL_OPPORTUNITIES = [
    { id: 1, title: 'Beach Cleanup', location: 'Boston', date: '2026-05-10', slots: 15, total: 20, skills: ['Teamwork', 'Outdoor'], category: 'Environment', desc: 'Help clean local beaches and protect marine life' },
    { id: 2, title: 'Youth Coding Workshop', location: 'Cambridge', date: '2026-05-15', slots: 8, total: 10, skills: ['Coding', 'Teaching'], category: 'Education', desc: 'Teach coding and technology skills to youth' },
    { id: 3, title: 'Food Bank Volunteer', location: 'Boston', date: '2026-05-20', slots: 10, total: 15, skills: ['Communication', 'Teamwork'], category: 'Community', desc: 'Help distribute food to families in need' },
    { id: 4, title: 'Tree Planting Drive', location: 'Newton', date: '2026-05-25', slots: 3, total: 25, skills: ['Outdoor', 'Teamwork'], category: 'Environment', desc: 'Plant trees in local parks and green spaces' },
    { id: 5, title: 'Senior Care Visit', location: 'Cambridge', date: '2026-06-01', slots: 1, total: 8, skills: ['Empathy', 'Communication'], category: 'Healthcare', desc: 'Visit and assist senior citizens at care homes' },
    { id: 6, title: 'Animal Shelter Help', location: 'Boston', date: '2026-06-05', slots: 0, total: 15, skills: ['Animal Care', 'Teamwork'], category: 'Animals', desc: 'Help care for and socialize shelter animals' },
];

function VolunteerDashboard() {
    const name = localStorage.getItem('name') || 'Khushi';
    const [darkMode, setDarkMode] = useState(() => localStorage.getItem('darkMode') === 'true');

    useEffect(() => {
        const interval = setInterval(() => setDarkMode(localStorage.getItem('darkMode') === 'true'), 500);
        return () => clearInterval(interval);
    }, []);

    const bg = darkMode ? '#121212' : '#f0f4f8';
    const cardBg = darkMode ? '#1e1e1e' : 'white';
    const textColor = darkMode ? 'white' : '#333';
    const subTextColor = darkMode ? '#aaa' : '#555';

    const getMyRegs = () => {
        try {
            const allRegs = JSON.parse(localStorage.getItem('registrations') || '[]');
            return allRegs.filter(r => r.volunteerId === name);
        } catch { return []; }
    };

    const [myRegistrations, setMyRegistrations] = useState(getMyRegs());
    const [activeImpact, setActiveImpact] = useState(null);
    const [selectedBadge, setSelectedBadge] = useState(null);
    const [selectedRec, setSelectedRec] = useState(null);

    // ── RATE ADMIN ──
    const [adminRatingHover, setAdminRatingHover] = useState(0);
    const [adminRating, setAdminRating] = useState(0);
    const [adminRatingComment, setAdminRatingComment] = useState('');
    const [adminRatingTarget, setAdminRatingTarget] = useState('');
    const [adminRatingSubmitted, setAdminRatingSubmitted] = useState(false);
    const [admins, setAdmins] = useState([]);

    useEffect(() => {
        const interval = setInterval(() => setMyRegistrations(getMyRegs()), 2000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const onFocus = () => setMyRegistrations(getMyRegs());
        window.addEventListener('focus', onFocus);
        return () => window.removeEventListener('focus', onFocus);
    }, []);

    useEffect(() => {
        // Load admin accounts
        try {
            const adminAccounts = JSON.parse(localStorage.getItem('adminAccounts') || '[{"id":1,"name":"Abdulmohsen","email":"abdulmohsen@hub.com","role":"Super Admin"}]');
            setAdmins(adminAccounts);
        } catch { setAdmins([{ id: 1, name: 'Abdulmohsen', email: 'abdulmohsen@hub.com', role: 'Super Admin' }]); }
    }, []);

    const submitAdminRating = () => {
        if (!adminRatingTarget || adminRating === 0) {
            alert('Please select an admin and a rating!');
            return;
        }
        const existing = JSON.parse(localStorage.getItem('adminRatings') || '{}');
        if (!existing[adminRatingTarget]) existing[adminRatingTarget] = [];
        existing[adminRatingTarget].push({
            rating: adminRating,
            comment: adminRatingComment,
            by: name,
            date: new Date().toLocaleDateString()
        });
        localStorage.setItem('adminRatings', JSON.stringify(existing));
        setAdminRatingSubmitted(true);
        setAdminRating(0);
        setAdminRatingComment('');
        setAdminRatingTarget('');
        setTimeout(() => setAdminRatingSubmitted(false), 3000);
    };

    const activeRegs = myRegistrations.filter(r => r.status !== 'CANCELLED');
    const approvedRegs = myRegistrations.filter(r => r.status === 'APPROVED');
    const totalHours = approvedRegs.length * 3;
    const goalHours = 20;
    const progress = totalHours > 0 ? Math.min(Math.round((totalHours / goalHours) * 100), 100) : 0;

    const recommended = [
        { id: 4, title: 'Tree Planting Drive', location: 'Newton', match: 95, skills: ['Outdoor', 'Teamwork'] },
        { id: 6, title: 'Animal Shelter Help', location: 'Boston', match: 82, skills: ['Communication'] },
        { id: 5, title: 'Senior Care Visit', location: 'Cambridge', match: 74, skills: ['Empathy', 'Teamwork'] },
    ];

    const handleRegister = (opp) => {
        const regs = JSON.parse(localStorage.getItem('registrations') || '[]');
        const already = regs.find(r => r.volunteerId === name && r.oppTitle === opp.title);
        if (already) { alert('You already registered for this!'); return; }
        regs.push({ volunteerId: name, oppTitle: opp.title, location: opp.location, date: opp.date, status: 'PENDING', registeredAt: new Date().toLocaleDateString() });
        localStorage.setItem('registrations', JSON.stringify(regs));
        setMyRegistrations(getMyRegs());
        setSelectedRec(null);
        alert(`✅ Registered for ${opp.title}!`);
    };

    const badges = [
        { icon: '🏅', name: 'First Step', desc: 'First registration', earned: myRegistrations.length >= 1, popup: { title: '🏅 First Step', color: '#FF9800', msg: `Congratulations ${name}! 🎉`, detail: 'You completed your very first volunteer registration!', tip: '💡 Register for more opportunities to earn the Active Volunteer badge!' } },
        { icon: '🌟', name: 'Active Volunteer', desc: '3+ opportunities', earned: myRegistrations.length >= 1, popup: { title: '🌟 Active Volunteer', color: '#4CAF50', msg: `Amazing work, ${name}! 🌟`, detail: 'You are an active volunteer in the community!', tip: '💡 Get a 5-star review to earn the Top Rated badge next!' } },
        { icon: '⭐', name: 'Top Rated', desc: 'Got 5-star review', earned: false, popup: { title: '⭐ Top Rated', color: '#2196F3', msg: '🔒 Not earned yet', detail: 'Awarded to volunteers who receive a 5-star review.', tip: '💡 You need 1 five-star review to unlock this badge!', progress: 0, total: 1, unit: 'reviews' } },
        { icon: '🔥', name: '10 Hours', desc: 'Volunteered 10 hours', earned: totalHours >= 10, popup: { title: '🔥 10 Hours Club', color: '#f44336', msg: totalHours >= 10 ? `You did it, ${name}! 🔥` : '🔒 Almost there!', detail: totalHours >= 10 ? 'You have volunteered for 10+ hours!' : `You have ${totalHours} hrs. Just ${10 - totalHours} more!`, tip: '💡 Each approved registration counts as 3 hours!', progress: Math.min(totalHours, 10), total: 10, unit: 'hours' } },
        { icon: '🌍', name: 'Community Hero', desc: '5+ communities', earned: false, popup: { title: '🌍 Community Hero', color: '#9C27B0', msg: '🔒 Keep going!', detail: 'Awarded to volunteers who help in 5+ communities.', tip: '💡 Register in more locations to unlock!', progress: 3, total: 5, unit: 'communities' } },
    ];

    const impactDetails = {
        hours: { title: '⏱ Hours Breakdown', color: '#2e7d32', content: (<div>{approvedRegs.length === 0 ? <p style={{color:'#777',textAlign:'center'}}>No approved registrations yet!</p> : approvedRegs.map((r,i)=>(<div key={i} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:`1px solid ${darkMode?'#333':'#f0f0f0'}`}}><span style={{fontSize:'13px',color:textColor}}>✅ {r.oppTitle}</span><span style={{fontWeight:'bold',color:'#2e7d32'}}>3 hrs</span></div>))}<div style={{display:'flex',justifyContent:'space-between',padding:'8px 0',fontWeight:'bold'}}><span style={{color:textColor}}>Total</span><span style={{color:'#2e7d32'}}>{totalHours} hrs</span></div></div>) },
        opportunities: { title: '📋 My Opportunities', color: '#2196F3', content: (<div>{activeRegs.length === 0 ? <p style={{color:'#777',textAlign:'center'}}>No active registrations yet!</p> : activeRegs.map((r,i)=>(<div key={i} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'8px 0',borderBottom:`1px solid ${darkMode?'#333':'#f0f0f0'}`}}><div><p style={{margin:0,fontWeight:'bold',fontSize:'13px',color:textColor}}>{r.oppTitle}</p><p style={{margin:0,fontSize:'12px',color:subTextColor}}>📍 {r.location} | 📅 {r.date}</p></div><span style={{fontSize:'11px',fontWeight:'bold',padding:'3px 8px',borderRadius:'10px',backgroundColor:r.status==='APPROVED'?'#e8f5e9':r.status==='PENDING'?'#e3f2fd':'#ffebee',color:r.status==='APPROVED'?'#2e7d32':r.status==='PENDING'?'#1565c0':'#c62828'}}>{r.status}</span></div>))}</div>) },
        helped: { title: '❤️ People Helped', color: '#FF9800', content: (<div><div style={{textAlign:'center',padding:'10px 0 15px'}}><div style={{fontSize:'40px'}}>🌍</div><h3 style={{color:'#FF9800',margin:'8px 0 4px'}}>47 People Helped!</h3></div>{[{event:'Beach Cleanup',people:20,icon:'🏖️'},{event:'Food Bank Volunteer',people:22,icon:'🍎'},{event:'Tree Planting Drive',people:5,icon:'🌳'}].map((r,i)=>(<div key={i} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:`1px solid ${darkMode?'#333':'#f0f0f0'}`}}><span style={{fontSize:'13px',color:textColor}}>{r.icon} {r.event}</span><span style={{fontWeight:'bold',color:'#FF9800'}}>{r.people} people</span></div>))}<div style={{display:'flex',justifyContent:'space-between',padding:'8px 0',fontWeight:'bold'}}><span style={{color:textColor}}>Total</span><span style={{color:'#FF9800'}}>47 people</span></div></div>) },
        communities: { title: '🏘️ Communities', color: '#9C27B0', content: (<div><div style={{textAlign:'center',padding:'10px 0 15px'}}><div style={{fontSize:'40px'}}>🏘️</div><h3 style={{color:'#9C27B0',margin:'8px 0 4px'}}>3 Communities!</h3></div>{[{city:'Boston',events:2,icon:'🏙️'},{city:'Cambridge',events:1,icon:'🎓'},{city:'Newton',events:1,icon:'🌳'}].map((r,i)=>(<div key={i} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:`1px solid ${darkMode?'#333':'#f0f0f0'}`}}><span style={{fontSize:'13px',color:textColor}}>{r.icon} {r.city}</span><span style={{fontWeight:'bold',color:'#9C27B0'}}>{r.events} event(s)</span></div>))}</div>) },
    };

    const statusStyle = (status) => {
        const map = { PENDING:{bg:'#e3f2fd',color:'#1565c0',icon:'⏳'}, APPROVED:{bg:'#e8f5e9',color:'#2e7d32',icon:'✅'}, REJECTED:{bg:'#ffebee',color:'#c62828',icon:'❌'}, CANCELLED:{bg:'#f5f5f5',color:'#757575',icon:'🚫'} };
        return map[status] || map.PENDING;
    };

    const leaderboard = [
        { name, hours: totalHours > 0 ? totalHours + 138 : 150 },
        { name: 'Urvashi S.', hours: 120 }, { name: 'Prajwal M.', hours: 98 },
        { name: 'Tanmay R.', hours: 45 }, { name: 'Emily D.', hours: 32 },
        { name: 'John K.', hours: 21 }, { name: 'Daniel P.', hours: 14 },
    ].sort((a,b) => b.hours - a.hours).map((v,i) => ({ rank:i+1, name:v.name, hours:v.hours, badge:i===0?'🥇':i===1?'🥈':i===2?'🥉':'' }));

    const impactStats = [
        { key:'hours', value:totalHours, label:'Hours', color:'#2e7d32' },
        { key:'opportunities', value:activeRegs.length, label:'Opportunities', color:'#2196F3' },
        { key:'helped', value:47, label:'People Helped', color:'#FF9800' },
        { key:'communities', value:3, label:'Communities', color:'#9C27B0' },
    ];

    const selectedOppDetails = selectedRec ? ALL_OPPORTUNITIES.find(o => o.id === selectedRec.id) : null;
    const isAlreadyRegistered = selectedRec ? myRegistrations.some(r => r.oppTitle === selectedRec.title) : false;
    const categoryColor = { Environment:'#4CAF50', Education:'#2196F3', Community:'#FF9800', Healthcare:'#e91e63', Animals:'#9C27B0' };

    const decidedRegs = myRegistrations.filter(r => r.status === 'APPROVED' || r.status === 'REJECTED');

    return (
        <div style={{ backgroundColor: bg, minHeight: '100vh' }}>

            {/* Badge Modal */}
            {selectedBadge && (
                <div style={{ position:'fixed', top:0, left:0, right:0, bottom:0, backgroundColor:'rgba(0,0,0,0.5)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center' }} onClick={() => setSelectedBadge(null)}>
                    <div style={{ position:'relative', backgroundColor: cardBg, borderRadius:'16px', padding:'25px', maxWidth:'380px', width:'90%', boxShadow:'0 8px 30px rgba(0,0,0,0.2)', borderTop:`4px solid ${selectedBadge.popup.color}` }} onClick={e => e.stopPropagation()}>
                        <div style={{ textAlign: 'center', marginBottom: '15px' }}>
                            <div style={{ fontSize: '50px' }}>{selectedBadge.icon}</div>
                            <h3 style={{ margin: '10px 0 5px', color: selectedBadge.popup.color }}>{selectedBadge.popup.title}</h3>
                            <p style={{ margin: 0, fontWeight: 'bold', color: textColor }}>{selectedBadge.popup.msg}</p>
                        </div>
                        <p style={{ color: subTextColor, fontSize: '14px', lineHeight: '1.6', textAlign: 'center' }}>{selectedBadge.popup.detail}</p>
                        {!selectedBadge.earned && selectedBadge.popup.progress !== undefined && (
                            <div style={{ margin: '15px 0' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                                    <span style={{ fontSize: '13px', color: subTextColor }}>Your progress</span>
                                    <span style={{ fontSize: '13px', fontWeight: 'bold', color: selectedBadge.popup.color }}>{selectedBadge.popup.progress}/{selectedBadge.popup.total} {selectedBadge.popup.unit}</span>
                                </div>
                                <div style={{ height:'12px', backgroundColor: darkMode?'#333':'#e0e0e0', borderRadius:'6px', overflow:'hidden' }}>
                                    <div style={{ height:'100%', width:`${(selectedBadge.popup.progress/selectedBadge.popup.total)*100}%`, backgroundColor: selectedBadge.popup.color, borderRadius:'6px' }}/>
                                </div>
                            </div>
                        )}
                        {selectedBadge.earned && (
                            <div style={{ padding:'10px', borderRadius:'8px', textAlign:'center', margin:'10px 0', backgroundColor:`${selectedBadge.popup.color}15`, border:`1px solid ${selectedBadge.popup.color}` }}>
                                <p style={{ margin:0, color:selectedBadge.popup.color, fontWeight:'bold', fontSize:'13px' }}>✅ Badge Earned!</p>
                            </div>
                        )}
                        <div style={{ backgroundColor: darkMode?'#2a2a2a':'#f9f9f9', borderRadius:'8px', padding:'10px', margin:'10px 0' }}>
                            <p style={{ margin:0, fontSize:'12px', color:subTextColor }}>{selectedBadge.popup.tip}</p>
                        </div>
                        <button onClick={() => setSelectedBadge(null)} style={{ width:'100%', padding:'12px', backgroundColor:'#2e7d32', color:'white', border:'none', borderRadius:'8px', cursor:'pointer', fontWeight:'bold', fontSize:'14px' }}>Close</button>
                    </div>
                </div>
            )}

            {/* AI Recommendation Modal */}
            {selectedRec && selectedOppDetails && (
                <div style={{ position:'fixed', top:0, left:0, right:0, bottom:0, backgroundColor:'rgba(0,0,0,0.5)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center' }} onClick={() => setSelectedRec(null)}>
                    <div style={{ position:'relative', backgroundColor: cardBg, borderRadius:'16px', padding:'25px', maxWidth:'420px', width:'90%', boxShadow:'0 8px 30px rgba(0,0,0,0.2)', borderTop:`4px solid ${categoryColor[selectedOppDetails.category] || '#4CAF50'}` }} onClick={e => e.stopPropagation()}>
                        <button onClick={() => setSelectedRec(null)} style={{ position:'absolute', top:'14px', right:'16px', background:'none', border:'none', fontSize:'20px', cursor:'pointer', color:subTextColor }}>✕</button>
                        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'12px' }}>
                            <span style={{ fontSize:'12px', fontWeight:'bold', padding:'4px 10px', borderRadius:'12px', backgroundColor: `${categoryColor[selectedOppDetails.category]}20`, color: categoryColor[selectedOppDetails.category] }}>{selectedOppDetails.category}</span>
                            <div style={{ width:'52px', height:'52px', borderRadius:'50%', color:'white', fontWeight:'bold', fontSize:'15px', display:'flex', alignItems:'center', justifyContent:'center', backgroundColor: selectedRec.match >= 90 ? '#4CAF50' : selectedRec.match >= 80 ? '#FF9800' : '#2196F3' }}>{selectedRec.match}%</div>
                        </div>
                        <h2 style={{ margin:'0 0 6px', fontSize:'20px', color:textColor }}>{selectedOppDetails.title}</h2>
                        <p style={{ margin:'0 0 16px', color:subTextColor, fontSize:'14px' }}>📍 {selectedOppDetails.location} &nbsp;·&nbsp; 📅 {selectedOppDetails.date}</p>
                        <div style={{ backgroundColor: darkMode?'#2a2a2a':'#f9f9f9', borderRadius:'10px', padding:'14px', marginBottom:'14px' }}>
                            <p style={{ margin:0, color:textColor, fontSize:'14px', lineHeight:'1.6' }}>{selectedOppDetails.desc}</p>
                        </div>
                        <div style={{ display:'flex', gap:'12px', marginBottom:'14px' }}>
                            <div style={{ flex:1, backgroundColor:'#e8f5e9', borderRadius:'10px', padding:'12px', textAlign:'center' }}>
                                <p style={{ margin:0, fontSize:'22px', fontWeight:'bold', color:'#2e7d32' }}>{selectedOppDetails.slots}</p>
                                <p style={{ margin:0, fontSize:'12px', color:'#555' }}>Slots Left</p>
                            </div>
                            <div style={{ flex:1, backgroundColor:'#e3f2fd', borderRadius:'10px', padding:'12px', textAlign:'center' }}>
                                <p style={{ margin:0, fontSize:'22px', fontWeight:'bold', color:'#1565c0' }}>{selectedOppDetails.total}</p>
                                <p style={{ margin:0, fontSize:'12px', color:'#555' }}>Total Spots</p>
                            </div>
                        </div>
                        <p style={{ margin:'0 0 8px', fontWeight:'bold', fontSize:'13px', color:subTextColor }}>🛠 Skills Needed</p>
                        <div style={{ display:'flex', gap:'6px', flexWrap:'wrap', marginBottom:'18px' }}>
                            {selectedOppDetails.skills.map((s,i) => <span key={i} style={{ padding:'3px 10px', backgroundColor: darkMode?'#1a3a5c':'#e3f2fd', color: darkMode?'#90caf9':'#1565c0', borderRadius:'10px', fontSize:'11px' }}>{s}</span>)}
                        </div>
                        {selectedOppDetails.slots === 0 ? (
                            <div style={{ textAlign:'center', padding:'12px', backgroundColor:'#ffebee', borderRadius:'8px', color:'#c62828', fontWeight:'bold', fontSize:'14px' }}>❌ No slots available</div>
                        ) : isAlreadyRegistered ? (
                            <div style={{ textAlign:'center', padding:'12px', backgroundColor:'#e8f5e9', borderRadius:'8px', color:'#2e7d32', fontWeight:'bold', fontSize:'14px' }}>✅ Already Registered</div>
                        ) : (
                            <button onClick={() => handleRegister(selectedOppDetails)} style={{ width:'100%', padding:'12px', backgroundColor:'#2e7d32', color:'white', border:'none', borderRadius:'8px', cursor:'pointer', fontWeight:'bold', fontSize:'14px' }}>🚀 Register Now</button>
                        )}
                    </div>
                </div>
            )}

            <Navbar />

            <div style={{ padding: '20px' }}>
                {/* Welcome + Impact Stats */}
                <div style={{ backgroundColor: cardBg, borderRadius:'12px', padding:'20px', marginBottom:'15px', boxShadow:'0 2px 10px rgba(0,0,0,0.08)', display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'15px' }}>
                    <div>
                        <h2 style={{ margin:'0 0 5px', color: darkMode ? '#4CAF50' : '#2e7d32' }}>Welcome back, {name}! 👋</h2>
                        <p style={{ margin:'0 0 5px', color: subTextColor }}>Keep up the great work!</p>
                        <p style={{ margin:0, fontSize:'11px', color: darkMode?'#666':'#999' }}>Click any stat to see details • Auto-refreshes every 2s</p>
                    </div>
                    <div style={{ display:'flex', gap:'10px', flexWrap:'wrap' }}>
                        {impactStats.map((s,i) => (
                            <div key={i} onClick={() => setActiveImpact(activeImpact === s.key ? null : s.key)}
                                 style={{ textAlign:'center', minWidth:'70px', cursor:'pointer',
                                     border: activeImpact === s.key ? `2px solid ${s.color}` : '2px solid transparent',
                                     borderRadius:'8px', padding:'8px 12px',
                                     backgroundColor: activeImpact === s.key ? `${s.color}15` : 'transparent', transition:'all 0.2s' }}>
                                <h2 style={{ margin:0, color:s.color }}>{s.value}</h2>
                                <p style={{ margin:0, fontSize:'12px', color:subTextColor }}>{s.label}</p>
                                <p style={{ margin:'3px 0 0', fontSize:'10px', color:s.color }}>{activeImpact === s.key ? '▲ hide' : '▼ details'}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {activeImpact && impactDetails[activeImpact] && (
                    <div style={{ backgroundColor: cardBg, borderRadius:'12px', padding:'20px', marginBottom:'15px', boxShadow:'0 2px 10px rgba(0,0,0,0.08)', borderTop:`4px solid ${impactDetails[activeImpact].color}` }}>
                        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'15px' }}>
                            <h4 style={{ margin:0, color:impactDetails[activeImpact].color }}>{impactDetails[activeImpact].title}</h4>
                            <button onClick={() => setActiveImpact(null)} style={{ background:'none', border:'none', fontSize:'16px', cursor:'pointer', color:subTextColor }}>✕</button>
                        </div>
                        {impactDetails[activeImpact].content}
                    </div>
                )}

                {/* Progress */}
                <div style={{ backgroundColor: cardBg, borderRadius:'12px', padding:'20px', marginBottom:'15px', boxShadow:'0 2px 10px rgba(0,0,0,0.08)' }}>
                    <h3 style={{ margin:'0 0 10px', color:textColor }}>🎯 Goal Progress</h3>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'5px' }}>
                        <span style={{ fontSize:'13px', color:subTextColor }}>{totalHours} / {goalHours} hours</span>
                        <span style={{ fontSize:'13px', color:'#2e7d32', fontWeight:'bold' }}>{progress}%</span>
                    </div>
                    <div style={{ height:'12px', backgroundColor: darkMode?'#333':'#e0e0e0', borderRadius:'6px', overflow:'hidden' }}>
                        <div style={{ height:'100%', width:`${progress}%`, backgroundColor:'#4CAF50', borderRadius:'6px', transition:'width 0.5s' }}/>
                    </div>
                    <p style={{ fontSize:'12px', color:subTextColor, marginTop:'8px' }}>
                        {totalHours === 0 ? 'Get your registrations approved to start tracking hours!' : goalHours - totalHours > 0 ? `${goalHours - totalHours} more hours to reach your monthly goal!` : '🎉 Monthly goal reached!'}
                    </p>
                </div>

                {/* Badges */}
                <div style={{ backgroundColor: cardBg, borderRadius:'12px', padding:'20px', marginBottom:'15px', boxShadow:'0 2px 10px rgba(0,0,0,0.08)' }}>
                    <h3 style={{ margin:'0 0 5px', color:textColor }}>🏆 Badges & Achievements</h3>
                    <p style={{ margin:'0 0 15px', fontSize:'12px', color:subTextColor }}>Click any badge to see details</p>
                    <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(100px, 1fr))', gap:'12px' }}>
                        {badges.map((b,i) => (
                            <div key={i} onClick={() => setSelectedBadge(b)}
                                 style={{ textAlign:'center', padding:'12px', borderRadius:'12px', backgroundColor: darkMode?'#2a2a2a':'#f9f9f9', opacity:b.earned?1:0.5, border:b.earned?'2px solid #4CAF50':'2px solid #ddd', cursor:'pointer', transition:'all 0.2s' }}
                                 onMouseEnter={e => e.currentTarget.style.transform='scale(1.05)'}
                                 onMouseLeave={e => e.currentTarget.style.transform='scale(1)'}>
                                <div style={{ fontSize:'28px' }}>{b.icon}</div>
                                <p style={{ margin:'5px 0 2px', fontWeight:'bold', fontSize:'12px', color:textColor }}>{b.name}</p>
                                <p style={{ margin:0, fontSize:'11px', color:subTextColor }}>{b.desc}</p>
                                {b.earned
                                    ? <span style={{ display:'inline-block', marginTop:'4px', fontSize:'10px', backgroundColor:'#e8f5e9', color:'#2e7d32', padding:'2px 6px', borderRadius:'10px' }}>Earned ✓</span>
                                    : <span style={{ display:'inline-block', marginTop:'4px', fontSize:'10px', backgroundColor: darkMode?'#333':'#f5f5f5', color:'#9e9e9e', padding:'2px 6px', borderRadius:'10px' }}>🔒 Locked</span>}
                            </div>
                        ))}
                    </div>
                </div>

                {/* My Registrations */}
                <div style={{ backgroundColor: cardBg, borderRadius:'12px', padding:'20px', marginBottom:'15px', boxShadow:'0 2px 10px rgba(0,0,0,0.08)' }}>
                    <h3 style={{ margin:'0 0 15px', color:textColor }}>📋 My Registrations</h3>
                    {myRegistrations.length === 0 ? (
                        <div style={{ textAlign:'center', padding:'20px', color:subTextColor }}>
                            <p>No registrations yet!</p>
                            <a href="/opportunities" style={{ color:'#4CAF50', fontWeight:'bold' }}>Browse Opportunities →</a>
                        </div>
                    ) : myRegistrations.map((r,i) => {
                        const ss = statusStyle(r.status);
                        return (
                            <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'12px', borderRadius:'8px', marginBottom:'8px', backgroundColor: darkMode?'#2a2a2a':'#f9f9f9', gap:'10px' }}>
                                <div style={{ flex:1 }}>
                                    <h4 style={{ margin:'0 0 4px', color:textColor }}>{r.oppTitle}</h4>
                                    <p style={{ margin:0, fontSize:'13px', color:subTextColor }}>📍 {r.location} | 📅 {r.date}</p>
                                    <p style={{ margin:'3px 0 0', fontSize:'12px', color:subTextColor }}>Registered: {r.registeredAt}</p>
                                    {r.decidedBy && <p style={{ margin:'2px 0 0', fontSize:'11px', color:'#4CAF50' }}>Decided by: {r.decidedBy}</p>}
                                </div>
                                <div style={{ padding:'6px 12px', borderRadius:'20px', backgroundColor:ss.bg }}>
                                    <p style={{ margin:0, fontSize:'12px', fontWeight:'bold', color:ss.color }}>{ss.icon} {r.status}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* ── RATE THE ADMIN ── */}
                {decidedRegs.length > 0 && (
                    <div style={{ backgroundColor: cardBg, borderRadius:'12px', padding:'20px', marginBottom:'15px', boxShadow:'0 2px 10px rgba(0,0,0,0.08)', borderTop:'4px solid #b71c1c' }}>
                        <h3 style={{ margin:'0 0 5px', color:textColor }}>⭐ Rate the Admin</h3>
                        <p style={{ margin:'0 0 15px', fontSize:'13px', color:subTextColor }}>Your registration was reviewed — share your experience with the admin!</p>

                        {adminRatingSubmitted ? (
                            <div style={{ textAlign:'center', padding:'20px' }}>
                                <div style={{ fontSize:'48px' }}>🎉</div>
                                <h3 style={{ color:'#4CAF50' }}>Thank you for your feedback!</h3>
                                <p style={{ color:subTextColor, fontSize:'13px' }}>Your rating helps improve the admin team.</p>
                            </div>
                        ) : (
                            <>
                                {/* Select Admin */}
                                <div style={{ marginBottom:'12px' }}>
                                    <label style={{ fontSize:'13px', fontWeight:'bold', color:subTextColor, display:'block', marginBottom:'6px' }}>Select Admin</label>
                                    <select value={adminRatingTarget} onChange={e => setAdminRatingTarget(e.target.value)}
                                            style={{ width:'100%', padding:'10px 12px', borderRadius:'8px', border:`1px solid ${darkMode?'#444':'#ddd'}`, fontSize:'14px', backgroundColor: darkMode?'#2a2a2a':'white', color:textColor, boxSizing:'border-box' }}>
                                        <option value="">Choose admin...</option>
                                        {admins.map(a => <option key={a.id} value={a.name}>{a.name} ({a.role})</option>)}
                                    </select>
                                </div>

                                {/* Star Rating */}
                                <div style={{ marginBottom:'12px' }}>
                                    <label style={{ fontSize:'13px', fontWeight:'bold', color:subTextColor, display:'block', marginBottom:'6px' }}>Your Rating</label>
                                    <div style={{ display:'flex', gap:'8px', alignItems:'center' }}>
                                        {[1,2,3,4,5].map(star => (
                                            <span key={star}
                                                  onMouseEnter={() => setAdminRatingHover(star)}
                                                  onMouseLeave={() => setAdminRatingHover(0)}
                                                  onClick={() => setAdminRating(star)}
                                                  style={{ fontSize:'36px', cursor:'pointer',
                                                      filter: star <= (adminRatingHover || adminRating) ? 'none' : 'grayscale(100%)',
                                                      transition:'transform 0.1s',
                                                      transform: star <= (adminRatingHover || adminRating) ? 'scale(1.2)' : 'scale(1)' }}>⭐</span>
                                        ))}
                                        {adminRating > 0 && (
                                            <span style={{ color:'#FF9800', fontWeight:'bold', fontSize:'14px' }}>
                                                {['','Poor','Fair','Good','Very Good','Excellent'][adminRating]}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Comment */}
                                <div style={{ marginBottom:'15px' }}>
                                    <label style={{ fontSize:'13px', fontWeight:'bold', color:subTextColor, display:'block', marginBottom:'6px' }}>Comment (optional)</label>
                                    <textarea
                                        placeholder="Share your experience with this admin..."
                                        value={adminRatingComment}
                                        onChange={e => setAdminRatingComment(e.target.value)}
                                        style={{ width:'100%', padding:'10px 12px', borderRadius:'8px', border:`1px solid ${darkMode?'#444':'#ddd'}`, fontSize:'13px', height:'80px', resize:'vertical', boxSizing:'border-box', backgroundColor: darkMode?'#2a2a2a':'white', color:textColor }}
                                    />
                                </div>

                                <button onClick={submitAdminRating}
                                        style={{ width:'100%', padding:'12px', backgroundColor:'#b71c1c', color:'white', border:'none', borderRadius:'8px', cursor:'pointer', fontWeight:'bold', fontSize:'15px' }}>
                                    ⭐ Submit Rating
                                </button>
                            </>
                        )}
                    </div>
                )}

                {/* AI Recommendations */}
                <div style={{ backgroundColor: cardBg, borderRadius:'12px', padding:'20px', marginBottom:'15px', boxShadow:'0 2px 10px rgba(0,0,0,0.08)' }}>
                    <h3 style={{ margin:'0 0 5px', color:textColor }}>🤖 AI Recommendations</h3>
                    <p style={{ margin:'0 0 15px', fontSize:'13px', color:subTextColor }}>Based on your skills — click a card for details</p>
                    {recommended.map(r => (
                        <div key={r.id} onClick={() => setSelectedRec(r)}
                             style={{ display:'flex', alignItems:'center', gap:'15px', padding:'12px', borderRadius:'8px', marginBottom:'8px', backgroundColor: darkMode?'#2a2a2a':'#f9f9f9', cursor:'pointer', transition:'all 0.2s' }}
                             onMouseEnter={e => { e.currentTarget.style.backgroundColor = darkMode?'#1a3a2a':'#e8f5e9'; e.currentTarget.style.transform='translateX(4px)'; }}
                             onMouseLeave={e => { e.currentTarget.style.backgroundColor = darkMode?'#2a2a2a':'#f9f9f9'; e.currentTarget.style.transform='translateX(0)'; }}>
                            <div style={{ flex:1 }}>
                                <h4 style={{ margin:'0 0 4px', color:textColor }}>{r.title}</h4>
                                <p style={{ margin:'0 0 6px', fontSize:'13px', color:subTextColor }}>📍 {r.location}</p>
                                <div style={{ display:'flex', gap:'6px', flexWrap:'wrap' }}>
                                    {r.skills.map((s,i) => <span key={i} style={{ padding:'3px 10px', backgroundColor: darkMode?'#1a3a5c':'#e3f2fd', color: darkMode?'#90caf9':'#1565c0', borderRadius:'10px', fontSize:'11px' }}>{s}</span>)}
                                </div>
                            </div>
                            <div style={{ textAlign:'center', minWidth:'60px' }}>
                                <div style={{ width:'50px', height:'50px', borderRadius:'50%', color:'white', fontWeight:'bold', fontSize:'14px', display:'flex', alignItems:'center', justifyContent:'center', backgroundColor: r.match>=90?'#4CAF50':r.match>=80?'#FF9800':'#2196F3' }}>{r.match}%</div>
                                <p style={{ margin:'4px 0 0', fontSize:'11px', color:subTextColor }}>match</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Leaderboard */}
                <div style={{ backgroundColor: cardBg, borderRadius:'12px', padding:'20px', marginBottom:'15px', boxShadow:'0 2px 10px rgba(0,0,0,0.08)' }}>
                    <h3 style={{ margin:'0 0 15px', color:textColor }}>🏅 Leaderboard</h3>
                    {leaderboard.map((v,i) => (
                        <div key={i} style={{ display:'flex', alignItems:'center', gap:'10px', padding:'10px 15px', borderRadius:'8px', marginBottom:'8px',
                            backgroundColor: v.name===name ? (darkMode?'#1a3a2a':'#e8f5e9') : (darkMode?'#2a2a2a':'white'),
                            border: v.name===name ? '2px solid #4CAF50' : `1px solid ${darkMode?'#333':'#eee'}` }}>
                            <span style={{ fontWeight:'bold', width:'30px', color:textColor }}>{v.badge || `#${v.rank}`}</span>
                            <span style={{ flex:1, color:textColor }}>{v.name} {v.name === name ? '(You)' : ''}</span>
                            <span style={{ color:'#2e7d32', fontWeight:'bold' }}>{v.hours} hrs</span>
                        </div>
                    ))}
                </div>
            </div>
            <ChatBot />
        </div>
    );
}

export default VolunteerDashboard;