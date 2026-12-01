export default function QuestionTable({ questions = [] }) {
  return (
    <div className="overflow-x-auto rounded border bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th className="px-4 py-2">#</th>
            <th className="px-4 py-2">Level</th>
            <th className="px-4 py-2">Instruksi Soal</th>
            <th className="px-4 py-2">Opsi (A–J)</th>
            <th className="px-4 py-2">Kunci</th>
            <th className="px-4 py-2">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {questions.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                Kerangka tabel bank soal (belum terhubung ke backend).
              </td>
            </tr>
          ) : (
            questions.map((q, idx) => (
              <tr key={q.id_soal} className="border-b">
                <td className="px-4 py-2">{idx + 1}</td>
                <td className="px-4 py-2">Level {q.level}</td>
                <td className="px-4 py-2">{q.soal}</td>
                <td className="px-4 py-2">{q.opsi_count ?? '-'}</td>
                <td className="px-4 py-2">{q.kunci?.join(', ') || '-'}</td>
                <td className="px-4 py-2 text-blue-600">Edit | Hapus</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
