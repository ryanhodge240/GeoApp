interface QuizHUDProps {
  questionLabel: string
  question: string
  score: number
  correct: number
  total: number
}

export function QuizHUD({ questionLabel, question, score, correct, total }: QuizHUDProps) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: '#1e293b',
        borderBottom: '1px solid #334155',
        padding: '12px 24px',
        flexShrink: 0,
        gap: 16,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, minWidth: 0 }}>
        <span style={{ color: '#64748b', fontSize: 13, whiteSpace: 'nowrap' }}>{questionLabel}</span>
        <span
          style={{
            fontSize: 22,
            fontWeight: 700,
            color: '#f1f5f9',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {question}
        </span>
      </div>
      <div style={{ display: 'flex', gap: 24, alignItems: 'center', flexShrink: 0 }}>
        <Stat label="Progress" value={`${correct} / ${total}`} />
        <Stat
          label="Score"
          value={String(score)}
          color={score > 0 ? '#16a34a' : score < 0 ? '#dc2626' : '#94a3b8'}
        />
      </div>
    </div>
  )
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 11, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {label}
      </div>
      <div style={{ fontSize: 20, fontWeight: 700, color: color ?? '#f1f5f9' }}>{value}</div>
    </div>
  )
}
