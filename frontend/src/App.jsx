import { useState } from "react";
import axios from "axios";
import { BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import "./App.css";

const COLORS = { Positive: "#22c55e", Neutral: "#f59e0b", Negative: "#ef4444" };
const PRIORITY_COLORS = { High: "#ef4444", Medium: "#f59e0b", Low: "#22c55e" };

export default function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAnalyze = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get("http://localhost:8000/analyze");
      setData(res.data);
    } catch (err) {
      setError("Failed to connect to backend. Make sure it's running.");
    }
    setLoading(false);
  };

  const categoryData = data
    ? Object.entries(data.summary.categories).map(([name, value]) => ({ name, value }))
    : [];

  const sentimentData = data
    ? Object.entries(data.summary.sentiments).map(([name, value]) => ({ name, value }))
    : [];

  return (
    <div className="app">

      {/* Navbar */}
      <div className="navbar">
        <div className="navbar-logo">
          <div className="navbar-dot"></div>
          Customer Intelligence
        </div>
        <div className="navbar-links">
          <span>Powered by Groq</span>
          <span>Llama 3.3 70B</span>
        </div>
      </div>

      {/* Hero */}
      <div className="hero">
        <div className="hero-badge">
          <div className="hero-badge-dot"></div>
          AI-Powered Support Analytics
        </div>
        <h1>Understand your<br /><span>customers instantly</span></h1>
        <p>Drop in your support tickets and get instant AI analysis — categories, sentiment, priority, and actionable product insights in seconds.</p>
        {!data && (
          <div className="hero-buttons">
            <button className="btn-primary" onClick={handleAnalyze} disabled={loading}>
              {loading ? "Analyzing tickets..." : "Run AI Analysis →"}
            </button>
            <button className="btn-secondary">View Sample</button>
          </div>
        )}
        <div className="stats-row">
          <div className="stat"><div className="stat-value">20</div><div className="stat-label">Tickets Analyzed</div></div>
          <div className="stat"><div className="stat-value">3s</div><div className="stat-label">Analysis Time</div></div>
          <div className="stat"><div className="stat-value">5</div><div className="stat-label">AI Insights</div></div>
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      {/* Loading */}
      {loading && (
        <div className="loading">
          <div className="spinner"></div>
          <p>Groq AI is analyzing all 20 tickets...</p>
        </div>
      )}

      {data && (
        <>
          {/* Summary Cards */}
          <p className="section-label">Overview</p>
          <div className="cards">
            <div className="card">
              <div className="card-value blue">{data.summary.total}</div>
              <div className="card-label">Total Tickets</div>
            </div>
            <div className="card">
              <div className="card-value">{data.summary.top_category}</div>
              <div className="card-label">Top Category</div>
            </div>
            <div className="card">
              <div className="card-value red">{data.summary.negative_pct}%</div>
              <div className="card-label">Negative Sentiment</div>
            </div>
            <div className="card">
              <div className="card-value red">{data.summary.high_priority}</div>
              <div className="card-label">High Priority</div>
            </div>
          </div>

          {/* Charts */}
          <p className="section-label">Analysis</p>
          <div className="charts">
            <div className="chart-box">
              <h2>Tickets by Category</h2>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={categoryData} barSize={32}>
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: "6px", fontSize: "12px" }}
                    cursor={{ fill: "#ffffff08" }}
                  />
                  <Bar dataKey="value" fill="#60a5fa" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-box">
              <h2>Sentiment Breakdown</h2>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={sentimentData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    innerRadius={40}
                    label={({ name, value }) => `${name}: ${value}`}
                    labelLine={{ stroke: "#4b5563" }}
                  >
                    {sentimentData.map((entry) => (
                      <Cell key={entry.name} fill={COLORS[entry.name]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: "6px", fontSize: "12px" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Ticket Table */}
          <p className="section-label">All Tickets</p>
          <div className="table-box">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Customer</th>
                  <th>Issue</th>
                  <th>Category</th>
                  <th>Sentiment</th>
                  <th>Priority</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {data.tickets.map((t) => (
                  <tr key={t.id}>
                    <td style={{ color: "#4b5563" }}>{t.id}</td>
                    <td style={{ color: "#f8fafc", fontWeight: 500 }}>{t.customer}</td>
                    <td className="issue">{t.issue}</td>
                    <td><span className="badge blue">{t.category}</span></td>
                    <td>
                      <span className="badge" style={{
                        background: COLORS[t.sentiment] + "20",
                        color: COLORS[t.sentiment]
                      }}>
                        {t.sentiment}
                      </span>
                    </td>
                    <td>
                      <span className="badge" style={{
                        background: PRIORITY_COLORS[t.priority] + "20",
                        color: PRIORITY_COLORS[t.priority]
                      }}>
                        {t.priority}
                      </span>
                    </td>
                    <td style={{ color: "#4b5563" }}>{t.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* AI Insights */}
          <p className="section-label">AI Insights</p>
          <div className="insights">
            <div className="insight-grid">
              <div className="insight-card">
                <h3>Top Pain Point</h3>
                <p>Most tickets fall under <strong style={{ color: "#60a5fa" }}>{data.summary.top_category}</strong> — this signals a product area needing immediate attention from the PM team.</p>
              </div>
              <div className="insight-card">
                <h3>Sentiment Alert</h3>
                <p><strong style={{ color: "#ef4444" }}>{data.summary.negative_pct}%</strong> of customers express negative sentiment — consider proactive outreach to at-risk users before they churn.</p>
              </div>
              <div className="insight-card">
                <h3>Priority Action</h3>
                <p><strong style={{ color: "#ef4444" }}>{data.summary.high_priority}</strong> high priority tickets need immediate resolution. Assign dedicated support resources to prevent escalation.</p>
              </div>
            </div>
          </div>

        </>
      )}
    </div>
  );
}