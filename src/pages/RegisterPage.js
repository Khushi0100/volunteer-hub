import { useState } from 'react';

function RegisterPage() {
    const [form, setForm] = useState({
        name: '', email: '', password: '',
        confirmPassword: '', role: 'VOLUNTEER',
        skills: '', availability: ''
    });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const validate = () => {
        const e = {};
        if (!form.name) e.name = 'Name is required';
        if (!form.email) e.email = 'Email is required';
        else if (!form.email.includes('@')) e.email = 'Invalid email format';
        if (!form.password) e.password = 'Password is required';
        else if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
        if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
        if (!form.skills) e.skills = 'Please enter at least one skill';
        return e;
    };

    const handleRegister = () => {
        const e = validate();
        if (Object.keys(e).length > 0) { setErrors(e); return; }
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            setSuccess(true);
            setTimeout(() => window.location.href = '/', 2000);
        }, 1500);
    };

    const update = (field, val) => {
        setForm({ ...form, [field]: val });
        setErrors({ ...errors, [field]: '' });
    };

    if (success) return (
        <div style={styles.container}>
            <div style={styles.card}>
                <div style={{ fontSize: '60px', textAlign: 'center' }}>✅</div>
                <h2 style={{ color: '#4CAF50', textAlign: 'center' }}>Account Created!</h2>
                <p style={{ textAlign: 'center', color: '#777' }}>Redirecting to login...</p>
            </div>
        </div>
    );

    return (
        <div style={styles.container}>
            <div style={{ ...styles.card, width: '400px' }}>
                <h2 style={styles.title}>🌍 Community Volunteer Hub</h2>
                <h3 style={styles.subtitle}>Create Account</h3>

                {/* Name */}
                <input placeholder="Full Name" value={form.name}
                       onChange={e => update('name', e.target.value)} style={styles.input} />
                {errors.name && <p style={styles.error}>⚠️ {errors.name}</p>}

                {/* Email */}
                <input placeholder="Email" value={form.email}
                       onChange={e => update('email', e.target.value)} style={styles.input} />
                {errors.email && <p style={styles.error}>⚠️ {errors.email}</p>}

                {/* Password */}
                <input placeholder="Password (min 6 chars)" type="password"
                       value={form.password}
                       onChange={e => update('password', e.target.value)} style={styles.input} />
                {errors.password && <p style={styles.error}>⚠️ {errors.password}</p>}

                {/* Confirm Password */}
                <input placeholder="Confirm Password" type="password"
                       value={form.confirmPassword}
                       onChange={e => update('confirmPassword', e.target.value)}
                       style={styles.input} />
                {errors.confirmPassword && <p style={styles.error}>⚠️ {errors.confirmPassword}</p>}

                {/* Role */}
                <select value={form.role} onChange={e => update('role', e.target.value)}
                        style={styles.input}>
                    <option value="VOLUNTEER">Volunteer</option>
                    <option value="ADMIN">Organization Admin</option>
                </select>

                {/* Skills */}
                <input placeholder="Skills (e.g. Coding, Teamwork)" value={form.skills}
                       onChange={e => update('skills', e.target.value)} style={styles.input} />
                {errors.skills && <p style={styles.error}>⚠️ {errors.skills}</p>}

                {/* Availability */}
                <select value={form.availability}
                        onChange={e => update('availability', e.target.value)} style={styles.input}>
                    <option value="">Select Availability</option>
                    <option value="Weekdays">Weekdays</option>
                    <option value="Weekends">Weekends</option>
                    <option value="Both">Both</option>
                </select>

                <button onClick={handleRegister} style={styles.button} disabled={loading}>
                    {loading ? '⏳ Creating Account...' : 'Register'}
                </button>

                <p style={{ marginTop: '15px', textAlign: 'center' }}>
                    Already have an account?{' '}
                    <a href="/" style={{ color: '#4CAF50' }}>Login</a>
                </p>
            </div>
        </div>
    );
}

const styles = {
    container: {
        display: 'flex', justifyContent: 'center',
        alignItems: 'center', minHeight: '100vh',
        backgroundColor: '#f0f4f8', padding: '20px'
    },
    card: {
        backgroundColor: 'white', padding: '40px',
        borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        width: '350px'
    },
    title: { color: '#2e7d32', marginBottom: '5px', textAlign: 'center' },
    subtitle: { color: '#555', marginBottom: '15px' },
    input: {
        margin: '6px 0', padding: '12px', width: '100%',
        borderRadius: '8px', border: '1px solid #ddd',
        fontSize: '14px', boxSizing: 'border-box'
    },
    button: {
        marginTop: '15px', padding: '12px',
        backgroundColor: '#4CAF50', color: 'white',
        border: 'none', borderRadius: '8px',
        cursor: 'pointer', fontSize: '16px', width: '100%'
    },
    error: {
        color: '#f44336', fontSize: '12px',
        margin: '0 0 5px', alignSelf: 'flex-start'
    }
};

export default RegisterPage;