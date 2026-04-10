import { useState, useEffect, useRef } from 'react';

const ALL_OPPORTUNITIES = [
    { id: 1, title: 'Beach Cleanup', location: 'Boston', date: '2026-05-10', slots: 15, total: 20, skills: ['Teamwork', 'Outdoor'], category: 'Environment', desc: 'Help clean local beaches and protect marine life' },
    { id: 2, title: 'Youth Coding Workshop', location: 'Cambridge', date: '2026-05-15', slots: 8, total: 10, skills: ['Coding', 'Teaching'], category: 'Education', desc: 'Teach coding and technology skills to youth' },
    { id: 3, title: 'Food Bank Volunteer', location: 'Boston', date: '2026-05-20', slots: 10, total: 15, skills: ['Communication', 'Teamwork'], category: 'Community', desc: 'Help distribute food to families in need' },
    { id: 4, title: 'Tree Planting Drive', location: 'Newton', date: '2026-05-25', slots: 3, total: 25, skills: ['Outdoor', 'Teamwork'], category: 'Environment', desc: 'Plant trees in local parks and green spaces' },
    { id: 5, title: 'Senior Care Visit', location: 'Cambridge', date: '2026-06-01', slots: 1, total: 8, skills: ['Empathy', 'Communication'], category: 'Healthcare', desc: 'Visit and assist senior citizens at care homes' },
    { id: 6, title: 'Animal Shelter Help', location: 'Boston', date: '2026-06-05', slots: 0, total: 15, skills: ['Animal Care', 'Teamwork'], category: 'Animals', desc: 'Help care for and socialize shelter animals' },
    { id: 7, title: 'Park Restoration Project', location: 'Roxbury', date: '2026-06-10', slots: 12, total: 20, skills: ['Outdoor', 'Teamwork'], category: 'Environment', desc: 'Restore and beautify local parks for the community' },
    { id: 8, title: 'Hospital Visit Program', location: 'Brookline', date: '2026-06-12', slots: 6, total: 8, skills: ['Empathy', 'Communication'], category: 'Healthcare', desc: 'Visit and comfort patients at local hospitals' },
    { id: 9, title: 'River Cleanup Drive', location: 'Somerville', date: '2026-06-15', slots: 18, total: 25, skills: ['Outdoor', 'Environment'], category: 'Environment', desc: 'Clean up local rivers and waterways' },
    { id: 10, title: 'Mental Health Awareness Walk', location: 'Malden', date: '2026-06-18', slots: 30, total: 50, skills: ['Communication', 'Teamwork'], category: 'Healthcare', desc: 'Raise awareness for mental health in the community' },
    { id: 11, title: 'Community Garden Setup', location: 'Quincy', date: '2026-06-20', slots: 10, total: 15, skills: ['Outdoor', 'Teamwork'], category: 'Community', desc: 'Build and maintain community gardens for local residents' },
];

