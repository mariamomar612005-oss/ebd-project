// Summary boxes for a venue manager.
// It only does maths on the courts it receives; it does not call the API.
export default function VenueStats({ courts, date }) {
  const totalCourts = courts.length;

  const averageRate = totalCourts
    ? Math.round(courts.reduce((sum, c) => sum + c.hourlyRate, 0) / totalCourts)
    : 0;

  const blockedOnDate = courts.reduce(
    (sum, c) => sum + c.maintenanceSlots.filter((s) => s.date === date).length,
    0
  );

  const indoor = courts.filter((c) => c.isIndoor).length;

  const stats = [
    { label: 'Courts', value: totalCourts },
    { label: 'Average rate', value: `${averageRate} EGP` },
    { label: 'Slots blocked', value: blockedOnDate, note: date },
    { label: 'Indoor / outdoor', value: `${indoor} / ${totalCourts - indoor}` },
  ];

  return (
    <div className="stat-grid">
      {stats.map((s) => (
        <div key={s.label} className="stat">
          <span className="stat-label">{s.label}</span>
          <span className="stat-value">{s.value}</span>
          {s.note && <span className="stat-note">{s.note}</span>}
        </div>
      ))}
    </div>
  );
}
