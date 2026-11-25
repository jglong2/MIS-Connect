// Exactly one per card and detail header. Always text, never color alone.
export default function FreshnessPill({ freshness }) {
  return <span className={`pill pill-${freshness.state}`}>{freshness.label}</span>;
}
