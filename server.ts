import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json({ limit: '10mb' }));

const MODEL_NAME = 'gemini-helium';

// Initialize GoogleGenAI client on server
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

export interface SpendingAnalysisPayload {
  period: string;
  totalIncome: number;
  totalExpense: number;
  netCashflow: number;
  savingsRate: number;
  categoriesBreakdown: Array<{
    category: string;
    amount: number;
    percentage: number;
    transactionCount: number;
  }>;
  topExpenses: Array<{
    date: string;
    category: string;
    description: string;
    amount: number;
  }>;
  budgetsComparison?: Array<{
    category: string;
    allocated: number;
    spent: number;
    isOverBudget: boolean;
  }>;
  userGoalContext?: string;
}

interface ParsedApiError {
  status: number;
  message: string;
  retryable: boolean;
}

function parseGeminiError(error: any, fallbackMessage: string): ParsedApiError {
  const rawMessage = typeof error?.message === 'string' ? error.message : fallbackMessage;
  let status = typeof error?.status === 'number' ? error.status : 500;
  let innerMessage = rawMessage;
  let innerStatus = '';

  try {
    const parsed = JSON.parse(rawMessage);
    if (parsed?.error) {
      if (typeof parsed.error.code === 'number') status = parsed.error.code;
      if (typeof parsed.error.message === 'string') innerMessage = parsed.error.message;
      if (typeof parsed.error.status === 'string') innerStatus = parsed.error.status;
    }
  } catch {
    // Check if the error message wraps a JSON string
    const jsonMatch = rawMessage.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[0]);
        if (parsed?.error) {
          if (typeof parsed.error.code === 'number') status = parsed.error.code;
          if (typeof parsed.error.message === 'string') innerMessage = parsed.error.message;
          if (typeof parsed.error.status === 'string') innerStatus = parsed.error.status;
        }
      } catch {
        // Ignore nested parse failure
      }
    }
  }

  const combined = `${innerStatus} ${innerMessage}`.toUpperCase();

  if (status === 403 || combined.includes('PERMISSION_DENIED') || combined.includes('API_KEY_INVALID')) {
    return {
      status: status === 400 ? 400 : 403,
      message: 'API key Gemini tidak valid atau belum memiliki akses. Silakan periksa API key di panel Settings > Secrets.',
      retryable: false,
    };
  }

  if (status === 429 || combined.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Kuota API Gemini sedang habis atau terkena batas kecepatan. Silakan tunggu sebentar atau periksa paket API key di Settings > Secrets.',
      retryable: true,
    };
  }

  if (status === 404 || combined.includes('NOT_FOUND')) {
    return {
      status: 404,
      message: `Model AI (${MODEL_NAME}) tidak ditemukan di layanan Gemini. Silakan hubungi pengelola aplikasi.`,
      retryable: false,
    };
  }

  if (status === 503 || combined.includes('UNAVAILABLE') || combined.includes('HIGH DEMAND')) {
    return {
      status: 503,
      message: 'Layanan AI sedang sibuk sementara. Silakan coba kirim pertanyaan kembali dalam beberapa detik.',
      retryable: true,
    };
  }

  const isTransient =
    status >= 500 ||
    combined.includes('DEADLINE_EXCEEDED') ||
    combined.includes('TIMEOUT') ||
    combined.includes('ECONNRESET') ||
    combined.includes('FETCH FAILED');

  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: innerMessage || fallbackMessage,
    retryable: isTransient,
  };
}

function stripMarkdownJsonFence(text: string): string {
  const trimmed = text.trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenceMatch ? fenceMatch[1].trim() : trimmed;
}

type InteractionCreateParams = Exclude<
  Parameters<typeof ai.interactions.create>[0],
  { stream: true }
>;

type InteractionResult = Extract<
  Awaited<ReturnType<typeof ai.interactions.create>>,
  { output_text?: string }
>;

