import { Search, ArrowRight, LoaderCircle } from 'lucide-react'

export default function SearchBar({ value, onChange, onSubmit, loading, validation }) {
  return (
    <form onSubmit={onSubmit} noValidate role="search" className="w-full">
      <label htmlFor="city-search" className="sr-only">
        Search weather by city
      </label>

      <div
        className={[
          'flex items-center gap-2 rounded-2xl border bg-[#050810]/45 p-1.5 pl-4 transition-colors duration-300 sm:pl-5',
          validation ? 'border-amber-300/60' : 'border-white/[0.15] focus-within:border-gold-400/70',
        ].join(' ')}
      >
        <Search className="h-[18px] w-[18px] shrink-0 text-white/40" strokeWidth={1.75} aria-hidden="true" />
        <input
          id="city-search"
          name="city"
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Search any city…"
          autoComplete="off"
          autoCapitalize="words"
          spellCheck="false"
          enterKeyHint="search"
          maxLength={100}
          aria-invalid={validation ? 'true' : undefined}
          aria-describedby={validation ? 'search-validation' : undefined}
          className="h-11 min-w-0 flex-1 bg-transparent text-[15px] font-normal text-white placeholder:text-white/35 focus:outline-none"
        />

        <button
          type="submit"
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-gold-400 px-4 text-sm font-semibold text-ink transition-colors duration-200 hover:bg-gold-300 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-200 focus-visible:ring-offset-2 focus-visible:ring-offset-[#060a14] sm:px-5"
        >
          {loading ? (
            <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={2} aria-hidden="true" />
          ) : (
            <ArrowRight className="hidden h-4 w-4 sm:block" strokeWidth={2} aria-hidden="true" />
          )}
          <span>{loading ? 'Reading' : 'Search'}</span>
        </button>
      </div>

      {validation ? (
        <p id="search-validation" role="alert" className="mt-2.5 pl-1 text-[13px] font-medium text-amber-200">
          {validation}
        </p>
      ) : null}
    </form>
  )
}