function ChatBot() {
    const name = localStorage.getItem('name') || 'Volunteer';
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'assistant', content: `Hi ${name}! 👋 I'm your Community Volunteer Hub assistant. Ask me anything about opportunities, your registrations, badges, hours, or how the hub works!` }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const bottomRef = useRef(null);

    useEffect(() => {
        if (bottomRef.current) bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }, [messages, open]);

    const getUserContext = () => {
        try {
            const allRegs = JSON.parse(localStorage.getItem('registrations') || '[]');
            const myRegs = allRegs.filter(r => r.volunteerId === name);
            const approved = myRegs.filter(r => r.status === 'APPROVED');
            const pending = myRegs.filter(r => r.status === 'PENDING');
            const totalHours = approved.length * 3;
            return { myRegs, approved, pending, totalHours };
        } catch { return { myRegs: [], approved: [], pending: [], totalHours: 0 }; }
    };

    const sendMessage = async () => {
        if (!input.trim() || loading) return;
        const userMsg = input.trim();
        setInput('');
        setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
        setLoading(true);

        const { myRegs, approved, pending, totalHours } = getUserContext();

        const systemPrompt = `You are a friendly assistant for the Community Volunteer Hub, a volunteering platform in the Boston area.

USER INFO:
- Name: ${name}
- Total registrations: ${myRegs.length}
- Approved registrations: ${approved.length} (${approved.map(r => r.oppTitle).join(', ') || 'none'})
- Pending registrations: ${pending.length} (${pending.map(r => r.oppTitle).join(', ') || 'none'})
- Total hours volunteered: ${totalHours} hours
- Badges earned: ${myRegs.length >= 1 ? 'First Step, Active Volunteer' : 'None yet'}${totalHours >= 10 ? ', 10 Hours Club' : ''}

ALL AVAILABLE OPPORTUNITIES:
${ALL_OPPORTUNITIES.map(o => `- ${o.title} | ${o.location} | ${o.date} | ${o.slots} slots left | Skills: ${o.skills.join(', ')} | ${o.desc}`).join('\n')}

HOW THE HUB WORKS:
- Each approved registration = 3 volunteer hours
- Monthly goal is 20 hours
- Badges: First Step (1st registration), Active Volunteer (registered at least once), 10 Hours Club (10+ hours), Top Rated (5-star review), Community Hero (5+ communities)
- Leaderboard ranks volunteers by total hours
- Registration statuses: PENDING (waiting for admin approval), APPROVED, REJECTED, CANCELLED

Only answer questions related to the Community Volunteer Hub, volunteering opportunities, the user's progress, or general volunteering advice. Be friendly, concise, and helpful. If asked something unrelated, politely redirect back to the hub.`;

        try {
            const res = await fetch('https://api.anthropic.com/v1/messages', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': process.env.REACT_APP_ANTHROPIC_API_KEY,
                    'anthropic-version': '2023-06-01',
                    'anthropic-dangerous-direct-browser-access': 'true',
                },
                body: JSON.stringify({
                    model: 'claude-3-5-sonnet-20241022',
                    max_tokens: 1000,
                    system: systemPrompt,
                    messages: [
                        { role: 'user', content: userMsg }
                    ]
                })
            });
            const data = await res.json();
            const reply = data.content?.[0]?.text || "Sorry, I couldn't get a response. Please try again!";
            setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
        } catch {
            setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, something went wrong. Please try again!" }]);
        }
        setLoading(false);
    };

    const handleKey = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
    };

    return (
        <>
            {/* Floating Button */}
            <button onClick={() => setOpen(!open)} style={styles.fab}>
                {open ? '✕' : '💬'}
            </button>

            {/* Chat Window */}
            {open && (
                <div style={styles.window}>
                    {/* Header */}
                    <div style={styles.header}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={styles.avatar}>🌍</div>
                            <div>
                                <p style={{ margin: 0, fontWeight: 'bold', fontSize: '14px', color: 'white' }}>Hub Assistant</p>
                                <p style={{ margin: 0, fontSize: '11px', color: '#a5d6a7' }}>● Online</p>
                            </div>
                        </div>
                        <button onClick={() => setOpen(false)} style={styles.closeBtn}>✕</button>
                    </div>

                    {/* Messages */}
                    <div style={styles.messages}>
                        {messages.map((m, i) => (
                            <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start', marginBottom: '10px' }}>
                                {m.role === 'assistant' && <div style={styles.botIcon}>🌍</div>}
                                <div style={m.role === 'user' ? styles.userBubble : styles.botBubble}>
                                    {m.content}
                                </div>
                            </div>
                        ))}
                        {loading && (
                            <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: '10px' }}>
                                <div style={styles.botIcon}>🌍</div>
                                <div style={styles.botBubble}>
                                    <span style={styles.typing}>● ● ●</span>
                                </div>
                            </div>
                        )}
                        <div ref={bottomRef} />
                    </div>

                    {/* Suggested Questions */}
                    {messages.length === 1 && (
                        <div style={styles.suggestions}>
                            {['What opportunities are available?', 'How many hours do I have?', 'How do I earn badges?'].map((q, i) => (
                                <button key={i} onClick={() => setInput(q)} style={styles.suggBtn}>{q}</button>
                            ))}
                        </div>
                    )}

                    {/* Input */}
                    <div style={styles.inputArea}>
                        <input
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={handleKey}
                            placeholder="Ask me anything..."
                            style={styles.input}
                            disabled={loading}
                        />
                        <button onClick={sendMessage} disabled={loading || !input.trim()} style={styles.sendBtn}>
                            ➤
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}

const styles = {
    fab: { position: 'fixed', bottom: '24px', right: '24px', width: '56px', height: '56px', borderRadius: '50%', backgroundColor: '#2e7d32', color: 'white', fontSize: '24px', border: 'none', cursor: 'pointer', boxShadow: '0 4px 16px rgba(0,0,0,0.25)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' },
    window: { position: 'fixed', bottom: '90px', right: '24px', width: '360px', height: '500px', backgroundColor: 'white', borderRadius: '16px', boxShadow: '0 8px 32px rgba(0,0,0,0.2)', zIndex: 9999, display: 'flex', flexDirection: 'column', overflow: 'hidden' },
    header: { backgroundColor: '#2e7d32', padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
    avatar: { width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#1b5e20', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' },
    closeBtn: { background: 'none', border: 'none', color: 'white', fontSize: '18px', cursor: 'pointer' },
    messages: { flex: 1, overflowY: 'auto', padding: '14px', backgroundColor: '#f9f9f9' },
    botIcon: { width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#e8f5e9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', marginRight: '6px', flexShrink: 0, alignSelf: 'flex-end' },
    botBubble: { backgroundColor: 'white', border: '1px solid #e0e0e0', borderRadius: '16px 16px 16px 4px', padding: '10px 14px', maxWidth: '75%', fontSize: '13px', lineHeight: '1.5', color: '#333', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
    userBubble: { backgroundColor: '#2e7d32', color: 'white', borderRadius: '16px 16px 4px 16px', padding: '10px 14px', maxWidth: '75%', fontSize: '13px', lineHeight: '1.5' },
    typing: { color: '#aaa', letterSpacing: '2px', fontSize: '16px' },
    suggestions: { padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: '6px', borderTop: '1px solid #f0f0f0' },
    suggBtn: { textAlign: 'left', padding: '7px 12px', backgroundColor: '#f0f7f0', border: '1px solid #c8e6c9', borderRadius: '20px', cursor: 'pointer', fontSize: '12px', color: '#2e7d32', fontWeight: '500' },
    inputArea: { padding: '12px', borderTop: '1px solid #eee', display: 'flex', gap: '8px', backgroundColor: 'white' },
    input: { flex: 1, padding: '10px 14px', borderRadius: '24px', border: '1px solid #ddd', fontSize: '13px', outline: 'none', backgroundColor: '#f9f9f9' },
    sendBtn: { width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#2e7d32', color: 'white', border: 'none', cursor: 'pointer', fontSize: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
};

export default ChatBot;