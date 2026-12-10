import { ReactNode } from 'react';
import { Link, NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth';
import AdminPage from './pages/AdminPage';
import AuthPage from './pages/AuthPage';
import BookingsPage from './pages/BookingsPage';
import EventsPage from './pages/EventsPage';

function Protected({ children, admin }: { children: ReactNode; admin?: boolean }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (admin && user.role !== 'admin') return <Navigate to="/" replace />;
  return <>{children}</>;
}

function Navbar() {
  const { user, logout } = useAuth();
  const link = ({ isActive }: { isActive: boolean }) =>
    `rounded-md px-3 py-1.5 text-sm font-medium ${isActive ? 'bg-white/20 text-white' : 'text-indigo-100 hover:bg-white/10'}`;
  return (
    <header className="bg-gradient-to-r from-indigo-700 via-violet-700 to-fuchsia-700 shadow">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
        <Link to="/" className="text-xl font-extrabold tracking-tight text-white">🎟️ TicketNest</Link>
        <nav className="flex flex-wrap items-center gap-1">
          {user ? (
            <>
              <NavLink to="/" end className={link}>Events</NavLink>
              <NavLink to="/bookings" className={link}>My Bookings</NavLink>
              {user.role === 'admin' && <NavLink to="/admin" className={link}>Admin</NavLink>}
              <span className="ml-2 hidden text-sm text-indigo-100 sm:inline">Hi, {user.name}</span>
              <button onClick={logout} className="ml-2 rounded-md bg-white/15 px-3 py-1.5 text-sm font-medium text-white hover:bg-white/25">Logout</button>
            </>
          ) : (
            <NavLink to="/login" className={link}>Login / Register</NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}

export default function App() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Routes>
          <Route path="/login" element={<AuthPage />} />
          <Route path="/" element={<Protected><EventsPage /></Protected>} />
          <Route path="/bookings" element={<Protected><BookingsPage /></Protected>} />
          <Route path="/admin" element={<Protected admin><AdminPage /></Protected>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
