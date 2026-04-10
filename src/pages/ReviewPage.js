import ChatBot from '../components/ChatBot';
import Navbar from '../components/Navbar';
import { useState, useEffect } from 'react';

const ALL_OPPORTUNITIES = [
    { id: 1, title: 'Beach Cleanup', location: 'Boston', date: '2026-05-10', slots: 15, total: 20, skills: ['Teamwork', 'Outdoor'], category: 'Environment', desc: 'Help clean local beaches and protect marine life' },
    { id: 2, title: 'Youth Coding Workshop', location: 'Cambridge', date: '2026-05-15', slots: 8, total: 10, skills: ['Coding', 'Teaching'], category: 'Education', desc: 'Teach coding and technology skills to youth' },
    { id: 3, title: 'Food Bank Volunteer', location: 'Boston', date: '2026-05-20', slots: 10, total: 15, skills: ['Communication', 'Teamwork'], category: 'Community', desc: 'Help distribute food to families in need' },
    { id: 4, title: 'Tree Planting Drive', location: 'Newton', date: '2026-05-25', slots: 3, total: 25, skills: ['Outdoor', 'Environment'], category: 'Environment', desc: 'Plant trees in local parks and green spaces' },
    { id: 5, title: 'Senior Care Visit', location: 'Cambridge', date: '2026-06-01', slots: 1, total: 8, skills: ['Empathy', 'Communication'], category: 'Healthcare', desc: 'Visit and assist senior citizens at care homes' },
    { id: 6, title: 'Animal Shelter Help', location: 'Boston', date: '2026-06-05', slots: 0, total: 15, skills: ['Animal Care', 'Teamwork'], category: 'Animals', desc: 'Help care for and socialize shelter animals' },
    { id: 7, title: 'Park Restoration Project', location: 'Roxbury', date: '2026-06-10', slots: 12, total: 20, skills: ['Outdoor', 'Teamwork'], category: 'Environment', desc: 'Restore and beautify local parks for the community' },
    { id: 8, title: 'Hospital Visit Program', location: 'Brookline', date: '2026-06-12', slots: 6, total: 8, skills: ['Empathy', 'Communication'], category: 'Healthcare', desc: 'Visit and comfort patients at local hospitals' },
    { id: 9, title: 'River Cleanup Drive', location: 'Somerville', date: '2026-06-15', slots: 18, total: 25, skills: ['Outdoor', 'Environment'], category: 'Environment', desc: 'Clean up local rivers and waterways' },
    { id: 10, title: 'Mental Health Awareness Walk', location: 'Malden', date: '2026-06-18', slots: 30, total: 50, skills: ['Communication', 'Teamwork'], category: 'Healthcare', desc: 'Raise awareness for mental health in the community' },
    { id: 11, title: 'Community Garden Setup', location: 'Quincy', date: '2026-06-20', slots: 10, total: 15, skills: ['Outdoor', 'Teamwork'], category: 'Community', desc: 'Build and maintain community gardens for local residents' },
];

const categoryEmoji = { Environment: '🌿', Education: '📚', Community: '🤝', Healthcare: '🏥', Animals: '🐾' };

