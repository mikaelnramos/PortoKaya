import React, { useState, useRef, useEffect } from 'react';
import { Asset, Liability, Transaction, TransactionType } from '../../types/wealth';
import {
  evaluateArithmeticExpression,
  parseIndonesianTransactionText,
  ParsedTransactionDraft,
} from '../../utils/savvrFeatures';
import { formatIDR } from '../../utils/wealthCalculations';
import {
  X,
  Check,
  Calculator,
  Mic,
  MicOff,
  Camera,
  Sparkles,
  Delete,
  Upload,
  Loader2,
  AlertCircle,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (tx: Transaction) => void;
  onUpdate?: (tx: Transaction) => void;
  editingTransaction?: Transaction | null;
  assets: Asset[];
  liabilities: Liability[];
  initialCategory?: string;
  initialType?: TransactionType;
  initialMode?: 'form' | 'voice' | 'scan';
}

type ModalMode = 'form' | 'voice' | 'scan';

interface ReceiptScanResult {
  merchant: string;
  totalAmount: number;
  date: string;
  type: TransactionType;
  category: string;
  description: string;
  sourceAccount?: string;
  items: Array<{ name: string; price: number }>;
}

const CATEGORY_OPTIONS: Record<TransactionType, string[]> = {
  income: ['Gaji & Bonus', 'Hasil Sewa Properti', 'Dividen Saham', 'Kupon Obligasi SBN', 'Bisnis & Freelance', 'Lainnya'],
  expense: ['Kebutuhan Pokok & Belanja', 'Utilitas & Listrik', 'Pendidikan & Anak', 'Transport & Bensin', 'Kesehatan & Asuransi', 'Hiburan & Liburan', 'Pajak & Legal'],
  debt_payment: ['Cicilan KPR Rumah', 'Cicilan Mobil KKB', 'Pelunasan Kartu Kredit', 'Pinjaman Pribadi'],
  asset_buy: ['Investasi Saham IHSG', 'Reksadana Indeks', 'Emas Batangan Antam', 'Aset Kripto', 'Top Up Deposito', 'Renovasi / Nilai Tambah Properti'],
  asset_sell: ['Likuidasi Saham', 'Pencairan Reksadana', 'Penjualan Emas', 'Pencairan Deposito'],
  revaluation: ['Revaluasi Nilai Pasar Properti', 'Apresiasi Tanah Kavling', 'Penyesuaian Nilai Portofolio'],
};

const TYPE_LABELS: Record<TransactionType, string> = {
  income: 'Pemasukan',
  expense: 'Pengeluaran',
  debt_payment: 'Cicilan Hutang',
  asset_buy: 'Beli Aset',
  asset_sell: 'Jual Aset',
  revaluation: 'Revaluasi Nilai',
};

const VOICE_EXAMPLES = [
  'makan siang 45 ribu',
  'bensin 50rb pakai e-wallet',
  'gajian masuk 8,5 juta via BCA',
  'bayar listrik 312.000',
  'beli emas 1,2 juta',
];

