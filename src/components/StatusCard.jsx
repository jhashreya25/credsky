import { toneGradient } from '../lib/weatherStatus.js'

export default function StatusCard({ status }) {
  const { primary, warnings } = status

  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${toneGradient(primary.tone)} p-4 ring-1 ring-white/15 sm:p-6`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-14 h-44 w-44 rounded-full bg-white/15 blur-3xl"
      />

      <div className="relative flex items-start gap-3.5 sm:gap-4">
        <span
          aria-hidden="true"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/15 text-2xl ring-1 ring-white/25 backdrop-blur sm:h-12 sm:w-12"
        >
          {primary.icon}
        </span>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/70">Sky Status</p>
          <h3 className="mt-0.5 text-xl font-extrabold tracking-tight text-white sm:text-2xl">{primary.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-white/90 sm:text-[15px]">{primary.recommendation}</p>
        </div>
      </div>

      {warnings.length > 0 ? (
        <ul className="relative mt-4 flex flex-col gap-2" aria-label="Additional weather advisories">
          {warnings.map((warning) => (
            <li
              key={warning.key}
              className="flex items-start gap-2.5 rounded-xl bg-black/25 px-3 py-2.5 text-sm leading-snug text-white/90 ring-1 ring-white/10"
            >
              <span aria-hidden="true" className="text-base leading-5">
                {warning.icon}
              </span>
              <span>
                <strong className="font-bold text-white">{warning.title}:</strong> {warning.recommendation}
              </span>
            </li>
          ))}
        </ul>
      ) : null}

      <p className="relative mt-4 text-[11px] leading-relaxed text-white/65">
        Informational guidance based on current conditions — not an official weather alert.
      </p>
    </div>
  )
}
