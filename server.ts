import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { GoogleGenAI } from '@google/genai';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '10mb' }));

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function getLangName(lang: unknown): string {
  if (lang === 'kn') return 'Kannada (ಕನ್ನಡ)';
  if (lang === 'hi') return 'Hindi (हिन्दी)';
  return 'English';
}

function safeParseJson<T extends Record<string, unknown>>(raw: string | undefined): T {
  const trimmed = (raw || '').trim();
  if (!trimmed) {
    throw new Error('AI returned an empty response. Please try again.');
  }
  const stripped = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(stripped) as T;
  } catch {
    const start = stripped.indexOf('{');
    const end = stripped.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(stripped.slice(start, end + 1)) as T;
    }
    throw new Error('AI returned an unexpected format. Please try again.');
  }
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('GEMINI_API_KEY')) {
    return { status: 503, message: 'AI service key is not configured on the server.' };
  }
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return { status: 403, message: 'AI API key is invalid or lacks permission. Please verify Settings > Secrets.' };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return { status: 429, message: 'AI rate limit reached. Please wait a moment and try again.' };
  }
  return { status: 500, message: raw || 'Failed to process AI request.' };
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

app.post('/api/ai/parse-entry', async (req: Request, res: Response) => {
  try {
    const { text, mode, language, defaultCurrency, categories } = req.body ?? {};
    if (typeof text !== 'string' || !text.trim() || text.length > 4000) {
      res.status(400).json({ error: 'Please provide valid text (1 to 4000 characters).' });
      return;
    }

    const safeCurrency = typeof defaultCurrency === 'string' && /^[A-Z]{3}$/.test(defaultCurrency) ? defaultCurrency : 'INR';
    const safeCategories = Array.isArray(categories)
      ? categories.filter((c): c is string => typeof c === 'string').slice(0, 25)
      : ['Food & Dining', 'Groceries', 'Transport', 'Bills & Utilities', 'Shopping', 'Health', 'Education', 'Entertainment', 'Salary', 'Freelance', 'Other'];

    const ai = getAiClient();
    const todayIso = new Date().toISOString().slice(0, 10);

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      store: false,
      system_instruction:
        `You are a precise personal finance parser for FinCraft. ` +
        `Extract transaction details from ${mode === 'sms' ? 'a bank/UPI SMS alert' : 'natural language voice or text input (which may be in English, Kannada, or Hindi)'}. ` +
        `Today's date is ${todayIso}. Default currency is ${safeCurrency}. ` +
        `Choose the closest matching category from: ${safeCategories.join(', ')}. ` +
        `If currency symbol ₹ or Rs or INR appears, use INR. If $ or USD, use USD. If € or EUR, use EUR. If £ or GBP, use GBP. ` +
        `Respond strictly as JSON matching the schema. Write the "note" in ${getLangName(language)}.`,
      input: `Parse this ${mode === 'sms' ? 'SMS alert' : 'entry'}:\n"""\n${text.trim()}\n"""`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            type: { type: 'string', enum: ['expense', 'income'] },
            amount: { type: 'number', description: 'Positive numeric transaction amount' },
            currency: { type: 'string', description: '3-letter ISO currency code such as INR, USD, EUR, GBP' },
            category: { type: 'string', description: 'Best matching category name from the provided list' },
            merchant: { type: 'string', description: 'Merchant, payee, or source name' },
            note: { type: 'string', description: 'Short clean summary note' },
            date: { type: 'string', description: 'YYYY-MM-DD date string' },
            confidence: { type: 'number', description: 'Confidence between 0 and 1' },
          },
          required: ['type', 'amount', 'currency', 'category', 'merchant', 'note', 'date', 'confidence'],
        },
      },
    });

    const parsed = safeParseJson(interaction.output_text);
    res.json({ parsed });
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

