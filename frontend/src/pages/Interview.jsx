import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import api from '../api/axiosConfig';

export default function Interview() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [current, setCurrent] = useState(0);
  const [answer, setAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/interview/sessions/${sessionId}`).then((res) => setSession(res.data));
  }, [sessionId]);

  if (!session) {
    return (
      <div className="min-h-screen bg-paper">
        <Navbar />
        <div className="max-w-2xl mx-auto px-6 py-20 text-slate">Loading your session...</div>
      </div>
    );
  }

  const questions = session.questions || [];
  const question = questions[current];
  const isLast = current === questions.length - 1;
  const answered = question?.aiFeedback != null;

  const submitAnswer = async () => {
    if (!answer.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      const { data } = await api.post(`/interview/questions/${question.id}/answer`, { answer });
      const updated = [...questions];
      updated[current] = data;
      setSession({ ...session, questions: updated });
    } catch (err) {
      setError('Could not evaluate your answer. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const next = () => {
    setAnswer('');
    setCurrent(current + 1);
  };

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      <div className="max-w-2xl mx-auto px-6 py-14">
        <div className="flex items-center justify-between mb-6">
          <p className="text-accent text-sm font-medium tracking-wide uppercase">
            {session.domain} · {session.interviewType}
          </p>
          <p className="text-sm text-slate">Question {current + 1} of {questions.length}</p>
        </div>

        <div className="h-1.5 bg-line rounded-full mb-8 overflow-hidden">
          <div className="h-full bg-accent transition-all" style={{ width: `${((current + 1) / questions.length) * 100}%` }} />
        </div>

        <div className="bg-white border border-line rounded-2xl p-8">
          <h2 className="font-display text-xl font-semibold mb-6">{question?.questionText}</h2>

          <textarea
            value={answered ? question.userAnswer : answer}
            onChange={(e) => setAnswer(e.target.value)}
            disabled={answered}
            rows={6}
            placeholder="Type your answer here..."
            className="w-full border border-line rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent disabled:bg-paper disabled:text-slate"
          />

          {error && <div className="mt-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</div>}

          {answered && (
            <div className="mt-6 border border-accent/30 bg-accent/5 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-2">
                <span className="font-display font-semibold text-lg">{question.score}/10</span>
                <span className="text-sm text-slate">AI evaluation</span>
              </div>
              <p className="text-sm text-ink">{question.aiFeedback}</p>
            </div>
          )}

          <div className="mt-6 flex justify-end gap-3">
            {!answered ? (
              <button onClick={submitAnswer} disabled={submitting || !answer.trim()}
                className="bg-ink text-white rounded-lg px-5 py-2.5 font-medium hover:bg-accentDark transition-colors disabled:opacity-50">
                {submitting ? 'Evaluating...' : 'Submit answer'}
              </button>
            ) : isLast ? (
              <button onClick={() => navigate('/history')}
                className="bg-ink text-white rounded-lg px-5 py-2.5 font-medium hover:bg-accentDark transition-colors">
                Finish session
              </button>
            ) : (
              <button onClick={next}
                className="bg-ink text-white rounded-lg px-5 py-2.5 font-medium hover:bg-accentDark transition-colors">
                Next question
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}