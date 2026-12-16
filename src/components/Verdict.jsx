import StatusIcon from './StatusIcon.jsx'

export default function Verdict({ status }) {
  const { primary, warnings } = status

  return (
    <section
      aria-label="Sky status"
      className="reveal mt-9 sm:mt-11"
      style={{ '--d': '320ms', '--accent': primary.accent }}
    >
      <div className="border-l-2 pl-5 sm:pl-6" style={{ borderColor: 'var(--accent)' }}>
        <p className="eyebrow flex items-center gap-2" style={{ color: 'var(--accent)' }}>
          <StatusIcon name={primary.icon} className="h-3.5 w-3.5" strokeWidth={1.9} />
          Sky status
        </p>
        <h3 className="mt-2.5 font-display text-[2rem] leading-none tracking-[-0.01em] text-white sm:text-[2.45rem]">
          {primary.title}
        </h3>
        <p className="mt-2.5 max-w-lg text-[15px] leading-relaxed text-white/75 sm:text-base">
          {primary.recommendation}
        </p>
      </div>

      {warnings.length > 0 ? (
        <ul className="ml-5 mt-6 max-w-lg space-y-2.5 border-t border-white/[0.1] pt-4 sm:ml-6" aria-label="Additional advisories">
          {warnings.map((warning) => (
            <li key={warning.key} className="flex items-start gap-3 text-sm leading-relaxed text-white/70">
              <StatusIcon name={warning.icon} className="mt-0.5 h-4 w-4 shrink-0" style={{ color: warning.accent }} />
              <span>
                <span className="font-medium text-white/90">{warning.title}</span> — {warning.recommendation}
              </span>
            </li>
          ))}
        </ul>
      ) : null}

      <p className="ml-5 mt-5 font-mono text-[10px] uppercase tracking-[0.18em] text-white/45 sm:ml-6">
        Informational guidance — not an official weather alert
      </p>
    </section>
  )
}
