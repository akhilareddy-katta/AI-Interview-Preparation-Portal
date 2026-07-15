import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '', email: '', password: '', preferredDomain: '', experienceLevel: 'Entry',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', form);
      localStorage.setItem('token', data.token);
      localStorage.setItem('fullName', data.fullName);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-paper px-4">
      <div className="w-full max-w-md bg-white border border-line rounded-2xl p-8 shadow-sm">
        <div className="flex items-center gap-2 mb-6">
          <span className="w-2.5 h-2.5 rounded-full bg-accent inline-block" />
          <span className="font-display font-semibold text-lg">PrepPilot</span>
        </div>
        <h1 className="font-display text-2xl font-semibold mb-1">Create your account</h1>
        <p className="text-slate text-sm mb-6">Start practicing with AI-generated interview questions.</p>

        {error && (
          <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-ink">Full name</label>
            <input name="fullName" required value={form.fullName} onChange={handleChange}
              className="mt-1 w-full border border-line rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent" />
          </div>
          <div>
            <label className="text-sm font-medium text-ink">Email</label>
            <input type="email" name="email" required value={form.email} onChange={handleChange}
              className="mt-1 w-full border border-line rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent" />
          </div>
          <div>
            <label className="text-sm font-medium text-ink">Password</label>
            <input type="password" name="password" required minLength={6} value={form.password} onChange={handleChange}
              className="mt-1 w-full border border-line rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent" />
          </div>
          <div>
            <label className="text-sm font-medium text-ink">Preferred domain</label>
            <input name="preferredDomain" placeholder="e.g. Java Backend, Data Science"
              value={form.preferredDomain} onChange={handleChange}
              className="mt-1 w-full border border-line rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent" />
          </div>
          <div>
            <label className="text-sm font-medium text-ink">Experience level</label>
            <select name="experienceLevel" value={form.experienceLevel} onChange={handleChange}
              className="mt-1 w-full border border-line rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent">
              <option>Entry</option>
              <option>Mid</option>
              <option>Senior</option>
            </select>
          </div>
          <button type="submit" disabled={loading}
            className="w-full bg-ink text-white rounded-lg py-2.5 font-medium hover:bg-accentDark transition-colors disabled:opacity-60">
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="text-sm text-slate mt-6 text-center">
          Already have an account? <Link to="/login" className="text-accent font-medium">Log in</Link>
        </p>
      </div>
    </div>
  );
}