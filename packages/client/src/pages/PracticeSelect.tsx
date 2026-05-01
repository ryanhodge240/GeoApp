import { useNavigate } from 'react-router-dom'

export function PracticeSelect() {
  const navigate = useNavigate()

  return (
    <div style={styles.container}>
      <button style={styles.back} onClick={() => navigate('/mode')}>← Back</button>
      <h1 style={styles.heading}>Practice</h1>
      <p style={styles.sub}>Explore the map and hover over countries to learn more.</p>
      <div style={styles.cards}>
        <OptionCard
          icon="🗺️"
          title="Countries"
          description="See all countries labeled on the map. Hover for capital, population, and leadership info."
          onClick={() => navigate('/practice/countries')}
        />
        <OptionCard
          icon="📍"
          title="Capitals"
          description="See all capital cities pinned on the map. Hover to learn which country they belong to."
          onClick={() => navigate('/practice/capitals')}
        />
      </div>
    </div>
  )
}

function OptionCard({
  icon,
  title,
  description,
  onClick,
}: {
  icon: string
  title: string
  description: string
  onClick: () => void
}) {
  return (
    <button style={styles.card} onClick={onClick}>
      <span style={styles.cardIcon}>{icon}</span>
      <h2 style={styles.cardTitle}>{title}</h2>
      <p style={styles.cardDesc}>{description}</p>
    </button>
  )
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    position: 'relative',
  },
  back: {
    position: 'absolute',
    top: 24,
    left: 24,
    background: 'none',
    border: '1px solid #334155',
    color: '#94a3b8',
    borderRadius: 8,
    padding: '8px 16px',
    fontSize: 14,
    cursor: 'pointer',
  },
  heading: {
    fontSize: 36,
    fontWeight: 700,
    marginBottom: 8,
    color: '#f1f5f9',
  },
  sub: {
    fontSize: 16,
    color: '#94a3b8',
    marginBottom: 48,
  },
  cards: {
    display: 'flex',
    gap: 24,
    flexWrap: 'wrap' as const,
    justifyContent: 'center',
  },
  card: {
    background: '#1e293b',
    border: '2px solid #334155',
    borderRadius: 16,
    padding: '40px 48px',
    width: 280,
    textAlign: 'center',
    cursor: 'pointer',
    color: '#f1f5f9',
  },
  cardIcon: {
    fontSize: 52,
    display: 'block',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: 700,
    marginBottom: 12,
  },
  cardDesc: {
    fontSize: 14,
    color: '#94a3b8',
    lineHeight: 1.6,
  },
}
