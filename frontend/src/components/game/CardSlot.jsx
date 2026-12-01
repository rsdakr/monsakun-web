export default function CardSlot({ slotNumber, selectedCard, onClear }) {
  return (
    <div className="flex items-center justify-between rounded border border-dashed bg-slate-50 p-3">
      <div className="text-sm text-slate-600">
        <span className="font-semibold">Slot {slotNumber}:</span>{' '}
        {selectedCard ? `[${selectedCard.label}] ${selectedCard.opsi}` : 'Kosong (pilih kartu A–J)'}
      </div>
      {selectedCard && onClear && (
        <button
          type="button"
          onClick={onClear}
          className="text-xs text-red-600 hover:underline"
        >
          Hapus
        </button>
      )}
    </div>
  );
}
