export default function Mascot({ message, status = 'idle' }) {
  return (
    <div className="rounded border bg-amber-50 p-3 text-sm text-slate-700">
      <div className="font-semibold">Maskot Monsakun ({status})</div>
      <p className="mt-1 text-slate-600">
        {message || 'Susun 3 kartu kalimat menjadi cerita yang sesuai instruksi soal.'}
      </p>
    </div>
  );
}
