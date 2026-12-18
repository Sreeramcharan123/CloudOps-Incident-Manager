/**
 * Clickable KPI cards displaying Total, Open, In Progress, and Resolved counts.
 */
export default function SummaryCards({ stats, activeStatus, onSelectStatus }) {
  const cards = [
    {
      key: 'total',
      label: 'Total Incidents',
      value: stats?.total ?? 0,
      filterValue: '',
      tone: 'total',
      helper: 'All tracked incidents',
    },
    {
      key: 'open',
      label: 'Open',
      value: stats?.open ?? 0,
      filterValue: 'Open',
      tone: 'open',
      helper: 'Awaiting triage',
    },
    {
      key: 'inProgress',
      label: 'In Progress',
      value: stats?.inProgress ?? 0,
      filterValue: 'In Progress',
      tone: 'progress',
      helper: 'Active investigation',
    },
    {
      key: 'resolved',
      label: 'Resolved',
      value: stats?.resolved ?? 0,
      filterValue: 'Resolved',
      tone: 'resolved',
      helper: 'Mitigated & closed',
    },
  ];

  return (
    <section className="kpi-grid" aria-label="Incident summary statistics">
      {cards.map((card) => {
        const isActive =
          card.filterValue === ''
            ? activeStatus === ''
            : activeStatus === card.filterValue;

        const handleClick = () => {
          if (!onSelectStatus) return;
          if (card.filterValue === '') {
            onSelectStatus('');
          } else {
            onSelectStatus(activeStatus === card.filterValue ? '' : card.filterValue);
          }
        };

        return (
          <button
            key={card.key}
            type="button"
            className={`kpi-card kpi-card--${card.tone}${isActive ? ' kpi-card--active' : ''}`}
            onClick={handleClick}
            aria-pressed={isActive}
          >
            <div className="kpi-label">{card.label}</div>
            <div className="kpi-value">{card.value}</div>
            <div className="kpi-helper">{card.helper}</div>
          </button>
        );
      })}
    </section>
  );
}
