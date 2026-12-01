export default function OptionCard({ label, opsi, disabled = false, onSelect }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onSelect}
      className="flex w-full items-start gap-2 rounded border bg-white p-3 text-left text-sm hover:bg-slate-50 disabled:opacity-50"
    >
      <span className="rounded bg-slate-200 px-2 py-0.5 font-bold text-slate-700">
        {label}
      </span>
      <span className="text-slate-700">{opsi || 'Kalimat opsi (t_opsi.opsi)'}</span>
    </button>
  );
}
