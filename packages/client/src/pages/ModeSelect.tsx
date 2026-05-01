import { useNavigate } from 'react-router-dom'

export function ModeSelect() {
  const navigate = useNavigate()

  return (
    <div style={styles.container}>
      <button style={styles.back} onClick={() => navigate('/')}>← Back</button>
      <h1 style={styles.heading}>Choose a Mode</h1>
      <div style={styles.cards}>
        <ModeCard
          icon="📖"
          title="Practice"
          description="Explore an interactive world map and learn at your own pace."
          onClick={() => navigate('/practice')}
        />
        <ModeCard
          icon="🎯"
          title="Quiz"
          description="Test your knowledge — find countries and capitals on the map."
          onClick={() => navigate('/quiz')}
        />
      </div>
    </div>
  )
}

function ModeCard({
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
    marginBottom: 48,
    color: '#f1f5f9',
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
    transition: 'border-color 0.15s, background 0.15s',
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
