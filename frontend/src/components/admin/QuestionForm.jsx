const OPTION_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

export default function QuestionForm() {
  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      className="space-y-4 rounded border bg-white p-4 text-sm"
    >
      <h3 className="font-semibold text-slate-800">Kerangka Form Tambah / Edit Soal</h3>

      <label className="block">
        <span className="text-slate-600">Tingkat Kesulitan / Level (1–3)</span>
        <select className="mt-1 w-full rounded border px-3 py-2" defaultValue="1">
          <option value="1">Level 1 (Mudah)</option>
          <option value="2">Level 2 (Menengah)</option>
          <option value="3">Level 3 (Sulit)</option>
        </select>
      </label>

      <label className="block">
        <span className="text-slate-600">Instruksi Soal (t_soal.soal)</span>
        <textarea
          rows={2}
          placeholder="Contoh: Buatkan ekspresi 2 + 3 = 5"
          className="mt-1 w-full rounded border px-3 py-2"
        />
      </label>

      <div>
        <span className="block text-slate-600">Opsi Kartu Kalimat (Maksimal 10: A–J)</span>
        <div className="mt-1 grid gap-2 sm:grid-cols-2">
          {OPTION_LABELS.map((label) => (
            <div key={label} className="flex items-center gap-2">
              <span className="w-6 text-center font-bold text-slate-700">{label}</span>
              <input
                type="text"
                placeholder={`Kalimat kartu ${label} (opsional setelah F)`}
                className="w-full rounded border px-2 py-1"
              />
            </div>
          ))}
        </div>
      </div>

      <label className="block">
        <span className="text-slate-600">
          Alternatif Kunci Jawaban (t_kunci.jawaban, pisahkan dengan koma)
        </span>
        <input
          type="text"
          placeholder="Contoh: ABE, BAE"
          className="mt-1 w-full rounded border px-3 py-2"
        />
      </label>

      <button
        type="submit"
        className="rounded bg-slate-800 px-4 py-2 text-white hover:bg-slate-700"
      >
        Simpan Soal (Placeholder)
      </button>
    </form>
  );
}
