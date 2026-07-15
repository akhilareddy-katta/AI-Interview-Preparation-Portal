import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import api from '../api/axiosConfig';

const DOMAINS = ['Java Backend', 'Frontend / React', 'Data Science', 'DevOps', 'Product Management', 'HR / Behavioral'];

export default function Dashboard() {
  const navigate = useNavigate();
  const [domain, setDomain] = useState(DOMAINS[0]);
  const [interviewType, setInterviewType] = useState('Technical');
  const [experienceLevel, setExperienceLevel] = useState('Entry');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const startInterview = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/interview/sessions', {
        domain, interviewType, experienceLevel, numberOfQuestions: 5,
      });
      navigate(`/interview/${data.id}`);
    } catch (err) {
      setError('Could not start a session. Check that the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      <div className="max-w-3xl mx-auto px-6 py-14">
        <p className="text-accent text-sm font-medium mb-2 tracking-wide uppercase">New mock interview</p>
        <h1 className="font-display text-3xl font-semibold mb-2">Pick your setup, we'll build the round</h1>
        <p className="text-slate mb-10">Every question is generated for the domain and level you choose below — no two sessions are the same.</p>

        <div className="bg-white border border-line rounded-2xl p-8 space-y-6">
          <div>
            <label className="text-sm font-medium text-ink block mb-2">Domain</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {DOMAINS.map((d) => (
                <button key={d} type="button" onClick={() => setDomain(d)}
                  className={`text-sm px-3 py-2 rounded-lg border transition-colors text-left ${
                    domain === d ? 'border-accent bg-accent/5 text-ink' : 'border-line text-slate hover:border-ink'
                  }`}>
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-ink block mb-2">Interview type</label>
              <select value={interviewType} onChange={(e) => setInterviewType(e.target.value)}
                className="w-full border border-line rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent">
                <option>Technical</option>
                <option>HR</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-ink block mb-2">Experience level</label>
              <select value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value)}
                className="w-full border border-line rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent">
                <option>Entry</option>
                <option>Mid</option>
                <option>Senior</option>
              </select>
            </div>
          </div>

          {error && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</div>}

          <button onClick={startInterview} disabled={loading}
            className="w-full bg-ink text-white rounded-lg py-3 font-medium hover:bg-accentDark transition-colors disabled:opacity-60">
            {loading ? 'Generating your questions...' : 'Start mock interview'}
          </button>
        </div>
      </div>
    </div>
  );
}