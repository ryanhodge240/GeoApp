import { useNavigate } from 'react-router-dom'

export function Landing() {
  const navigate = useNavigate()

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <div style={styles.globe}>🌍</div>
        <h1 style={styles.title}>GeoWorld</h1>
        <p style={styles.subtitle}>
          Explore and master geography — from country borders to world capitals.
        </p>
        <button style={styles.cta} onClick={() => navigate('/mode')}>
          Get Started →
        </button>
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    height: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #0f172a 0%, #0d2137 50%, #0f172a 100%)',
  },
  content: {
    textAlign: 'center',
    maxWidth: 520,
    padding: '0 24px',
  },
  globe: {
    fontSize: 80,
    marginBottom: 24,
    display: 'block',
    lineHeight: 1,
  },
  title: {
    fontSize: 56,
    fontWeight: 700,
    letterSpacing: '-1px',
    color: '#f1f5f9',
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 20,
    color: '#94a3b8',
    lineHeight: 1.6,
    marginBottom: 40,
  },
  cta: {
    background: '#3b82f6',
    color: '#fff',
    border: 'none',
    borderRadius: 10,
    padding: '16px 40px',
    fontSize: 18,
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background 0.15s, transform 0.1s',
  },
}
