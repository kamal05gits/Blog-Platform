import { Edit3, LayoutDashboard, LogOut, Menu, Moon, Search, Sun, User } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const navClass = ({ isActive }) => `rounded-md px-3 py-2 text-sm font-medium transition ${
  isActive
    ? 'bg-brand text-white'
    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
}`;

export default function Layout() {
  const { user, isAuthenticated, canWrite, isAdmin, logout } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const links = (
    <>
      <NavLink to="/" className={navClass}>Posts</NavLink>
      {canWrite && <NavLink to="/editor" className={navClass}>Write</NavLink>}
      {isAuthenticated && <NavLink to="/profile" className={navClass}>Profile</NavLink>}
      {isAdmin && <NavLink to="/admin" className={navClass}>Admin</NavLink>}
    </>
  );

  return (
    <div className="min-h-screen bg-paper text-ink dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-paper/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2 text-lg font-bold tracking-tight">
            <span className="grid h-9 w-9 place-items-center rounded-md bg-ink text-white dark:bg-white dark:text-ink">B</span>
            Blog Platform
          </Link>
          <div className="hidden items-center gap-2 md:flex">
            {links}
          </div>
          <div className="flex items-center gap-2">
            <button aria-label="Toggle theme" onClick={toggleTheme} className="icon-btn">
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            {isAuthenticated ? (
              <>
                <span className="hidden text-sm text-slate-600 dark:text-slate-300 sm:block">{user.name}</span>
                <button aria-label="Logout" onClick={handleLogout} className="icon-btn"><LogOut size={18} /></button>
              </>
            ) : (
              <Link to="/login" className="btn-primary">Login</Link>
            )}
            <button aria-label="Open navigation" onClick={() => setOpen((value) => !value)} className="icon-btn md:hidden">
              <Menu size={18} />
            </button>
          </div>
        </nav>
        {open && <div className="grid gap-2 border-t border-slate-200 px-4 py-3 dark:border-slate-800 md:hidden">{links}</div>}
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-500 dark:border-slate-800">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-4 px-4">
          <span>Production-ready MERN blog platform</span>
          <Search size={16} />
          <Edit3 size={16} />
          <User size={16} />
          <LayoutDashboard size={16} />
        </div>
      </footer>
    </div>
  );
}
