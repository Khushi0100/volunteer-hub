import { useState } from 'react';

const seedKhushi = () => {
    try {
        const all = JSON.parse(localStorage.getItem('allVolunteers') || '[]');
        const exists = all.find(v => v.email === 'shinde.kh@northeastern.edu');
        if (!exists) {
            all.push({ name: 'Khushi', email: 'shinde.kh@northeastern.edu', role: 'VOLUNTEER', skills: 'Coding, Teaching, Teamwork', availability: 'Weekends', joinedAt: '07/04/2026' });
            localStorage.setItem('allVolunteers', JSON.stringify(all));
        } else if (exists.name !== 'Khushi') {
            const fixed = all.map(v => v.email === 'shinde.kh@northeastern.edu' ? { ...v, name: 'Khushi' } : v);
            localStorage.setItem('allVolunteers', JSON.stringify(fixed));
        }
        if (localStorage.getItem('email') === 'shinde.kh@northeastern.edu') {
            localStorage.setItem('name', 'Khushi');
        }
    } catch {}
};

const getFirstName = (email) => {
    const prefix = email.split('@')[0];
    const firstName = prefix.split('.')[0];
    return firstName.charAt(0).toUpperCase() + firstName.slice(1).toLowerCase();
};

function LoginPage() {
    seedKhushi();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = () => {
        setError('');
        if (!email || !password) { setError('⚠️ Please enter both email and password!'); return; }
        if (!email.includes('@')) { setError('⚠️ Please enter a valid email address!'); return; }
        if (password.length < 4) { setError('⚠️ Password must be at least 4 characters!'); return; }

        setLoading(true);
        setTimeout(() => {
            setLoading(false);

            // ✅ Anyone with @hub.com email = Admin
            if (email.endsWith('@hub.com')) {
                const adminName = getFirstName(email);
                localStorage.setItem('role', 'ADMIN');
                localStorage.setItem('name', adminName);
                localStorage.setItem('email', email);
                window.location.href = '/admin';
                return;
            }

            // ✅ Check if registered volunteer with real name
            const allVolunteers = JSON.parse(localStorage.getItem('allVolunteers') || '[]');
            const found = allVolunteers.find(v => v.email === email);

            if (found) {
                localStorage.setItem('role', 'VOLUNTEER');
                localStorage.setItem('name', found.name);
                localStorage.setItem('email', email);
            } else {
                const firstName = getFirstName(email);
                localStorage.setItem('role', 'VOLUNTEER');
                localStorage.setItem('name', firstName);
                localStorage.setItem('email', email);

                allVolunteers.push({
                    name: firstName,
                    email,
                    role: 'VOLUNTEER',
                    skills: '',
                    availability: '',
                    joinedAt: new Date().toLocaleDateString()
                });
                localStorage.setItem('allVolunteers', JSON.stringify(allVolunteers));
            }

            window.location.href = '/dashboard';
        }, 1000);
    };

    const handleKeyPress = (e) => { if (e.key === 'Enter') handleLogin(); };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <div style={{ fontSize: '48px', textAlign: 'center' }}>🌍</div>
                <h2 style={styles.title}>Community Volunteer Hub</h2>
                <h3 style={styles.subtitle}>Welcome Back!</h3>

                {error && <div style={styles.errorBox}>{error}</div>}

                <div style={styles.inputGroup}>
                    <label style={styles.label}>Email</label>
                    <input placeholder="Enter your email" value={email}
                           onChange={e => { setEmail(e.target.value); setError(''); }}
                           onKeyPress={handleKeyPress} style={styles.input} type="email" />
                </div>

                <div style={styles.inputGroup}>
                    <label style={styles.label}>Password</label>
                    <input placeholder="Enter your password" type="password"
                           value={password}
                           onChange={e => { setPassword(e.target.value); setError(''); }}
                           onKeyPress={handleKeyPress} style={styles.input} />
                </div>

                <button onClick={handleLogin}
                        style={{ ...styles.button, opacity: loading ? 0.7 : 1 }}
                        disabled={loading}>
                    {loading ? '⏳ Logging in...' : '🚀 Login'}
                </button>

                <p style={{ marginTop: '15px', textAlign: 'center', color: '#555' }}>
                    Don't have an account?{' '}
                    <a href="/register" style={{ color: '#4CAF50', fontWeight: 'bold' }}>Register here</a>
                </p>

                <div style={styles.hintBox}>
                    <p style={{ margin: '0 0 5px', fontWeight: 'bold', fontSize: '12px', color: '#333' }}>🔑 Demo Credentials:</p>
                    <p style={{ margin: '2px 0', fontSize: '12px', color: '#555' }}>👤 Volunteer: any email + any password (4+ chars)</p>
                    <p style={{ margin: '2px 0', fontSize: '12px', color: '#555' }}>🛠️ Admin: <strong>anyone@hub.com</strong> / any password</p>
                    <p style={{ margin: '2px 0', fontSize: '12px', color: '#555' }}>💡 Register first to use your real full name!</p>
                </div>
            </div>
        </div>
    );
}

const styles = {
    container: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f0f4f8' },
    card: { backgroundColor: 'white', padding: '40px', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', display: 'flex', flexDirection: 'column', alignItems: 'center', width: '360px' },
    title: { color: '#2e7d32', marginBottom: '5px', textAlign: 'center', fontSize: '20px' },
    subtitle: { color: '#777', marginBottom: '20px', fontWeight: 'normal' },
    errorBox: { width: '100%', padding: '10px 15px', backgroundColor: '#ffebee', color: '#c62828', borderRadius: '8px', marginBottom: '15px', fontSize: '13px', boxSizing: 'border-box', border: '1px solid #ffcdd2' },
    inputGroup: { width: '100%', marginBottom: '12px' },
    label: { fontSize: '13px', fontWeight: 'bold', color: '#555', marginBottom: '5px', display: 'block' },
    input: { padding: '12px', width: '100%', borderRadius: '8px', border: '1px solid #ddd', fontSize: '14px', boxSizing: 'border-box', outline: 'none' },
    button: { marginTop: '5px', padding: '12px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '16px', width: '100%', fontWeight: 'bold' },
    hintBox: { marginTop: '15px', padding: '12px 15px', backgroundColor: '#f9f9f9', borderRadius: '8px', border: '1px solid #eee', width: '100%', boxSizing: 'border-box' }
};

export default LoginPage;