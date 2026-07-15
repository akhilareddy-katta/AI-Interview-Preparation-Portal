import { useNavigate } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();
  const name = localStorage.getItem('fullName');

  const logout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <nav className="flex items-center justify-between px-6 py-4 border-b border-line bg-white">
      <button onClick={() => navigate('/')} className="flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full bg-accent inline-block" />
        <span className="font-display font-semibold text-lg tracking-tight">PrepPilot</span>
      </button>
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/history')} className="text-sm text-slate hover:text-ink transition-colors">
          Session history
        </button>
        {name && <span className="text-sm text-slate hidden sm:inline">Hi, {name.split(' ')[0]}</span>}
        <button
          onClick={logout}
          className="text-sm px-3 py-1.5 rounded-md border border-line hover:border-ink transition-colors"
        >
          Log out
        </button>
      </div>
    </nav>
  );
}