export default function StatCard({ icon, value, label, color = 'primary', trend }) {
  const colorMap = {
    primary: {
      bg: 'var(--primary-light)',
      color: 'var(--primary)',
      gradient: 'var(--gradient-primary)',
      glow: 'rgba(79, 70, 229, 0.15)',
      ring: 'rgba(79, 70, 229, 0.12)',
    },
    success: {
      bg: 'var(--success-light)',
      color: 'var(--success)',
      gradient: 'var(--gradient-success)',
      glow: 'rgba(22, 163, 74, 0.15)',
      ring: 'rgba(22, 163, 74, 0.12)',
    },
    danger: {
      bg: 'var(--danger-light)',
      color: 'var(--danger)',
      gradient: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
      glow: 'rgba(239, 68, 68, 0.15)',
      ring: 'rgba(239, 68, 68, 0.12)',
    },
    warning: {
      bg: 'var(--warning-light)',
      color: 'var(--warning)',
      gradient: 'var(--gradient-warm)',
      glow: 'rgba(245, 158, 11, 0.15)',
      ring: 'rgba(245, 158, 11, 0.12)',
    },
    teal: {
      bg: 'var(--secondary-light)',
      color: 'var(--secondary)',
      gradient: 'var(--gradient-secondary)',
      glow: 'rgba(13, 148, 136, 0.15)',
      ring: 'rgba(13, 148, 136, 0.12)',
    },
    info: {
      bg: 'var(--info-light)',
      color: 'var(--info)',
      gradient: 'linear-gradient(135deg, #0EA5E9 0%, #6366F1 100%)',
      glow: 'rgba(14, 165, 233, 0.15)',
      ring: 'rgba(14, 165, 233, 0.12)',
    },
  };
  const c = colorMap[color] || colorMap.primary;

  return (
    <div
      className="stat-card"
      style={{ '--card-glow': c.glow, '--card-ring': c.ring }}
    >
      {/* Decorative background circle */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0, right: 0,
          width: '90px', height: '90px',
          borderRadius: '50%',
          background: c.gradient,
          opacity: 0.07,
          transform: 'translate(25px, -25px)',
          transition: 'var(--transition-slow)',
          pointerEvents: 'none',
        }}
      />

      {/* Icon */}
      <div
        className="stat-icon"
        style={{
          background: c.gradient,
          color: '#fff',
          boxShadow: `0 4px 12px ${c.glow}`,
        }}
      >
        {icon}
      </div>

      {/* Value + trend */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '0.5rem' }}>
        <div className="stat-value">{value ?? '—'}</div>
        {trend !== undefined && (
          <span
            style={{
              fontSize: '0.72rem',
              fontWeight: 700,
              padding: '0.2rem 0.5rem',
              borderRadius: 'var(--radius-full)',
              background: trend >= 0 ? 'var(--success-light)' : 'var(--danger-light)',
              color: trend >= 0 ? 'var(--success)' : 'var(--danger)',
              whiteSpace: 'nowrap',
              marginBottom: '0.25rem',
            }}
          >
            {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
      </div>

      <div className="stat-label">{label}</div>
    </div>
  );
}