async function createInteractionWithRetry(
  params: InteractionCreateParams & { stream?: false },
  maxAttempts = 3
): Promise<InteractionResult> {
  let lastError: any;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const result = await ai.interactions.create({ ...params, stream: false });
      return result as InteractionResult;
    } catch (err: any) {
      lastError = err;
      const parsed = parseGeminiError(err, 'Gagal menghubungi layanan AI.');
      if (!parsed.retryable || attempt >= maxAttempts) {
        throw err;
      }
      const delayMs = 700 * Math.pow(2, attempt - 1);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

// POST endpoint for AI spending analysis
app.post('/api/ai/spending-analysis', async (req, res) => {
  try {
    const payload: SpendingAnalysisPayload = req.body;

    if (!payload || !payload.categoriesBreakdown) {
      return res.status(400).json({ error: 'Data transaksi tidak lengkap untuk dianalisis.' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error: 'GEMINI_API_KEY belum dikonfigurasi. Silakan periksa API key di panel Settings > Secrets.',
      });
    }

    const promptText = `
Data Keuangan Pengguna (${payload.period}):
- Total Pemasukan: Rp ${Number(payload.totalIncome || 0).toLocaleString('id-ID')}
- Total Pengeluaran: Rp ${Number(payload.totalExpense || 0).toLocaleString('id-ID')}
- Arus Kas Bersih (Surplus/Defisit): Rp ${Number(payload.netCashflow || 0).toLocaleString('id-ID')}
- Rasio Tabungan: ${Number(payload.savingsRate || 0).toFixed(1)}%
${payload.userGoalContext ? `- Konteks Target Finansial: ${payload.userGoalContext}` : ''}

Rincian Pengeluaran per Kategori:
${payload.categoriesBreakdown
  .map(
    (c) =>
      `- ${c.category}: Rp ${Number(c.amount || 0).toLocaleString('id-ID')} (${Number(c.percentage || 0).toFixed(1)}% dari total pengeluaran, ${c.transactionCount} transaksi)`
  )
  .join('\n')}

Pengeluaran Terbesar Terkini:
${(payload.topExpenses || [])
  .map((t) => `- [${t.date}] ${t.category} - ${t.description}: Rp ${Number(t.amount || 0).toLocaleString('id-ID')}`)
  .join('\n')}

${
  payload.budgetsComparison && payload.budgetsComparison.length > 0
    ? `Evaluasi Anggaran Bulanan:
${payload.budgetsComparison
  .map(
    (b) =>
      `- ${b.category}: Terpakai Rp ${Number(b.spent || 0).toLocaleString('id-ID')} dari batas Rp ${Number(b.allocated || 0).toLocaleString('id-ID')} (${b.isOverBudget ? 'MELEBIHI ANGGARAN!' : 'Aman'})`
  )
  .join('\n')}`
    : ''
}

Tugas:
Analisis pola pengeluaran di atas sebagai Financial Planner bersertifikasi independen.
Buat ringkasan teks otomatis mengenai pola pengeluaran bulanan pengguna, identifikasi pos boros/bocor halus, berikan saran penghematan konkret lengkap dengan estimasi rupiah yang bisa dihemat tiap bulan, dan tentukan aksi taktis yang realistis.
`;

    const interaction = await createInteractionWithRetry({
      model: MODEL_NAME,
      input: promptText,
      system_instruction:
        'Anda adalah PortoKaya AI Financial Advisor, penasihat keuangan pribadi profesional Indonesia yang objektif, ramah, suportif, dan fokus pada efisiensi keuangan praktis keluarga dan individu. Berikan wawasan dalam bahasa Indonesia yang ringkas, bernas, dan penuh aksi.',
      store: false,
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            executiveSummary: {
              type: 'string',
              description:
                'Ringkasan teks naratif 2-3 kalimat mengenai pola pengeluaran bulanan pengguna dan kesehatan cashflow saat ini.',
            },
            healthRating: {
              type: 'string',
              description: 'Status disiplin pengeluaran: Sangat Sehat | Sehat & Terkendali | Waspada | Perlu Perbaikan Ketat',
            },
            spendingPatterns: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  observation: { type: 'string' },
                  impact: { type: 'string' },
                },
                required: ['title', 'observation', 'impact'],
              },
              description: '2 sampai 3 pola perilaku belanja utama yang terdeteksi dari data transaksi.',
            },
            flaggedCategories: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  category: { type: 'string' },
                  spentAmount: { type: 'number' },
                  reason: { type: 'string' },
                  urgency: { type: 'string', description: 'Tinggi | Sedang | Rendah' },
                },
                required: ['category', 'spentAmount', 'reason', 'urgency'],
              },
              description: '1 sampai 3 kategori pengeluaran yang paling berpotensi bocor atau melebihi batas wajar.',
            },
            savingRecommendations: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  category: { type: 'string' },
                  actionPlan: { type: 'string' },
                  estimatedMonthlySavings: {
                    type: 'number',
                    description: 'Estimasi nominal penghematan dalam Rupiah per bulan',
                  },
                  effortLevel: { type: 'string', description: 'Mudah | Menengah | Perlu Komitmen' },
                },
                required: ['title', 'category', 'actionPlan', 'estimatedMonthlySavings', 'effortLevel'],
              },
              description: '3 sampai 5 saran penghematan konkret, realistis, dan berorientasi aksi.',
            },
            potentialMonthlySavingsTotal: {
              type: 'number',
              description: 'Total estimasi potensi penghematan per bulan (dalam IDR) jika semua saran diterapkan.',
            },
            actionableNextSteps: {
              type: 'array',
              items: { type: 'string' },
              description: '3 langkah taktis cepat yang dapat dilakukan pengguna minggu ini.',
            },
          },
          required: [
            'executiveSummary',
            'healthRating',
            'spendingPatterns',
            'flaggedCategories',
            'savingRecommendations',
            'potentialMonthlySavingsTotal',
            'actionableNextSteps',
          ],
        },
      },
    });

    const responseText = interaction.output_text;
    if (!responseText) {
      throw new Error('Tidak ada respon teks dari model AI.');
    }

    const parsedData = JSON.parse(stripMarkdownJsonFence(responseText));
    return res.json({
      success: true,
      analysis: parsedData,
      generatedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Error generating AI spending analysis:', error);
    const parsed = parseGeminiError(error, 'Gagal menghasilkan analisis pengeluaran AI.');
    return res.status(parsed.status).json({ error: parsed.message });
  }
});

