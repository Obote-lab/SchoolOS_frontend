interface CountyFilterChipProps {
  county: string;
  onClear: () => void;
}

export default function CountyFilterChip({
  county,
  onClear,
}: CountyFilterChipProps) {
  if (!county) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span className="text-slate-500 dark:text-slate-400">
        Filtering schools in:
      </span>

      <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 dark:border-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
        {county}

        <button
          type="button"
          onClick={onClear}
          aria-label={`Remove ${county} county filter`}
          className="rounded-full text-blue-500 transition hover:text-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:hover:text-blue-200"
        >
          ×
        </button>
      </span>
    </div>
  );
}
