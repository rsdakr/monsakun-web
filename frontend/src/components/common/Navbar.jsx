import { Link, useLocation } from 'react-router-dom';

export default function Navbar() {
  const { pathname } = useLocation();

  const linkClass = (prefix) =>
    pathname === prefix || (prefix !== '/' && pathname.startsWith(prefix))
      ? 'font-semibold text-blue-600'
      : 'text-slate-600 hover:text-slate-900';

  return (
    <nav className="border-b bg-white px-4 py-3">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
        <Link to="/" className="text-lg font-bold text-slate-800">
          MONSAKUN
        </Link>

        <div className="flex flex-wrap items-center gap-4 text-sm">
          <Link to="/" className={linkClass('/')}>
            Beranda Siswa
          </Link>
          <Link to="/play" className={linkClass('/play')}>
            Papan Main
          </Link>
          <Link to="/ranking" className={linkClass('/ranking')}>
            Leaderboard
          </Link>
          <span className="text-slate-300">|</span>
          <Link to="/admin/login" className={linkClass('/admin/login')}>
            Login Guru
          </Link>
          <Link to="/admin/dashboard" className={linkClass('/admin/dashboard')}>
            Dashboard Guru
          </Link>
        </div>
      </div>
    </nav>
  );
}