// POST endpoint for Comprehensive Humorous AI Financial & Asset Analysis
app.post('/api/ai/financial-analysis', async (req, res) => {
  try {
    const {
      period = 'Bulan Berjalan',
      humorTone = 'lucu_roasting',
      spendingData,
      assetsData,
    } = req.body;

    if (!spendingData || !assetsData) {
      return res.status(400).json({ error: 'Data transaksi dan aset harus disertakan.' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error: 'GEMINI_API_KEY belum dikonfigurasi. Silakan periksa API key di panel Settings > Secrets.',
      });
    }

    let toneInstruction =
      'Gaya bahasa gaul Indonesia yang kocak, sedikit roasting santai tapi penuh kasih sayang, analogi lucu (kopi kekinian, dompet megap-megap, self-reward berkedok khilaf, aset nganggur vs produktif). Bikin pengguna tertawa sekaligus tersadar dengan data riil!';
    if (humorTone === 'lucu_gemas') {
      toneInstruction =
        'Gaya bahasa santai, ceria, humoris yang hangat, gemas, dan memotivasi dengan analogi manis tentang keuangan.';
    } else if (humorTone === 'smart_kalem') {
      toneInstruction = 'Gaya bahasa cerdas, jenaka halus, profesional namun tetap santai dan mudah dipahami.';
    }

    const promptText = `
=== DATA KEUANGAN LENGKAP PENGGUNA (${period}) ===

1. ARUS KAS & PENGELUARAN:
- Total Pemasukan: Rp ${Number(spendingData.totalIncome || 0).toLocaleString('id-ID')}
- Total Pengeluaran: Rp ${Number(spendingData.totalExpense || 0).toLocaleString('id-ID')}
- Arus Kas Bersih (Cashflow): Rp ${Number(spendingData.netCashflow || 0).toLocaleString('id-ID')}
- Rasio Tabungan (Savings Rate): ${Number(spendingData.savingsRate || 0).toFixed(1)}%

Rincian Pengeluaran per Kategori:
${(spendingData.categoriesBreakdown || [])
  .map(
    (c: any) =>
      `- ${c.category}: Rp ${Number(c.amount || 0).toLocaleString('id-ID')} (${Number(c.percentage || 0).toFixed(1)}%, ${c.transactionCount || 0} transaksi)`
  )
  .join('\n') || '- Belum ada transaksi pengeluaran'}

Daftar Transaksi Pengeluaran Terbesar:
${(spendingData.topExpenses || [])
  .map(
    (t: any) => `- [${t.date}] ${t.category} - ${t.description}: Rp ${Number(t.amount || 0).toLocaleString('id-ID')}`
  )
  .join('\n') || '- Belum ada transaksi pengeluaran'}

Evaluasi Terhadap Anggaran Bulanan:
${(spendingData.budgetsComparison || [])
  .map(
    (b: any) =>
      `- ${b.category}: Terpakai Rp ${Number(b.spent || 0).toLocaleString('id-ID')} dari plafon Rp ${Number(b.allocated || 0).toLocaleString('id-ID')} (${b.isOverBudget ? 'MELEBIHI ANGGARAN!' : 'Aman'})`
  )
  .join('\n') || '- Belum ada anggaran bulanan'}

2. PORTOFOLIO ASET & KEWAJIBAN:
- Total Nilai Seluruh Aset: Rp ${Number(assetsData.totalAssets || 0).toLocaleString('id-ID')}
- Total Kewajiban / Hutang: Rp ${Number(assetsData.totalLiabilities || 0).toLocaleString('id-ID')}
- Kekayaan Bersih (Net Worth): Rp ${Number(assetsData.netWorth || 0).toLocaleString('id-ID')}

Daftar Aset yang Dimiliki Pengguna:
${(assetsData.assetsList || [])
  .map(
    (a: any) =>
      `- [${a.category}] ${a.name}: Rp ${Number(a.currentValue || 0).toLocaleString('id-ID')} ${a.monthlyYield ? `(Hasil pasif: +Rp ${Number(a.monthlyYield).toLocaleString('id-ID')}/bln)` : ''}`
  )
  .join('\n') || '- Belum ada aset tercatat'}

Daftar Kewajiban / Hutang:
${(assetsData.liabilitiesList || [])
  .map(
    (l: any) =>
      `- [${l.category}] ${l.name} (${l.lender || 'Kreditur'}): Sisa Pokok Rp ${Number(l.currentBalance || 0).toLocaleString('id-ID')}, Cicilan Rp ${Number(l.monthlyPayment || 0).toLocaleString('id-ID')}/bln`
  )
  .join('\n') || '- Belum ada hutang tercatat'}

Target Finansial Pengguna:
${(assetsData.goalsList || [])
  .map(
    (g: any) =>
      `- ${g.title} (${g.category}): Terkumpul Rp ${Number(g.currentAmount || 0).toLocaleString('id-ID')} dari target Rp ${Number(g.targetAmount || 0).toLocaleString('id-ID')}`
  )
  .join('\n') || '- Belum ada target finansial'}

TUGAS UTAMA:
Sebagai Penasihat Keuangan AI yang cerdas sekaligus kocak:
1. Berikan insight cerdas mengenai POLA PENGELUARAN pengguna (identifikasi pos boros, kebocoran halus, kebiasaan belanja berulang).
2. Berikan saran konkret PENGELOLAAN ASET (rebalancing portofolio, pemanfaatan kas nganggur, optimasi investasi saham/emas/properti, strategi pelunasan hutang vs investasi).
3. Gunakan NADA BAHASA: ${toneInstruction}.
`;

    const interaction = await createInteractionWithRetry({
      model: MODEL_NAME,
      input: promptText,
      system_instruction:
        'Anda adalah PortoKaya AI Financial Guru, penasihat keuangan pribadi berwawasan tajam dan jenaka di Indonesia. Gabungkan analisis keuangan CFP profesional dengan gaya bahasa gaul Indonesia yang lucu, relatable, dan penuh candaan segar. Output HARUS murni format JSON sesuai schema.',
      store: false,
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            funnyTitle: { type: 'string' },
            healthRating: { type: 'string' },
            financialMemeQuote: { type: 'string' },
            executiveSummary: { type: 'string' },
            spendingInsights: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  roastOrJoke: { type: 'string' },
                  observation: { type: 'string' },
                  actionableAdvice: { type: 'string' },
                },
                required: ['title', 'roastOrJoke', 'observation', 'actionableAdvice'],
              },
            },
            assetManagementAdvice: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  assetCategory: { type: 'string' },
                  currentCondition: { type: 'string' },
                  humorousTake: { type: 'string' },
                  smartStrategy: { type: 'string' },
                  potentialImpact: { type: 'string' },
                },
                required: ['assetCategory', 'currentCondition', 'humorousTake', 'smartStrategy', 'potentialImpact'],
              },
            },
            flaggedLeaks: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  category: { type: 'string' },
                  spentAmount: { type: 'number' },
                  funnyReason: { type: 'string' },
                  urgency: { type: 'string' },
                },
                required: ['category', 'spentAmount', 'funnyReason', 'urgency'],
              },
            },
            savingAndInvestmentHacks: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  actionPlan: { type: 'string' },
                  estimatedMonthlyImpact: { type: 'number' },
                  funDifficulty: { type: 'string' },
                },
                required: ['title', 'actionPlan', 'estimatedMonthlyImpact', 'funDifficulty'],
              },
            },
            totalPotentialOptimization: { type: 'number' },
            tobatSteps: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          required: [
            'funnyTitle',
            'healthRating',
            'financialMemeQuote',
            'executiveSummary',
            'spendingInsights',
            'assetManagementAdvice',
            'flaggedLeaks',
            'savingAndInvestmentHacks',
            'totalPotentialOptimization',
            'tobatSteps',
          ],
        },
      },
    });

    const responseText = interaction.output_text;
    if (!responseText) {
      throw new Error('Tidak ada respon teks dari model AI.');
    }

    const parsedData = JSON.parse(stripMarkdownJsonFence(responseText));
    parsedData.humorTone = humorTone;

    return res.json({
      success: true,
      analysis: parsedData,
      generatedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Error in /api/ai/financial-analysis:', error);
    const parsed = parseGeminiError(error, 'Gagal menghasilkan analisis keuangan cerdas.');
    return res.status(parsed.status).json({ error: parsed.message });
  }
});