app.post('/api/ai/scan-receipt', async (req: Request, res: Response) => {
  try {
    const { imageBase64, mimeType, language, defaultCurrency, categories } = req.body ?? {};
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
    if (typeof imageBase64 !== 'string' || !imageBase64 || imageBase64.length > 9_000_000) {
      res.status(400).json({ error: 'Valid receipt image data is required (under 6MB).' });
      return;
    }
    if (typeof mimeType !== 'string' || !allowedMimes.includes(mimeType)) {
      res.status(400).json({ error: 'Unsupported image format. Please upload JPG, PNG, or WebP.' });
      return;
    }

    const safeCurrency = typeof defaultCurrency === 'string' && /^[A-Z]{3}$/.test(defaultCurrency) ? defaultCurrency : 'INR';
    const safeCategories = Array.isArray(categories)
      ? categories.filter((c): c is string => typeof c === 'string').slice(0, 25)
      : ['Food & Dining', 'Groceries', 'Transport', 'Bills & Utilities', 'Shopping', 'Health', 'Education', 'Entertainment', 'Other'];

    const ai = getAiClient();
    const todayIso = new Date().toISOString().slice(0, 10);

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      store: false,
      system_instruction:
        `You are an OCR receipt scanner for FinCraft. Extract the merchant name, total amount paid, currency, date (YYYY-MM-DD, fallback ${todayIso}), ` +
        `best category from [${safeCategories.join(', ')}], and a concise itemized note in ${getLangName(language)}. ` +
        `Default currency is ${safeCurrency} if not printed.`,
      input: [
        {
          type: 'image',
          mime_type: mimeType,
          data: imageBase64,
        },
        {
          type: 'text',
          text: 'Extract the receipt total, merchant, currency, date, category, and brief item summary as JSON.',
        },
      ],
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            type: { type: 'string', enum: ['expense', 'income'] },
            amount: { type: 'number' },
            currency: { type: 'string' },
            category: { type: 'string' },
            merchant: { type: 'string' },
            note: { type: 'string' },
            date: { type: 'string' },
          },
          required: ['type', 'amount', 'currency', 'category', 'merchant', 'note', 'date'],
        },
      },
    });

    const parsed = safeParseJson(interaction.output_text);
    res.json({ parsed });
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

