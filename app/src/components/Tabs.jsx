// Text tabs under the Manage page title. Each tab is a link to its own route;
// the active one carries aria-current="page".
export default function Tabs({ label, tabs, active }) {
  return (
    <nav className="tabs" aria-label={label}>
      <ul>
        {tabs.map((t) => (
          <li key={t.id}>
            <a
              href={t.href}
              className={t.id === active ? 'active' : undefined}
              aria-current={t.id === active ? 'page' : undefined}
            >
              {t.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
