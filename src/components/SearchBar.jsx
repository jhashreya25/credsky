import { PinIcon, SearchIcon, Spinner } from './icons.jsx'

export default function SearchBar({ value, onChange, onSubmit, loading, validation, loadingCity }) {
  return (
    <form onSubmit={onSubmit} noValidate className="w-full">
      <label htmlFor="city-search" className="sr-only">
        Search weather by city
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <PinIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/35" />
          <input
            id="city-search"
            name="city"
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Enter a city name (e.g. London)"
            autoComplete="off"
            autoCapitalize="words"
            spellCheck="false"
            enterKeyHint="search"
            maxLength={100}
            aria-invalid={validation ? 'true' : undefined}
            aria-describedby={validation ? 'search-validation' : undefined}
            className="h-14 w-full rounded-2xl border border-white/10 bg-white/[0.05] pl-12 pr-4 text-[15px] font-medium text-white placeholder:text-white/35 outline-none transition focus:border-gold-400/70 focus:bg-white/[0.07] focus:ring-4 focus:ring-gold-400/10"
          />
        </div>

        <button
          type="submit"
          className="inline-flex h-14 shrink-0 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-gold-300 to-gold-500 px-7 text-[15px] font-extrabold text-ink shadow-glow transition hover:brightness-105 active:scale-[0.99]"
        >
          {loading ? <Spinner className="h-5 w-5 animate-spin" /> : <SearchIcon className="h-5 w-5" />}
          {loading ? 'Searching…' : 'Search'}
        </button>
      </div>

      {validation ? (
        <p id="search-validation" role="alert" className="mt-2 pl-1 text-sm font-medium text-amber-300">
          {validation}
        </p>
      ) : null}
    </form>
  )
}
