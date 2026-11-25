// Name, Role, UA email (mailto). Primary contact first and labeled.
export default function OfficerTable({ officers, headingId }) {
  if (officers.length === 0) {
    return <p className="meta">No officers are listed yet.</p>;
  }
  return (
    <table className="officer-table" aria-labelledby={headingId}>
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">Role</th>
          <th scope="col">UA email</th>
        </tr>
      </thead>
      <tbody>
        {officers.map((o) => (
          <tr key={o.person_id}>
            <td data-label="Name">{o.person.name}</td>
            <td data-label="Role">
              {o.exec_title}
              {o.is_primary_contact && <span className="primary-tag"> · primary contact</span>}
            </td>
            <td data-label="UA email">
              <a href={`mailto:${o.person.ua_email}`}>{o.person.ua_email}</a>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
