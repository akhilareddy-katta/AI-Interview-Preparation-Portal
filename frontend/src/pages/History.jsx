import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import api from '../api/axiosConfig';

function averageScore(questions) {
  const scored = (questions || []).filter((q) => q.score != null);
  if (scored.length === 0) return null;
  const sum = scored.reduce((acc, q) => acc + q.score, 0);
  return (sum / scored.length).toFixed(1);
}

export default function History() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    api.get('/interview/sessions').then((res) => setSessions(res.data));
  }, []);

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      <div className="max-w-3xl mx-auto px-6 py-14">
        <h1 className="font-display text-3xl font-semibold mb-2">Your session history</h1>
        <p className="text-slate mb-10">Track how your answers have improved over time.</p>

        {sessions.length === 0 ? (
          <div className="bg-white border border-line rounded-2xl p-10 text-center text-slate">
            No sessions yet.{' '}
            <button onClick={() => navigate('/')} className="text-accent font-medium">
              Start your first mock interview
            </button>.
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map((s) => (
              <div key={s.id} className="bg-white border border-line rounded-xl p-5 flex items-center justify-between">
                <div>
                  <p className="font-medium">{s.domain} · {s.interviewType}</p>
                  <p className="text-sm text-slate">{new Date(s.createdAt).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-display font-semibold text-lg">
                    {averageScore(s.questions) ?? '—'}
                    <span className="text-sm text-slate font-normal">/10</span>
                  </span>
                  <button onClick={() => navigate(`/interview/${s.id}`)}
                    className="text-sm px-3 py-1.5 rounded-md border border-line hover:border-ink transition-colors">
                    View
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}