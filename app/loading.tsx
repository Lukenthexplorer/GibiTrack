export default function HomeLoading() {
  const slots = [1, 2, 3, 4, 5, 6];
  return (
    <div>
      <nav className="nav">
        <span className="nav-brand">GibiTrack</span>
      </nav>
      <div style={{ maxWidth: 1400, margin: "0 auto", padding: "var(--space-8) clamp(20px,5vw,64px) var(--space-6)" }}>
        <div className="skeleton" style={{ height: 13, width: 90, marginBottom: 8 }} />
        <div className="skeleton" style={{ height: 44, width: "60%", marginBottom: "var(--space-6)" }} />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))", gap: "var(--space-6)", marginTop: "var(--space-6)" }}>
          {slots.map((s) => (
            <div key={s}>
              <div className="skeleton" style={{ aspectRatio: "2/3" }} />
              <div className="skeleton" style={{ height: 14, width: "80%", marginTop: 10 }} />
              <div className="skeleton" style={{ height: 11, width: "55%", marginTop: 6 }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
