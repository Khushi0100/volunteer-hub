import { useState } from "react";

const TABS = ["Analytics", "Registrations", "Volunteers", "Opportunities", "Announcements", "Reviews", "Badges"];
const TAB_ICONS = ["📊", "📋", "👥", "🎯", "📣", "⭐", "🏆"];

const stats = [
    { label: "Total Regs", value: 10, icon: "📋", color: "#c0392b", bg: "#fff5f5" },
    { label: "Approved", value: 9, icon: "✅", color: "#27ae60", bg: "#f0fff4" },
    { label: "Pending", value: 0, icon: "⏳", color: "#e67e22", bg: "#fffbf0" },
    { label: "Rejected", value: 0, icon: "❌", color: "#e74c3c", bg: "#fff5f5" },
    { label: "Volunteers", value: 3, icon: "👥", color: "#2980b9", bg: "#f0f8ff" },
    { label: "Total Hours", value: 27, icon: "⏱️", color: "#8e44ad", bg: "#fdf0ff" },
];

const topOpps = [
    { name: "Beach Cleanup", regs: 2, cat: "Environment" },
    { name: "Food Bank Volunteer", regs: 2, cat: "Community" },
    { name: "Park Restoration Project", regs: 2, cat: "Environment" },
    { name: "Community Garden Setup", regs: 1, cat: "Environment" },
    { name: "Hospital Visit Program", regs: 1, cat: "Healthcare" },
];

const categories = [
    { name: "Environment", count: 4, color: "#27ae60" },
    { name: "Healthcare", count: 3, color: "#e74c3c" },
    { name: "Community", count: 2, color: "#f39c12" },
    { name: "Education", count: 1, color: "#2980b9" },
    { name: "Animals", count: 1, color: "#8e44ad" },
];

const activity = [
    { icon: "✅", text: "Khushi approved for Beach Cleanup", time: "2m ago", color: "#27ae60" },
    { icon: "👤", text: "New volunteer: Avani registered", time: "15m ago", color: "#2980b9" },
    { icon: "📣", text: "Announcement posted: Earth Day Event", time: "1h ago", color: "#e67e22" },
    { icon: "⭐", text: "5-star review for Food Bank Volunteer", time: "2h ago", color: "#f39c12" },
    { icon: "🎯", text: "New opportunity: Tree Planting Drive", time: "3h ago", color: "#8e44ad" },
    { icon: "✅", text: "Riya approved for Park Restoration", time: "5h ago", color: "#27ae60" },
];

const quickActions = [
    { label: "Add Opportunity", icon: "➕", color: "#c0392b" },
    { label: "Post Announcement", icon: "📣", color: "#e67e22" },
    { label: "Export Report", icon: "📥", color: "#2980b9" },
    { label: "Manage Badges", icon: "🏆", color: "#f39c12" },
];

function DonutChart({ approved, pending, rejected, cancelled }) {
    const total = approved + pending + rejected + cancelled;
    const data = [
        { val: approved, color: "#27ae60", label: "Approved" },
        { val: pending, color: "#e67e22", label: "Pending" },
        { val: rejected, color: "#e74c3c", label: "Rejected" },
        { val: cancelled, color: "#95a5a6", label: "Cancelled" },
    ];
    let offset = 0;
    const r = 54, cx = 70, cy = 70, stroke = 18;
    const circ = 2 * Math.PI * r;
    const segments = data.map(d => {
        const dash = (d.val / total) * circ;
        const seg = { ...d, dash, offset };
        offset += dash;
        return seg;
    });
    return (
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <svg width={140} height={140}>
                <circle cx={cx} cy={cy} r={r} fill="none" stroke="#f0f0f0" strokeWidth={stroke} />
                {segments.map((s, i) => s.val > 0 && (
                    <circle key={i} cx={cx} cy={cy} r={r} fill="none"
                            stroke={s.color} strokeWidth={stroke}
                            strokeDasharray={`${s.dash} ${circ - s.dash}`}
                            strokeDashoffset={circ / 4 - s.offset}
                            style={{ transform: "rotate(-90deg)", transformOrigin: `${cx}px ${cy}px` }} />
                ))}
                <text x={cx} y={cy - 6} textAnchor="middle" fontSize={22} fontWeight="700" fill="#222">{total}</text>
                <text x={cx} y={cy + 14} textAnchor="middle" fontSize={11} fill="#888">Total</text>
            </svg>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {data.map(d => (
                    <div key={d.label} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ width: 10, height: 10, borderRadius: "50%", background: d.color, flexShrink: 0 }} />
                        <span style={{ fontSize: 12, color: "#555", minWidth: 60 }}>{d.label}</span>
                        <span style={{ fontSize: 13, fontWeight: 600, color: "#222" }}>{d.val}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function BarChart({ data }) {
    const max = Math.max(...data.map(d => d.count));
    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 4 }}>
            {data.map(d => (
                <div key={d.name} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 12, color: "#555", width: 80, flexShrink: 0 }}>{d.name}</span>
                    <div style={{ flex: 1, background: "#f0f0f0", borderRadius: 6, height: 10, overflow: "hidden" }}>
                        <div style={{ width: `${(d.count / max) * 100}%`, background: d.color, height: "100%", borderRadius: 6, transition: "width 0.6s ease" }} />
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 600, color: "#333", width: 16 }}>{d.count}</span>
                </div>
            ))}
        </div>
    );
}

