export default function NotFound() {
  return (
    <div className="wrap narrow">
      <h1 className="page-title" tabIndex={-1} data-page-title>
        We couldn&apos;t find that page
      </h1>
      <p>The link may be old, or the group may have been renamed.</p>
      <p>
        <a href="#/get-involved">Go to the Get Involved overview</a>
      </p>
    </div>
  );
}