app.post('/api/ai/tutor', async (req: Request, res: Response) => {
  try {
    const { message, language, history, financialContext } = req.body ?? {};
    if (typeof message !== 'string' || !message.trim() || message.length > 2000) {
      res.status(400).json({ error: 'Please enter a valid question (up to 2000 characters).' });
      return;
    }

    const ai = getAiClient();
    const langName = getLangName(language);
    const contextSummary = financialContext && typeof financialContext === 'object'
      ? `User financial snapshot: Currency=${String(financialContext.currency || 'INR')}, ` +
        `Monthly Income=${Number(financialContext.monthlyIncome || 0)}, ` +
        `Monthly Budget=${Number(financialContext.monthlyBudget || 0)}, ` +
        `Spent This Month=${Number(financialContext.totalSpent || 0)}, ` +
        `Net Balance=${Number(financialContext.totalBalance || 0)}, ` +
        `Active Savings Goals=${Number(financialContext.goalsCount || 0)}.`
      : '';

    const priorTurns = Array.isArray(history)
      ? history
          .filter((h): h is { role: string; text: string } => h && typeof h.role === 'string' && typeof h.text === 'string')
          .slice(-8)
          .map((h) => `${h.role === 'user' ? 'Learner' : 'Tutor'}: ${h.text.slice(0, 600)}`)
          .join('\n')
      : '';

    const promptInput = priorTurns
      ? `Recent conversation:\n${priorTurns}\n\nLearner's new question:\n${message.trim()}`
      : message.trim();

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      store: false,
      system_instruction:
        `You are FinCraft's warm, practical personal finance tutor. ` +
        `Always respond exclusively in ${langName}. ` +
        `Explain concepts clearly with concrete everyday examples, actionable steps, and calm encouragement. ` +
        `Keep answers concise (2-4 short paragraphs or clear bullet points). Do not give regulated stock-pick promises. ` +
        contextSummary,
      input: promptInput,
    });

    res.json({ reply: interaction.output_text || '' });
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

app.post('/api/ai/fraud-check', async (req: Request, res: Response) => {
  try {
    const { content, checkType, language } = req.body ?? {};
    if (typeof content !== 'string' || !content.trim() || content.length > 3000) {
      res.status(400).json({ error: 'Please paste a UPI ID, SMS message, or URL to analyze (up to 3000 characters).' });
      return;
    }

    const ai = getAiClient();
    const langName = getLangName(language);

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      store: false,
      system_instruction:
        `You are FinCraft's Scam & Fraud Shield analyzer specializing in digital payments (UPI collect-request scams, fake KYC SMS, phishing links, lookalike domains, fake customer-care numbers, QR code receive-money traps, lottery/job scams). ` +
        `Analyze the user's submitted ${typeof checkType === 'string' ? checkType : 'item'} objectively. ` +
        `Return a structured JSON risk assessment with all text fields written clearly in ${langName}.`,
      input: `Analyze this for scam or fraud indicators:\n"""\n${content.trim()}\n"""`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            riskLevel: { type: 'string', enum: ['safe', 'caution', 'high_risk'] },
            score: { type: 'number', description: 'Risk score from 0 (completely safe) to 100 (definite scam)' },
            verdictTitle: { type: 'string' },
            summary: { type: 'string' },
            redFlags: { type: 'array', items: { type: 'string' } },
            safeNextSteps: { type: 'array', items: { type: 'string' } },
          },
          required: ['riskLevel', 'score', 'verdictTitle', 'summary', 'redFlags', 'safeNextSteps'],
        },
      },
    });

    const rawAssessment = safeParseJson<Record<string, unknown>>(interaction.output_text);
    const assessment = {
      riskLevel:
        rawAssessment.riskLevel === 'high_risk' || rawAssessment.riskLevel === 'caution'
          ? rawAssessment.riskLevel
          : 'safe',
      score: Math.max(0, Math.min(100, Number(rawAssessment.score) || 0)),
      verdictTitle: String(rawAssessment.verdictTitle || ''),
      summary: String(rawAssessment.summary || ''),
      redFlags: Array.isArray(rawAssessment.redFlags) ? rawAssessment.redFlags.map(String) : [],
      safeNextSteps: Array.isArray(rawAssessment.safeNextSteps) ? rawAssessment.safeNextSteps.map(String) : [],
    };
    res.json({ assessment });
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ...(process.env.DISABLE_HMR === 'true' ? { hmr: false, ws: false as const } : {}),
      },
      appType: 'spa',
    });
    if (process.env.DISABLE_HMR === 'true') {
      app.get('/@vite/client', async (_req: Request, res: Response, next: express.NextFunction) => {
        try {
          const transformed = await vite.transformRequest('/@vite/client');
          if (!transformed?.code) {
            next();
            return;
          }
          const code = transformed.code
            .replace(
              'transport.connect(createHMRHandler(handleMessage));',
              '/* HMR WebSocket disabled in this environment */'
            )
            .replace(
              /this\.transport\.send\(payload\)\.catch\(\(err\)\s*=>\s*\{\s*this\.logger\.error\(err\);\s*\}\);/,
              '/* HMR send disabled in this environment */'
            );
          res.set('Cache-Control', 'no-store').type('application/javascript').send(code);
        } catch {
          next();
        }
      });
    }
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.use((err: unknown, _req: Request, res: Response, _next: express.NextFunction) => {
    console.error('Server error:', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  const httpServer = app.listen(PORT, '0.0.0.0', () => {
    console.log(`FinCraft server running on http://0.0.0.0:${PORT}`);
  });
  httpServer.keepAliveTimeout = 65000;
  httpServer.headersTimeout = 66000;
}

startServer();