// POST endpoint for Interactive AI Consultation with Funny Guru
app.post('/api/ai/ask-financial-guru', async (req, res) => {
  try {
    const {
      question,
      humorTone = 'lucu_roasting',
      summaryContext = '',
      conversationHistory = [],
    } = req.body;

    if (!question || typeof question !== 'string' || !question.trim()) {
      return res.status(400).json({ error: 'Pertanyaan pengguna harus diisi.' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error: 'GEMINI_API_KEY belum dikonfigurasi. Silakan periksa API key di panel Settings > Secrets.',
      });
    }

    let toneStyle = 'kocak, sedikit roasting ramah tapi sangat solutif dan cerdas';
    if (humorTone === 'lucu_gemas') toneStyle = 'lucu, gemas, hangat dan positif';
    if (humorTone === 'smart_kalem') toneStyle = 'cerdas, elegan dengan humor berkelas';

    const historyText = Array.isArray(conversationHistory) && conversationHistory.length > 0
      ? conversationHistory
          .slice(-8)
          .filter((m: any) => m && typeof m.text === 'string' && (m.role === 'user' || m.role === 'model'))
          .map((m: any) => `${m.role === 'user' ? 'Pengguna' : 'Guru AI'}: ${m.text}`)
          .join('\n')
      : '';

    const promptText = `
Konteks Keuangan Lengkap Pengguna Saat Ini:
${summaryContext || 'Belum ada data keuangan tercatat.'}
${historyText ? `\nRiwayat Percakapan Sebelumnya:\n${historyText}\n` : ''}
Pertanyaan Pengguna Terbaru:
"${question.trim()}"

Instruksi:
Jawablah pertanyaan keuangan di atas secara langsung dan spesifik mengacu pada data keuangan pengguna jika tersedia, sebagai PortoKaya AI Financial Guru dengan gaya yang ${toneStyle}.
Berikan jawaban yang jelas, ada bumbu candaan lucu/relatable Indonesia, tapi SARAN FINANSIAL & MATEMATIKA KEUANGANNYA HARUS 100% AKURAT, BIJAK, DAN REALISTIS.
`;

    const interaction = await createInteractionWithRetry({
      model: MODEL_NAME,
      input: promptText,
      system_instruction:
        'Anda adalah PortoKaya AI Financial Guru, penasihat keuangan jenaka dan jenius di Indonesia. Jawab langsung pertanyaan pengguna (dan kaitkan dengan riwayat percakapan serta angka portofolio nyata bila relevan) dalam bahasa Indonesia gaul/lucu yang menghibur sekaligus memberi solusi finansial tepat sasaran.',
      store: false,
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            answer: {
              type: 'string',
              description: 'Jawaban lengkap, langsung ke pertanyaan pengguna, seru, berbobot dan lucu (2-3 paragraf).',
            },
            funnyKeyTakeaway: {
              type: 'string',
              description: 'Satu kalimat kesimpulan punchline lucu.',
            },
            actionableTips: {
              type: 'array',
              items: { type: 'string' },
              description: '2 sampai 3 tips taktis cepat.',
            },
          },
          required: ['answer', 'funnyKeyTakeaway', 'actionableTips'],
        },
      },
    });

    const responseText = interaction.output_text;
    if (!responseText) {
      throw new Error('Tidak ada respon dari model AI.');
    }

    const parsed = JSON.parse(stripMarkdownJsonFence(responseText));
    return res.json({ success: true, ...parsed });
  } catch (err: any) {
    console.error('Error in /api/ai/ask-financial-guru:', err);
    const parsed = parseGeminiError(err, 'Gagal memproses pertanyaan ke Dukun Finansial AI.');
    return res.status(parsed.status).json({ error: parsed.message });
  }
});