export const AddTransactionModal: React.FC<AddTransactionModalProps> = ({
  isOpen,
  onClose,
  onSave,
  onUpdate,
  editingTransaction = null,
  assets,
  liabilities,
  initialCategory,
  initialType,
  initialMode = 'form',
}) => {
  const isEditing = Boolean(editingTransaction);
  const [mode, setMode] = useState<ModalMode>(initialMode);
  const [type, setType] = useState<TransactionType>(initialType || 'expense');
  const [amount, setAmount] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState<string>(initialCategory || 'Kebutuhan Pokok & Belanja');
  const [description, setDescription] = useState<string>('');
  const [assetId, setAssetId] = useState<string>('');
  const [liabilityId, setLiabilityId] = useState<string>('');
  const [sourceAccount, setSourceAccount] = useState<string>('BCA Prioritas');

  // Calculator keypad state
  const [showCalculator, setShowCalculator] = useState<boolean>(false);
  const [calcExpr, setCalcExpr] = useState<string>('');

  // Voice & Quick Text state
  const [quickText, setQuickText] = useState<string>('');
  const [isListening, setIsListening] = useState<boolean>(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  // Receipt scan state
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [receiptMimeType, setReceiptMimeType] = useState<string>('image/jpeg');
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<ReceiptScanResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  };

  useEffect(() => {
    if (isOpen) {
      if (editingTransaction) {
        setMode('form');
        setType(editingTransaction.type);
        setAmount(Math.round(editingTransaction.amount).toLocaleString('id-ID'));
        setCalcExpr(String(Math.round(editingTransaction.amount)));
        setDate(editingTransaction.date);
        setCategory(editingTransaction.category);
        setDescription(editingTransaction.description);
        setAssetId(editingTransaction.assetId || '');
        setLiabilityId(editingTransaction.liabilityId || '');
        setSourceAccount(editingTransaction.sourceAccount || '');
      } else {
        setMode(initialMode);
        if (initialType) {
          setType(initialType);
          setCategory(initialCategory || CATEGORY_OPTIONS[initialType][0]);
        } else if (initialCategory) {
          setCategory(initialCategory);
        }
        setAmount('');
        setCalcExpr('');
        setDate(new Date().toISOString().split('T')[0]);
        setDescription('');
        setAssetId('');
        setLiabilityId('');
        setSourceAccount('BCA Prioritas');
      }
      setShowCalculator(false);
      setScanError(null);
      setVoiceError(null);
    } else {
      stopListening();
    }
  }, [isOpen, editingTransaction, initialCategory, initialType, initialMode]);

  useEffect(() => {
    return () => {
      stopListening();
    };
  }, []);

  if (!isOpen) return null;

  const handleCalcButton = (key: string) => {
    if (key === 'C') {
      setCalcExpr('');
      setAmount('');
      return;
    }
    if (key === 'BS') {
      setCalcExpr((prev) => prev.slice(0, -1));
      return;
    }
    if (key === '=') {
      const evaluated = evaluateArithmeticExpression(calcExpr);
      if (evaluated !== null && evaluated > 0) {
        setAmount(evaluated.toLocaleString('id-ID'));
        setCalcExpr(String(evaluated));
      }
      return;
    }
    const next = calcExpr + key;
    setCalcExpr(next);
    const evaluated = evaluateArithmeticExpression(next);
    if (evaluated !== null && evaluated > 0 && !/[+\-×÷]$/.test(next)) {
      setAmount(evaluated.toLocaleString('id-ID'));
    }
  };

  const parsedVoiceDraft: ParsedTransactionDraft | null = quickText.trim()
    ? parseIndonesianTransactionText(quickText)
    : null;

  const handleToggleVoice = () => {
    if (isListening) {
      stopListening();
      return;
    }
    setVoiceError(null);

    const SpeechRecognitionCtor =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      setVoiceError(
        'Browser ini belum mendukung perekaman suara langsung. Silakan ketik kalimat transaksi pada kotak di bawah.'
      );
      return;
    }

    try {
      const recognition = new SpeechRecognitionCtor();
      recognition.lang = 'id-ID';
      recognition.interimResults = true;
      recognition.continuous = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setQuickText(transcript.trim());
      };
      recognition.onerror = (event: any) => {
        setIsListening(false);
        if (event.error === 'not-allowed') {
          setVoiceError('Izin mikrofon ditolak. Aktifkan izin mikrofon di browser atau ketik manual di bawah.');
        } else {
          setVoiceError('Suara belum terbaca jelas. Coba ulangi atau ketik langsung di kotak teks.');
        }
      };
      recognition.onend = () => setIsListening(false);

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setVoiceError('Gagal memulai mikrofon. Gunakan input teks cepat di bawah.');
      setIsListening(false);
    }
  };

  const applyDraftToForm = (draft: ParsedTransactionDraft, customDate?: string) => {
    setType(draft.type);
    const validCategories = CATEGORY_OPTIONS[draft.type] || CATEGORY_OPTIONS.expense;
    setCategory(validCategories.includes(draft.category) ? draft.category : validCategories[0]);
    if (draft.amount && draft.amount > 0) {
      setAmount(Math.round(draft.amount).toLocaleString('id-ID'));
      setCalcExpr(String(Math.round(draft.amount)));
    }
    if (draft.description) {
      setDescription(draft.description);
    }
    if (draft.sourceAccount) {
      setSourceAccount(draft.sourceAccount);
    }
    if (customDate && /^\d{4}-\d{2}-\d{2}$/.test(customDate)) {
      setDate(customDate);
    }
    stopListening();
    setMode('form');
  };

  const handleReceiptFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setScanError('Mohon pilih file gambar (JPG, PNG, atau WebP).');
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setScanError('Ukuran foto terlalu besar. Maksimal 6 MB.');
      return;
    }

    setScanError(null);
    setScanResult(null);
    setReceiptMimeType(file.type || 'image/jpeg');

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      setReceiptPreview(dataUrl);
      if (dataUrl) {
        void scanReceiptImage(dataUrl, file.type || 'image/jpeg');
      }
    };
    reader.readAsDataURL(file);
  };

  const scanReceiptImage = async (dataUrl: string, mimeType: string) => {
    setIsScanning(true);
    setScanError(null);
    try {
      const response = await fetch('/api/ai/parse-receipt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: dataUrl, mimeType }),
      });
      const data = await response.json();
      if (!response.ok || !data?.receipt) {
        throw new Error(data?.error || 'Gagal membaca data dari struk.');
      }
      setScanResult(data.receipt);
    } catch (err: any) {
      setScanError(err?.message || 'Gagal memindai struk. Pastikan foto cukup terang dan coba lagi.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount.replace(/[^0-9]/g, ''));
    if (!numAmount || numAmount <= 0) return;

    const savedTx: Transaction = {
      id: editingTransaction ? editingTransaction.id : `tx-${Date.now()}`,
      date,
      type,
      amount: numAmount,
      category,
      description: description.trim() || getDefaultDescription(type, category),
      assetId: assetId || undefined,
      liabilityId: liabilityId || undefined,
      sourceAccount: sourceAccount || undefined,
    };

    if (editingTransaction && onUpdate) {
      onUpdate(savedTx);
    } else {
      onSave(savedTx);
    }
    onClose();
    setAmount('');
    setCalcExpr('');
    setDescription('');
    setQuickText('');
    setReceiptPreview(null);
    setScanResult(null);
  };

  function getDefaultDescription(t: TransactionType, cat: string): string {
    switch (t) {
      case 'income':
        return `Penerimaan ${cat}`;
      case 'expense':
        return `Pengeluaran ${cat}`;
      case 'debt_payment':
        return `Pembayaran cicilan ${cat}`;
      case 'asset_buy':
        return `Pembelian aset ${cat}`;
      case 'asset_sell':
        return `Penjualan aset ${cat}`;
      case 'revaluation':
        return `Penyesuaian nilai pasar ${cat}`;
      default:
        return cat;
    }
  }

  const calcEvalPreview =
    calcExpr && /[+\-×÷*/]/.test(calcExpr) ? evaluateArithmeticExpression(calcExpr) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-lg w-full max-h-[92vh] flex flex-col border border-slate-200 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
          <div>
            <h3 className="text-lg font-bold text-slate-900 tracking-tight">
              {isEditing ? 'Edit Transaksi Keuangan' : 'Catat Transaksi Keuangan'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isEditing
                ? 'Perbarui nominal, kategori, tanggal, atau keterangan transaksi'
                : 'Pilih input kalkulator, suara cepat, atau scan struk otomatis'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Tutup Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Input Mode Switcher (hidden while editing existing transaction) */}
        {!isEditing && (
        <div className="px-6 pt-3 pb-2 bg-slate-50/70 border-b border-slate-100 shrink-0">
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-200/60 rounded-xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                stopListening();
                setMode('form');
              }}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-lg transition-all ${
                mode === 'form'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calculator className="w-3.5 h-3.5 text-emerald-600" />
              <span>Form &amp; Hitung</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('voice')}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-lg transition-all ${
                mode === 'voice'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Mic className="w-3.5 h-3.5 text-indigo-600" />
              <span>Suara / Cepat</span>
            </button>
            <button
              type="button"
              onClick={() => {
                stopListening();
                setMode('scan');
              }}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-lg transition-all ${
                mode === 'scan'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Camera className="w-3.5 h-3.5 text-amber-600" />
              <span>Scan Struk AI</span>
            </button>
          </div>
        </div>
        )}

        {/* Body */}
        <div className="overflow-y-auto flex-1">
          {mode === 'voice' && (
            <div className="p-6 space-y-4">
              <div className="text-center space-y-2 py-2">
                <button
                  type="button"
                  onClick={handleToggleVoice}
                  className={`mx-auto w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-md ${
                    isListening
                      ? 'bg-rose-500 text-white ring-8 ring-rose-100 animate-pulse'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  }`}
                  aria-label={isListening ? 'Hentikan Perekaman Suara' : 'Mulai Catat Suara'}
                >
                  {isListening ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
                </button>
                <p className="text-xs font-semibold text-slate-700">
                  {isListening ? 'Mendengarkan... silakan ucapkan transaksi Anda' : 'Tekan mikrofon & bicara bahasa Indonesia'}
                </p>
                <p className="text-[11px] text-slate-400">
                  Contoh: &ldquo;makan siang 45 ribu&rdquo; atau &ldquo;gajian 8,5 juta via BCA&rdquo;
                </p>
              </div>

              {voiceError && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                  <span>{voiceError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Atau Ketik Kalimat Transaksi Cepat
                </label>
                <textarea
                  rows={2}
                  value={quickText}
                  onChange={(e) => setQuickText(e.target.value)}
                  placeholder="Contoh: bensin 50rb pakai e-wallet"
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-slate-900"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {VOICE_EXAMPLES.map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => setQuickText(ex)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-[11px] font-medium text-slate-600 transition-colors"
                    >
                      {ex}
                    </button>
                  ))}
                </div>
              </div>

              {parsedVoiceDraft && (
                <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      Hasil Pembacaan Otomatis
                    </span>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-white text-slate-700 border border-emerald-200">
                      {TYPE_LABELS[parsedVoiceDraft.type]}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-slate-500 block text-[10px]">Nominal</span>
                      <span className="font-mono font-bold text-slate-900 text-sm">
                        {parsedVoiceDraft.amount ? formatIDR(parsedVoiceDraft.amount) : 'Belum terdeteksi'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Kategori</span>
                      <span className="font-semibold text-slate-800">{parsedVoiceDraft.category}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Deskripsi</span>
                      <span className="text-slate-800">{parsedVoiceDraft.description}</span>
                    </div>
                    {parsedVoiceDraft.sourceAccount && (
                      <div>
                        <span className="text-slate-500 block text-[10px]">Rekening / Sumber</span>
                        <span className="text-slate-800 font-medium">{parsedVoiceDraft.sourceAccount}</span>
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => applyDraftToForm(parsedVoiceDraft)}
                    className="w-full py-2 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5"
                  >
                    <span>Terapkan ke Form &amp; Cek Ulang</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {mode === 'scan' && (
            <div className="p-6 space-y-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleReceiptFileChange}
                className="hidden"
              />

              {!receiptPreview ? (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full border-2 border-dashed border-slate-300 hover:border-emerald-500 hover:bg-emerald-50/40 rounded-2xl p-8 text-center transition-all flex flex-col items-center gap-2.5"
                >
                  <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">
                      Unggah Foto Struk / Bukti Transfer
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      AI akan membaca toko, total bayar, tanggal &amp; kategori otomatis (JPG/PNG/WebP, maks 6 MB)
                    </p>
                  </div>
                </button>
              ) : (
                <div className="space-y-3">
                  <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-900 max-h-52 flex items-center justify-center">
                    <img
                      src={receiptPreview}
                      alt="Pratinjau Struk"
                      className="max-h-52 w-auto object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setReceiptPreview(null);
                        setScanResult(null);
                        setScanError(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="absolute top-2 right-2 px-2.5 py-1 rounded-lg bg-slate-900/80 text-white text-[11px] font-semibold hover:bg-slate-900 flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Ganti Foto
                    </button>
                  </div>

                  {isScanning && (
                    <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center gap-2.5 text-xs font-semibold text-indigo-800">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sedang membaca struk dengan AI...</span>
                    </div>
                  )}

                  {scanError && (
                    <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 space-y-2">
                      <div className="flex items-start gap-2 text-xs text-rose-800">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                        <span>{scanError}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => receiptPreview && void scanReceiptImage(receiptPreview, receiptMimeType)}
                        className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold"
                      >
                        Coba Pindai Lagi
                      </button>
                    </div>
                  )}

                  {scanResult && !isScanning && (
                    <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5" />
                          Struk Berhasil Dibaca
                        </span>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-white border border-emerald-200 text-slate-700">
                          {scanResult.merchant || 'Merchant'}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-slate-500 block text-[10px]">Total Nominal</span>
                          <span className="font-mono font-bold text-slate-900 text-base">
                            {formatIDR(scanResult.totalAmount || 0)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px]">Kategori</span>
                          <span className="font-semibold text-slate-800">{scanResult.category}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px]">Deskripsi</span>
                          <span className="text-slate-800">{scanResult.description}</span>
                        </div>
                        {scanResult.date && (
                          <div>
                            <span className="text-slate-500 block text-[10px]">Tanggal</span>
                            <span className="font-mono text-slate-800">{scanResult.date}</span>
                          </div>
                        )}
                      </div>

                      {scanResult.items?.length > 0 && (
                        <div className="pt-2 border-t border-emerald-200/70 space-y-1 max-h-24 overflow-y-auto">
                          <span className="text-[10px] font-bold uppercase text-emerald-800 block">
                            Item Terbaca ({scanResult.items.length})
                          </span>
                          {scanResult.items.slice(0, 6).map((item, idx) => (
                            <div key={idx} className="flex justify-between text-[11px] text-slate-700">
                              <span className="truncate pr-2">{item.name}</span>
                              <span className="font-mono shrink-0">{formatIDR(item.price)}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          applyDraftToForm(
                            {
                              type: (['income', 'expense', 'debt_payment', 'asset_buy', 'asset_sell', 'revaluation'].includes(scanResult.type)
                                ? scanResult.type
                                : 'expense') as TransactionType,
                              amount: scanResult.totalAmount,
                              category: scanResult.category,
                              description: scanResult.description || scanResult.merchant,
                              sourceAccount: scanResult.sourceAccount || undefined,
                            },
                            scanResult.date
                          )
                        }
                        className="w-full py-2 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5"
                      >
                        <span>Masukkan ke Form Transaksi</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {mode === 'form' && (
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Transaction Type Segmented Toggle */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Jenis Transaksi
                </label>
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-lg text-xs font-medium">
                  {(Object.keys(TYPE_LABELS) as TransactionType[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setType(key);
                        setCategory(CATEGORY_OPTIONS[key][0]);
                      }}
                      className={`py-1.5 px-2 rounded-md transition-all text-center whitespace-nowrap truncate ${
                        type === key
                          ? 'bg-white text-slate-900 shadow-xs font-semibold'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {TYPE_LABELS[key]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Nominal Input & Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Nominal (Rupiah) <span className="text-rose-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setShowCalculator((prev) => !prev);
                        if (!calcExpr && amount) {
                          setCalcExpr(amount.replace(/[^0-9]/g, ''));
                        }
                      }}
                      className={`text-[11px] font-semibold inline-flex items-center gap-1 px-1.5 py-0.5 rounded transition-colors ${
                        showCalculator
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'text-emerald-700 hover:bg-emerald-50'
                      }`}
                    >
                      <Calculator className="w-3 h-3" />
                      <span>{showCalculator ? 'Tutup Keypad' : 'Kalkulator'}</span>
                    </button>
                  </div>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-400">Rp</span>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: 10.000.000"
                      value={amount}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/[^0-9]/g, '');
                        setAmount(raw ? parseInt(raw, 10).toLocaleString('id-ID') : '');
                        setCalcExpr(raw);
                      }}
                      className="w-full pl-9 pr-3 py-2 text-sm font-mono font-semibold rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tanggal Transaksi <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900 font-mono"
                  />
                </div>
              </div>

              {/* Built-in Arithmetic Calculator Keypad */}
              {showCalculator && (
                <div className="p-3 rounded-xl bg-slate-900 text-white space-y-2">
                  <div className="flex items-center justify-between px-2 py-1.5 rounded-lg bg-slate-800/90 font-mono text-xs min-h-[34px]">
                    <span className="text-slate-300 truncate">{calcExpr || '0'}</span>
                    {calcEvalPreview !== null && (
                      <span className="text-emerald-400 font-bold ml-2 shrink-0">
                        = {calcEvalPreview.toLocaleString('id-ID')}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-4 gap-1.5 text-xs font-mono font-bold">
                    {[
                      { label: 'C', val: 'C', cls: 'bg-rose-600/90 hover:bg-rose-500 text-white' },
                      { label: '÷', val: '÷', cls: 'bg-slate-700 hover:bg-slate-600 text-amber-300' },
                      { label: '×', val: '×', cls: 'bg-slate-700 hover:bg-slate-600 text-amber-300' },
                      { label: '⌫', val: 'BS', cls: 'bg-slate-700 hover:bg-slate-600 text-slate-200', icon: true },
                      { label: '7', val: '7', cls: 'bg-slate-800 hover:bg-slate-700' },
                      { label: '8', val: '8', cls: 'bg-slate-800 hover:bg-slate-700' },
                      { label: '9', val: '9', cls: 'bg-slate-800 hover:bg-slate-700' },
                      { label: '-', val: '-', cls: 'bg-slate-700 hover:bg-slate-600 text-amber-300' },
                      { label: '4', val: '4', cls: 'bg-slate-800 hover:bg-slate-700' },
                      { label: '5', val: '5', cls: 'bg-slate-800 hover:bg-slate-700' },
                      { label: '6', val: '6', cls: 'bg-slate-800 hover:bg-slate-700' },
                      { label: '+', val: '+', cls: 'bg-slate-700 hover:bg-slate-600 text-amber-300' },
                      { label: '1', val: '1', cls: 'bg-slate-800 hover:bg-slate-700' },
                      { label: '2', val: '2', cls: 'bg-slate-800 hover:bg-slate-700' },
                      { label: '3', val: '3', cls: 'bg-slate-800 hover:bg-slate-700' },
                      { label: '=', val: '=', cls: 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 row-span-2' },
                      { label: '0', val: '0', cls: 'bg-slate-800 hover:bg-slate-700 col-span-2' },
                      { label: '000', val: '000', cls: 'bg-slate-800 hover:bg-slate-700 text-emerald-300' },
                    ].map((btn) => (
                      <button
                        key={btn.label}
                        type="button"
                        onClick={() => handleCalcButton(btn.val)}
                        className={`py-2 rounded-lg transition-colors flex items-center justify-center ${btn.cls}`}
                      >
                        {btn.icon ? <Delete className="w-3.5 h-3.5" /> : btn.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Category Dropdown */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kategori Transaksi
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900"
                >
                  {Array.from(
                    new Set([
                      ...(CATEGORY_OPTIONS[type] || []),
                      ...(category ? [category] : []),
                    ])
                  ).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Conditional Asset / Liability Links */}
              {(type === 'asset_buy' || type === 'asset_sell' || type === 'revaluation') && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Aset Terkait (Opsional)
                  </label>
                  <select
                    value={assetId}
                    onChange={(e) => setAssetId(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900"
                  >
                    <option value="">-- Pilih Aset --</option>
                    {assets.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.institutionOrLocation})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {type === 'debt_payment' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Kewajiban / Hutang Terkait
                  </label>
                  <select
                    value={liabilityId}
                    onChange={(e) => setLiabilityId(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900"
                  >
                    <option value="">-- Pilih Pinjaman / KPR --</option>
                    {liabilities.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name} ({l.lender})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Description & Account */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Akun Rekening Sumber
                  </label>
                  <input
                    type="text"
                    value={sourceAccount}
                    onChange={(e) => setSourceAccount(e.target.value)}
                    placeholder="BCA, Mandiri, Jenius..."
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Catatan / Keterangan
                  </label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Deskripsi mutasi..."
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  {isEditing ? 'Simpan Perubahan' : 'Simpan Transaksi'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