function ReviewPage() {
    const name = localStorage.getItem('name') || 'User';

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
    const reviewItemBg = darkMode ? '#2a2a2a' : '#f9f9f9';

    const [rating, setRating] = useState(0);
    const [hover, setHover] = useState(0);
    const [comment, setComment] = useState('');
    const [selectedOpp, setSelectedOpp] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [reviews, setReviews] = useState([
        { id: 1, volunteer: 'Urvashi', opportunity: 'Beach Cleanup', rating: 5, comment: 'Amazing experience! Will volunteer again.', date: '2026-04-01' },
        { id: 2, volunteer: 'Prajwal', opportunity: 'Food Bank Volunteer', rating: 4, comment: 'Very well organized event.', date: '2026-04-02' },
        { id: 3, volunteer: 'Tanmay', opportunity: 'Tree Planting Drive', rating: 5, comment: 'Loved contributing to the environment!', date: '2026-04-03' },
    ]);

    const selectedOppObj = ALL_OPPORTUNITIES.find(o => o.title === selectedOpp);

    const handleSubmit = () => {
        if (!selectedOpp) { alert('Please select an opportunity!'); return; }
        if (rating === 0) { alert('Please select a rating!'); return; }
        if (!comment.trim()) { alert('Please write a comment!'); return; }
        setLoading(true);
        setTimeout(() => {
            setReviews(prev => [...prev, {
                id: prev.length + 1, volunteer: name, opportunity: selectedOpp,
                rating, comment, date: new Date().toISOString().split('T')[0]
            }]);
            setLoading(false);
            setSubmitted(true);
        }, 1000);
    };

    const resetForm = () => { setRating(0); setComment(''); setSelectedOpp(''); setSubmitted(false); };

    const inputStyle = { width: '100%', padding: '12px', borderRadius: '8px', border: `1px solid ${inputBorder}`, fontSize: '14px', boxSizing: 'border-box', marginBottom: '10px', backgroundColor: inputBg, color: textColor };

    return (
        <div style={{ backgroundColor: bg, minHeight: '100vh' }}>
            <Navbar />

            <div style={{ padding: '20px', maxWidth: '700px', margin: '0 auto' }}>
                <div style={{ backgroundColor: cardBg, borderRadius: '12px', padding: '20px', marginBottom: '20px', boxShadow: '0 2px 10px rgba(0,0,0,0.08)' }}>
                    <h3 style={{ margin: '0 0 20px', color: textColor }}>⭐ Submit a Review</h3>

                    {submitted ? (
                        <div style={{ textAlign: 'center', padding: '20px' }}>
                            <div style={{ fontSize: '60px' }}>🎉</div>
                            <h3 style={{ color: '#4CAF50' }}>Thank you for your review!</h3>
                            <p style={{ color: subText }}>Your feedback helps improve our community.</p>
                            <button onClick={resetForm} style={{ width: '100%', padding: '12px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold' }}>Write Another Review</button>
                        </div>
                    ) : (
                        <>
                            <select value={selectedOpp} onChange={e => setSelectedOpp(e.target.value)} style={inputStyle}>
                                <option value="">Select Opportunity...</option>
                                {ALL_OPPORTUNITIES.map(o => (
                                    <option key={o.id} value={o.title}>{categoryEmoji[o.category] || '📌'} {o.title}</option>
                                ))}
                            </select>

                            {selectedOppObj && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', backgroundColor: darkMode ? '#1a3a2a' : '#f0f7f0', border: `1px solid ${darkMode ? '#2e7d32' : '#c8e6c9'}`, borderRadius: '8px', padding: '12px', marginBottom: '12px' }}>
                                    <span style={{ display: 'inline-block', backgroundColor: '#e8f5e9', color: '#2e7d32', borderRadius: '12px', padding: '2px 8px', fontSize: '11px', fontWeight: 'bold', width: 'fit-content' }}>{selectedOppObj.category}</span>
                                    <span style={{ fontSize: '13px', color: textColor }}>{selectedOppObj.desc}</span>
                                    <span style={{ fontSize: '12px', color: subText, marginTop: '4px' }}>📍 {selectedOppObj.location} &nbsp;·&nbsp; 📅 {selectedOppObj.date}</span>
                                </div>
                            )}

                            <p style={{ margin: '15px 0 8px', fontWeight: 'bold', color: textColor }}>Your Rating:</p>
                            <div style={{ display: 'flex', gap: '8px', marginBottom: '15px', alignItems: 'center' }}>
                                {[1,2,3,4,5].map(star => (
                                    <span key={star}
                                          onMouseEnter={() => setHover(star)} onMouseLeave={() => setHover(0)}
                                          onClick={() => setRating(star)}
                                          style={{ fontSize: '36px', cursor: 'pointer',
                                              filter: star <= (hover || rating) ? 'none' : 'grayscale(100%)',
                                              transition: 'transform 0.1s',
                                              transform: star <= (hover || rating) ? 'scale(1.2)' : 'scale(1)' }}>⭐</span>
                                ))}
                                {rating > 0 && <span style={{ color: '#FF9800', fontWeight: 'bold' }}>{['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][rating]}</span>}
                            </div>

                            <textarea placeholder="Share your experience..." value={comment}
                                      onChange={e => setComment(e.target.value)}
                                      style={{ ...inputStyle, height: '100px', resize: 'vertical' }} />

                            <button onClick={handleSubmit} style={{ width: '100%', padding: '12px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold' }} disabled={loading}>
                                {loading ? '⏳ Submitting...' : '🚀 Submit Review'}
                            </button>
                        </>
                    )}
                </div>

                <div style={{ backgroundColor: cardBg, borderRadius: '12px', padding: '20px', marginBottom: '20px', boxShadow: '0 2px 10px rgba(0,0,0,0.08)' }}>
                    <h3 style={{ margin: '0 0 15px', color: textColor }}>💬 Community Reviews</h3>
                    {reviews.map(r => {
                        const opp = ALL_OPPORTUNITIES.find(o => o.title === r.opportunity);
                        return (
                            <div key={r.id} style={{ padding: '15px', borderRadius: '8px', backgroundColor: reviewItemBg, marginBottom: '10px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <div>
                                        <b style={{ color: textColor }}>{r.volunteer}</b>
                                        <span style={{ color: subText, fontSize: '12px', marginLeft: '8px' }}>{r.opportunity}</span>
                                        {opp && <span style={{ display: 'inline-block', backgroundColor: '#e8f5e9', color: '#2e7d32', borderRadius: '12px', padding: '2px 8px', fontSize: '10px', fontWeight: 'bold', marginLeft: '6px' }}>{opp.category}</span>}
                                    </div>
                                    <span style={{ color: subText, fontSize: '12px' }}>{r.date}</span>
                                </div>
                                <div style={{ margin: '6px 0' }}>{'⭐'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</div>
                                <p style={{ margin: 0, color: textColor, fontSize: '14px' }}>{r.comment}</p>
                            </div>
                        );
                    })}
                </div>
            </div>
            <ChatBot />
        </div>
    );
}

export default ReviewPage;