// POST endpoint for AI receipt photo scanning (multimodal)
app.post('/api/ai/parse-receipt', async (req, res) => {
  try {
    const { imageBase64, mimeType } = req.body || {};

    if (!imageBase64 || typeof imageBase64 !== 'string') {
      return res.status(400).json({ error: 'Gambar struk tidak ditemukan. Silakan unggah foto struk terlebih dahulu.' });
    }

    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];
    const safeMimeType = typeof mimeType === 'string' && allowedMimeTypes.includes(mimeType.toLowerCase())
      ? mimeType.toLowerCase()
      : 'image/jpeg';

    const cleanBase64 = imageBase64.replace(/^data:[^;]+;base64,/, '').trim();
    if (!cleanBase64 || cleanBase64.length > 9_000_000) {
      return res.status(400).json({ error: 'Ukuran gambar tidak valid atau terlalu besar (maksimal ~6 MB).' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error: 'GEMINI_API_KEY belum dikonfigurasi. Silakan periksa API key di panel Settings > Secrets.',
      });
    }

    const receiptPrompt = `Analisis gambar struk / nota belanja atau bukti transfer ini.
Ekstrak informasi transaksi dalam format JSON sesuai schema:
- merchant: nama toko, restoran, layanan, atau penerima transfer.
- totalAmount: total nominal akhir yang dibayar dalam Rupiah (angka bulat tanpa titik/koma).
- date: tanggal transaksi format YYYY-MM-DD (jika tidak terbaca, kosongkan string "").
- type: salah satu dari "expense" | "income" | "debt_payment" | "asset_buy".
- category: pilih kategori yang paling sesuai:
  * Untuk expense: "Kebutuhan Pokok & Belanja" | "Utilitas & Listrik" | "Pendidikan & Anak" | "Transport & Bensin" | "Kesehatan & Asuransi" | "Hiburan & Liburan" | "Pajak & Legal"
  * Untuk income: "Gaji & Bonus" | "Hasil Sewa Properti" | "Dividen Saham" | "Kupon Obligasi SBN" | "Bisnis & Freelance" | "Lainnya"
  * Untuk debt_payment: "Cicilan KPR Rumah" | "Cicilan Mobil KKB" | "Pelunasan Kartu Kredit" | "Pinjaman Pribadi"
  * Untuk asset_buy: "Investasi Saham IHSG" | "Reksadana Indeks" | "Emas Batangan Antam" | "Aset Kripto" | "Top Up Deposito"
- description: ringkasan singkat transaksi (misal: "Belanja di Indomaret" atau "Makan di RamenYA").
- sourceAccount: metode bayar jika terlihat (misal: "QRIS", "BCA", "Tunai", atau "").
- items: daftar item singkat yang terbaca (nama & harga).`;

    const interaction = await createInteractionWithRetry({
      model: MODEL_NAME,
      input: [
        {
          type: 'image',
          mime_type: safeMimeType,
          data: cleanBase64,
        },
        {
          type: 'text',
          text: receiptPrompt,
        },
      ],
      system_instruction:
        'Anda adalah pemindai struk dan bukti transaksi Indonesia yang sangat teliti. Ekstrak total akhir (setelah diskon/pajak/biaya admin) dengan akurat. Jangan mengarang angka jika struk tidak terbaca jelas.',
      store: false,
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            merchant: { type: 'string' },
            totalAmount: { type: 'number' },
            date: { type: 'string' },
            type: { type: 'string' },
            category: { type: 'string' },
            description: { type: 'string' },
            sourceAccount: { type: 'string' },
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  price: { type: 'number' },
                },
                required: ['name', 'price'],
              },
            },
          },
          required: ['merchant', 'totalAmount', 'date', 'type', 'category', 'description', 'items'],
        },
      },
    });

    const responseText = interaction.output_text;
    if (!responseText) {
      throw new Error('Tidak ada respon dari model AI saat membaca struk.');
    }

    const parsed = JSON.parse(stripMarkdownJsonFence(responseText));
    return res.json({ success: true, receipt: parsed });
  } catch (err: any) {
    console.error('Error in /api/ai/parse-receipt:', err);
    const parsed = parseGeminiError(err, 'Gagal memindai struk dengan AI.');
    return res.status(parsed.status).json({ error: parsed.message });
  }
});

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Vite middleware in dev or static serving in production
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const disableHmr = process.env.DISABLE_HMR === 'true';

  if (!isProd) {
    if (disableHmr) {
      app.get('/@vite/client', (_req, res) => {
        res.type('application/javascript').send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  const noop = () => {};
  return {
    data: {},
    accept: noop,
    acceptExports: noop,
    dispose: noop,
    prune: noop,
    invalidate: noop,
    on: noop,
    off: noop,
    send: noop,
  };
}
export function injectQuery(url, queryToInject) {
  if (!url.startsWith('.') && !url.startsWith('/')) return url;
  const pathname = url.replace(/[?#].*$/, '');
  const search = url.includes('?') ? url.slice(url.indexOf('?') + 1).replace(/#.*$/, '') : '';
  const hash = url.includes('#') ? url.slice(url.indexOf('#')) : '';
  return pathname + '?' + queryToInject + (search ? '&' + search : '') + hash;
}
export class ErrorOverlay extends HTMLElement {}
`);
      });
    }

    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ...(disableHmr ? { hmr: false, ws: false } : {}),
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PortoKaya full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
