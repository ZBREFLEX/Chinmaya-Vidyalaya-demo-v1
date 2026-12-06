export default function PlaceholderPage({ title }) {
  return (
    <section className="adm-card adm-placeholder">
      <span className="adm-placeholder__badge">Coming soon</span>
      <h2>{title}</h2>
      <p>The {title} module will be implemented in a later phase. Nothing needs to be done here yet.</p>
    </section>
  );
}
