import { useEffect, useRef, useState } from 'react';
import { useStore } from '../state/store.jsx';
import { ROLES } from '../data/seed.js';
import { MenuIcon } from './Icons.jsx';
import misLogo from '../assets/mis-logo-white.png';
import { isCoordinator } from '../lib/logic.js';

const LINKS = [
  { id: 'resume', label: 'Resume Portal', href: '#/hub/resume-portal' },
  { id: 'attendance', label: 'Attendance', href: '#/hub/attendance' },
  { id: 'get-involved', label: 'Get Involved', href: '#/get-involved' },
];

// Coordinator only (EXPERIENCE.md Nav bar).
const MANAGE_LINK = { id: 'manage', label: 'Manage', href: '#/manage' };

function initials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

// Closes a popup on Esc (returning focus to its trigger) and on outside click.
function useDismiss(open, setOpen, containerRef, triggerRef) {
  useEffect(() => {
    if (!open) return undefined;
    function onKey(e) {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    function onPointer(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onPointer);
    };
  }, [open, setOpen, containerRef, triggerRef]);
}

export default function NavBar({ section }) {
  const { role, user, setRole, resetDemo } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const menuWrap = useRef(null);
  const menuBtn = useRef(null);
  const avatarWrap = useRef(null);
  const avatarBtn = useRef(null);

  useDismiss(menuOpen, setMenuOpen, menuWrap, menuBtn);
  useDismiss(avatarOpen, setAvatarOpen, avatarWrap, avatarBtn);

  // Close the phone menu after any navigation, even to the same section.
  useEffect(() => {
    const close = () => setMenuOpen(false);
    window.addEventListener('hashchange', close);
    return () => window.removeEventListener('hashchange', close);
  }, []);

  function chooseRole(id) {
    setAvatarOpen(false);
    avatarBtn.current?.focus();
    if (id !== role.id) setRole(id);
  }

  function onReset() {
    setAvatarOpen(false);
    avatarBtn.current?.focus();
    resetDemo();
  }

  return (
    <header className="nav-bar">
      <div className="nav-inner">
        <a className="brand" href="#/" aria-label="MIS Hub home">
          <img className="brand-logo" src={misLogo} alt="" />
          <span className="brand-text" aria-hidden="true">HUB</span>
        </a>
        <nav className="nav-links-wrap" aria-label="Main" ref={menuWrap}>
          <button
            type="button"
            className="menu-button"
            aria-expanded={menuOpen}
            aria-controls="main-nav-links"
            onClick={() => setMenuOpen((o) => !o)}
            ref={menuBtn}
          >
            <MenuIcon />
            <span>Menu</span>
          </button>
          <ul id="main-nav-links" className={`nav-links${menuOpen ? ' open' : ''}`}>
            {(isCoordinator(role) ? [...LINKS, MANAGE_LINK] : LINKS).map((l) => (
              <li key={l.id}>
                <a
                  href={l.href}
                  className={section === l.id ? 'active' : undefined}
                  aria-current={section === l.id ? 'page' : undefined}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="avatar-wrap" ref={avatarWrap}>
          <button
            type="button"
            className="avatar-button"
            aria-expanded={avatarOpen}
            aria-controls="avatar-menu"
            onClick={() => setAvatarOpen((o) => !o)}
            ref={avatarBtn}
          >
            <span className="role-chip">
              <span className="role-chip-prefix">Viewing as: </span>
              {role.label}
              <span aria-hidden="true"> ▾</span>
            </span>
            <span className="avatar-circle" aria-hidden="true">
              {initials(user.name)}
            </span>
            <span className="avatar-name">{user.name}</span>
          </button>
          {avatarOpen && (
            <div className="avatar-menu" id="avatar-menu">
              <p className="avatar-menu-user">
                {user.name}
                <span className="meta">{user.ua_email}</span>
              </p>
              <p className="avatar-menu-label" id="demo-role-label">
                Demo role
              </p>
              <ul aria-labelledby="demo-role-label">
                {ROLES.map((r) => (
                  <li key={r.id}>
                    <button
                      type="button"
                      className="avatar-menu-item"
                      aria-pressed={r.id === role.id}
                      onClick={() => chooseRole(r.id)}
                    >
                      <span className="check" aria-hidden="true">
                        {r.id === role.id ? '✓' : ''}
                      </span>
                      {r.label}
                    </button>
                  </li>
                ))}
              </ul>
              <hr />
              <button type="button" className="avatar-menu-item" onClick={onReset}>
                <span className="check" aria-hidden="true" />
                Reset demo data
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