export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState(0);

    return (
        <div style={{ fontFamily: "'Segoe UI', system-ui, sans-serif", background: "#f4f6fb", minHeight: "100vh" }}>
            {/* Header */}
            <div style={{
                background: "linear-gradient(135deg, #c0392b 0%, #96281b 100%)",
                padding: "0 28px", display: "flex", alignItems: "center",
                justifyContent: "space-between", height: 60,
                boxShadow: "0 2px 12px rgba(192,57,43,0.35)"
            }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 20 }}>🛠️</span>
                    <span style={{ color: "#fff", fontWeight: 700, fontSize: 18, letterSpacing: 0.3 }}>Admin Dashboard</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <span style={{ color: "rgba(255,255,255,0.85)", fontSize: 13 }}>Welcome, Avani!</span>
                    <div style={{
                        width: 34, height: 34, borderRadius: "50%",
                        background: "rgba(255,255,255,0.25)", display: "flex",
                        alignItems: "center", justifyContent: "center",
                        color: "#fff", fontWeight: 700, fontSize: 14, border: "2px solid rgba(255,255,255,0.4)"
                    }}>A</div>
                    <button style={{
                        background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.3)",
                        color: "#fff", borderRadius: 8, padding: "6px 14px", fontSize: 13,
                        cursor: "pointer", fontWeight: 500
                    }}>Logout</button>
                </div>
            </div>

            <div style={{ padding: "24px 28px", maxWidth: 1200 }}>
                {/* Stats Cards */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 14, marginBottom: 24 }}>
                    {stats.map(s => (
                        <div key={s.label} style={{
                            background: "#fff", borderRadius: 14, padding: "16px 14px",
                            boxShadow: "0 1px 8px rgba(0,0,0,0.07)",
                            borderTop: `3px solid ${s.color}`,
                            display: "flex", flexDirection: "column", gap: 6
                        }}>
                            <div style={{ fontSize: 22 }}>{s.icon}</div>
                            <div style={{ fontSize: 26, fontWeight: 700, color: s.color, lineHeight: 1 }}>{s.value}</div>
                            <div style={{ fontSize: 11, color: "#888", fontWeight: 500 }}>{s.label}</div>
                        </div>
                    ))}
                </div>

                {/* Tabs */}
                <div style={{
                    display: "flex", gap: 4, background: "#fff",
                    borderRadius: 12, padding: 6, marginBottom: 24,
                    boxShadow: "0 1px 8px rgba(0,0,0,0.07)", width: "fit-content"
                }}>
                    {TABS.map((t, i) => (
                        <button key={t} onClick={() => setActiveTab(i)} style={{
                            padding: "7px 14px", borderRadius: 8, border: "none", cursor: "pointer",
                            fontSize: 13, fontWeight: activeTab === i ? 600 : 400,
                            background: activeTab === i ? "#c0392b" : "transparent",
                            color: activeTab === i ? "#fff" : "#666",
                            transition: "all 0.2s", display: "flex", alignItems: "center", gap: 5
                        }}>
                            <span style={{ fontSize: 14 }}>{TAB_ICONS[i]}</span> {t}
                        </button>
                    ))}
                </div>

                {/* Analytics Grid */}
                {activeTab === 0 && (
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 18 }}>
                        {/* Registration Status */}
                        <div style={{ background: "#fff", borderRadius: 14, padding: 20, boxShadow: "0 1px 8px rgba(0,0,0,0.07)" }}>
                            <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 16, color: "#222" }}>📊 Registration Status</div>
                            <DonutChart approved={9} pending={0} rejected={0} cancelled={1} />
                        </div>

                        {/* Most Popular */}
                        <div style={{ background: "#fff", borderRadius: 14, padding: 20, boxShadow: "0 1px 8px rgba(0,0,0,0.07)" }}>
                            <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 14, color: "#222" }}>🏆 Most Popular</div>
                            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                                {topOpps.map((o, i) => (
                                    <div key={o.name} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{
                        width: 22, height: 22, borderRadius: "50%",
                        background: i === 0 ? "#f39c12" : i === 1 ? "#95a5a6" : i === 2 ? "#cd7f32" : "#eee",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: 10, fontWeight: 700, color: i < 3 ? "#fff" : "#999", flexShrink: 0
                    }}>{i + 1}</span>
                                        <span style={{ flex: 1, fontSize: 12, color: "#333" }}>{o.name}</span>
                                        <span style={{
                                            fontSize: 11, fontWeight: 600, background: "#f0fff4",
                                            color: "#27ae60", padding: "2px 8px", borderRadius: 20
                                        }}>{o.regs} regs</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Categories */}
                        <div style={{ background: "#fff", borderRadius: 14, padding: 20, boxShadow: "0 1px 8px rgba(0,0,0,0.07)" }}>
                            <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 14, color: "#222" }}>🗂️ By Category</div>
                            <BarChart data={categories} />
                        </div>

                        {/* Community Impact */}
                        <div style={{ background: "#fff", borderRadius: 14, padding: 20, boxShadow: "0 1px 8px rgba(0,0,0,0.07)" }}>
                            <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 14, color: "#222" }}>🌍 Community Impact</div>
                            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                                {[
                                    ["👥", "Total Volunteers", "3", "#2980b9"],
                                    ["⏱️", "Hours Logged", "27 hrs", "#8e44ad"],
                                    ["📋", "Total Regs", "10", "#c0392b"],
                                    ["✅", "Approval Rate", "90%", "#27ae60"],
                                    ["🎯", "Active Opps", "11", "#e67e22"],
                                    ["🏆", "Most Popular", "Beach Cleanup", "#f39c12"],
                                ].map(([icon, label, val, col]) => (
                                    <div key={label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #f5f5f5" }}>
                                        <span style={{ fontSize: 12, color: "#666", display: "flex", alignItems: "center", gap: 6 }}><span>{icon}</span>{label}</span>
                                        <span style={{ fontSize: 13, fontWeight: 700, color: col }}>{val}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Recent Activity */}
                        <div style={{ background: "#fff", borderRadius: 14, padding: 20, boxShadow: "0 1px 8px rgba(0,0,0,0.07)", gridColumn: "1 / 3" }}>
                            <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 14, color: "#222" }}>🕐 Recent Activity</div>
                            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                                {activity.map((a, i) => (
                                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "9px 10px", borderRadius: 8, background: i % 2 === 0 ? "#fafafa" : "#fff" }}>
                                        <div style={{ width: 32, height: 32, borderRadius: "50%", background: a.color + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, flexShrink: 0 }}>{a.icon}</div>
                                        <span style={{ flex: 1, fontSize: 13, color: "#333" }}>{a.text}</span>
                                        <span style={{ fontSize: 11, color: "#aaa", whiteSpace: "nowrap" }}>{a.time}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div style={{ background: "#fff", borderRadius: 14, padding: 20, boxShadow: "0 1px 8px rgba(0,0,0,0.07)", gridColumn: "3 / 5" }}>
                            <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 14, color: "#222" }}>⚡ Quick Actions</div>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                                {quickActions.map(a => (
                                    <button key={a.label} style={{
                                        padding: "18px 14px", borderRadius: 12, border: `1.5px solid ${a.color}22`,
                                        background: a.color + "0d", cursor: "pointer",
                                        display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
                                        transition: "all 0.2s"
                                    }}>
                                        <span style={{ fontSize: 26 }}>{a.icon}</span>
                                        <span style={{ fontSize: 12, fontWeight: 600, color: a.color }}>{a.label}</span>
                                    </button>
                                ))}
                            </div>
                            <div style={{ marginTop: 16, padding: 14, background: "linear-gradient(135deg, #c0392b11, #96281b08)", borderRadius: 10, border: "1px dashed #c0392b44" }}>
                                <div style={{ fontSize: 12, fontWeight: 600, color: "#c0392b", marginBottom: 4 }}>📈 This Week</div>
                                <div style={{ fontSize: 12, color: "#555" }}>3 new volunteers joined · 9 registrations approved · 2 new opportunities added</div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab !== 0 && (
                    <div style={{ background: "#fff", borderRadius: 14, padding: 48, boxShadow: "0 1px 8px rgba(0,0,0,0.07)", textAlign: "center" }}>
                        <div style={{ fontSize: 48, marginBottom: 12 }}>{TAB_ICONS[activeTab]}</div>
                        <div style={{ fontSize: 18, fontWeight: 600, color: "#333", marginBottom: 6 }}>{TABS[activeTab]}</div>
                        <div style={{ fontSize: 14, color: "#999" }}>This section is managed by your existing components.</div>
                    </div>
                )}
            </div>
        </div>
    );
}