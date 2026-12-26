import { NavLink, Outlet } from 'react-router-dom';
import BrandLogo from './BrandLogo';

const links = [
  { to: '/app', label: 'Home', icon: '⌂', end: true },
  { to: '/app/khata', label: 'Khata', icon: '▤' },
  { to: '/app/history', label: 'History', icon: '↻' },
  { to: '/app/closing', label: 'Closing', icon: '✓' }
];

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-ivory">
      <header className="hidden border-b border-sand/50 bg-white md:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <BrandLogo />
          <nav className="flex gap-2">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={({ isActive }) => `rounded-xl px-4 py-2 font-semibold ${isActive ? 'bg-terracotta text-white' : 'text-secondary hover:bg-ivory'}`}>
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 pb-28 pt-5 md:px-6 md:pb-10 md:pt-8">
        <Outlet />
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-sand/60 bg-white/95 px-2 pb-[max(.55rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-4">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={({ isActive }) => `flex flex-col items-center gap-1 rounded-xl py-2 text-xs font-semibold ${isActive ? 'text-terracotta' : 'text-secondary'}`}>
              <span className="text-xl leading-none">{link.icon}</span>
              {link.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
