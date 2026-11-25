// Placeholder for existing Hub pages that are outside the MIS Connect mockup.
export default function HubStub({ page }) {
  return (
    <div className="wrap narrow">
      <h1 className="page-title" tabIndex={-1} data-page-title>
        {page}
      </h1>
      <p>This is an existing MIS Hub page and isn&apos;t part of the MIS Connect mockup.</p>
      <p>
        <a href="#/get-involved">Go to Get Involved</a>
      </p>
    </div>
  );
}
