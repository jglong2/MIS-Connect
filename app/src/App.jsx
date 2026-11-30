import { useEffect, useRef, useState } from 'react';
import NavBar from './components/NavBar.jsx';
import Toast from './components/Toast.jsx';
import HubHome from './routes/HubHome.jsx';
import Overview from './routes/Overview.jsx';
import GroupDetail from './routes/GroupDetail.jsx';
import StaffDetail from './routes/StaffDetail.jsx';
import HubStub from './routes/HubStub.jsx';
import NotFound from './routes/NotFound.jsx';
import EditGroup from './routes/EditGroup.jsx';
import RosterUpdate from './routes/RosterUpdate.jsx';
import JoinRequests from './routes/JoinRequests.jsx';
import Manage from './routes/Manage.jsx';
import EditStaffRole from './routes/EditStaffRole.jsx';
import RefreshDrafts from './routes/RefreshDrafts.jsx';
import { useStore } from './state/store.jsx';
import { canEditGroup, canHandleRequests, isCoordinator } from './lib/logic.js';

// Hash routing keeps the single-file build working from file://.
export function parseRoute(hash) {
  const path = (hash || '').replace(/^#/, '').replace(/\/+$/, '') || '/';
  if (path === '/') return { name: 'home', section: 'home' };
  if (path === '/get-involved') return { name: 'overview', section: 'get-involved' };
  let m = /^\/groups\/([^/]+)$/.exec(path);
  if (m) return { name: 'group', id: decodeURIComponent(m[1]), section: 'get-involved' };
  m = /^\/groups\/([^/]+)\/(edit|roster|requests)$/.exec(path);
  if (m) return { name: `group-${m[2]}`, id: decodeURIComponent(m[1]), section: 'get-involved' };
  m = /^\/staff\/([^/]+)$/.exec(path);
  if (m) return { name: 'staff', id: decodeURIComponent(m[1]), section: 'get-involved' };
  m = /^\/staff\/([^/]+)\/edit$/.exec(path);
  if (m) return { name: 'staff-edit', id: decodeURIComponent(m[1]), section: 'get-involved' };
  // Content Health is Manage's default tab.
  if (path === '/manage' || path === '/manage/content-health') return { name: 'manage', tab: 'content-health', section: 'manage' };
  if (path === '/manage/approvals') return { name: 'manage', tab: 'approvals', section: 'manage' };
  if (path === '/manage/refresh') return { name: 'manage-refresh', section: 'manage' };
  m = /^\/manage\/approvals\/([^/]+)$/.exec(path);
  if (m) return { name: 'manage', tab: 'approvals', focus: decodeURIComponent(m[1]), section: 'manage' };
  if (path === '/hub/resume-portal') return { name: 'hub', page: 'Resume Portal', section: 'resume' };
  if (path === '/hub/attendance') return { name: 'hub', page: 'Attendance', section: 'attendance' };
  if (path === '/hub/alumni-donations') return { name: 'hub', page: 'Alumni Donations', section: 'home' };
  if (path === '/hub/aims-dues-merch') return { name: 'hub', page: 'AIMS Dues & Merch', section: 'home' };
  return { name: 'notfound', section: null };
}

function useHashRoute() {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const onChange = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return [hash, parseRoute(hash)];
}

// Edit, roster, and Join requests pages need the group's own Exec or the
// Coordinator; Manage (Content Health, Approvals, refresh drafts) and staff
// edit are Coordinator only. Anyone else gets
// Not found.
function renderRoute(route, role) {
  switch (route.name) {
    case 'home':
      return <HubHome />;
    case 'overview':
      return <Overview />;
    case 'group':
      return <GroupDetail id={route.id} />;
    case 'staff':
      return <StaffDetail id={route.id} />;
    case 'group-edit':
      return canEditGroup(role, route.id) ? <EditGroup key={role.id} id={route.id} /> : <NotFound />;
    case 'group-roster':
      return canEditGroup(role, route.id) ? <RosterUpdate key={role.id} id={route.id} /> : <NotFound />;
    case 'group-requests':
      return canHandleRequests(role, route.id) ? <JoinRequests id={route.id} /> : <NotFound />;
    case 'staff-edit':
      return isCoordinator(role) ? <EditStaffRole id={route.id} /> : <NotFound />;
    case 'manage':
      return isCoordinator(role) ? <Manage tab={route.tab} focusGroup={route.focus} /> : <NotFound />;
    case 'manage-refresh':
      return isCoordinator(role) ? <RefreshDrafts /> : <NotFound />;
    case 'hub':
      return <HubStub page={route.page} />;
    default:
      return <NotFound />;
  }
}

export default function App() {
  const [hash, route] = useHashRoute();
  const { role } = useStore();
  const first = useRef(true);

  // On navigation, start at the top and move focus to the page title so
  // keyboard and screen reader users land on the new content.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo?.(0, 0);
    // A route may name its own landing spot (Review → that group's card).
    (document.querySelector('[data-route-focus]') || document.querySelector('[data-page-title]'))?.focus();
  }, [hash]);

  return (
    <>
      <a className="skip-link" href="#main" onClick={(e) => {
        e.preventDefault();
        document.getElementById('main')?.focus();
      }}>
        Skip to main content
      </a>
      <NavBar section={route.section} />
      <main id="main" tabIndex={-1}>
        {renderRoute(route, role)}
      </main>
      <Toast />
    </>
  );
}
