export default function QuestionBoard({ level = 1, nomorUrut = 1, soalText }) {
  return (
    <div className="rounded border bg-white p-4">
      <div className="mb-1 text-xs font-medium text-slate-500">
        Level {level} • Soal #{nomorUrut}
      </div>
      <p className="font-medium text-slate-800">
        {soalText || 'Instruksi soal (t_soal.soal) akan tampil di sini.'}
      </p>
    </div>
  );
}
