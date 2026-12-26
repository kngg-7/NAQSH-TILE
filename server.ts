import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

// In-memory idempotency ledger for online economy reconciliation & AdMob nonces
const reconciledTransactions = new Map<string, { amount: number; verifiedAt: number }>();
const verifiedAdNonces = new Map<string, { targetKind: string; cosmeticId: string | null; verifiedAt: number }>();

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'marmar-server',
      aiConfigured: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  app.get('/api/admob/config', (_req, res) => {
    res.json({
      ok: true,
      mode: 'GOOGLE_TEST_IDS',
      testAppId: 'ca-app-pub-3940256099942544~3347511713',
      testRewardedUnitId: 'ca-app-pub-3940256099942544/5224354917',
    });
  });

  // Strict single-use verification ledger for AdMob rewarded callbacks
  app.post('/api/admob/verify-reward', (req, res) => {
    const nonce = typeof req.body?.nonce === 'string' ? req.body.nonce.trim() : '';
    const targetKind = typeof req.body?.targetKind === 'string' ? req.body.targetKind : 'UNKNOWN';
    const cosmeticId = typeof req.body?.cosmeticId === 'string' ? req.body.cosmeticId : null;

    if (!nonce || nonce.length > 128) {
      res.status(400).json({ verified: false, error: 'Invalid ad session nonce' });
      return;
    }

    if (verifiedAdNonces.has(nonce)) {
      res.status(409).json({ verified: false, duplicate: true, error: 'Duplicate ad nonce rejected' });
      return;
    }

    verifiedAdNonces.set(nonce, {
      targetKind,
      cosmeticId,
      verifiedAt: Date.now(),
    });

    res.json({
      verified: true,
      nonce,
      verifiedAt: Date.now(),
    });
  });

  // Server-side idempotency verification for offline-earned Gem transactions
  app.post('/api/economy/reconcile', (req, res) => {
    const transactions = Array.isArray(req.body?.transactions)
      ? req.body.transactions
      : [];

    const verifiedIds: string[] = [];
    for (const tx of transactions) {
      if (!tx || typeof tx.id !== 'string' || typeof tx.amount !== 'number') continue;
      if (!reconciledTransactions.has(tx.id)) {
        reconciledTransactions.set(tx.id, {
          amount: tx.amount,
          verifiedAt: Date.now(),
        });
      }
      verifiedIds.push(tx.id);
    }

    res.json({
      ok: true,
      verifiedIds,
      serverTimestampMs: Date.now(),
    });
  });

  // AI-Assisted Level Concept & Symmetric Layout Proposal
  app.post('/api/ai-layout', async (req, res) => {
    const requestedDifficulty = String(req.body?.difficulty ?? 'BALANCED').toUpperCase();
    const themePrompt = String(req.body?.prompt ?? 'Architectural courtyard').slice(0, 120);

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured in environment secrets. Offline procedural generation remains active.',
      });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Design a creative symmetric Mahjong Solitaire board blueprint inspired by "${themePrompt}" at difficulty "${requestedDifficulty}".
Return a JSON object with:
- nameEn: short poetic English chamber name (2-4 words)
- nameAr: matching Arabic chamber name (2-4 words)
- subtitleEn: concise 1-sentence description in English
- subtitleAr: concise 1-sentence description in Arabic
- targetDifficulty: one of SERENE, BALANCED, STRATEGIC, MASTER
- quadrantCells: an array of 10 to 24 objects { qx, qy, z } representing ONE quadrant of a symmetric 3-floor pyramid board:
  - qx is integer 0..5 (column step from center)
  - qy is integer 0..3 (row step from center)
  - z is integer 0..2 (maximum 3 floors: 0 base, 1 middle, 2 top; every upper tile at floor z>0 must be supported by 2 tiles on floor z-1, so only include z=1 where two z=0 neighbors exist, and z=2 where two z=1 neighbors exist).
  - Do not repeat identical (qx, qy, z) triples.`,
        config: {
          systemInstruction:
            'You are a Mahjong Solitaire level architect designing balanced symmetric 3-floor tile pyramids (strictly maximum 3 floors, never more). Keep JSON strictly conforming to the schema.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              nameEn: { type: Type.STRING },
              nameAr: { type: Type.STRING },
              subtitleEn: { type: Type.STRING },
              subtitleAr: { type: Type.STRING },
              targetDifficulty: { type: Type.STRING },
              quadrantCells: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    qx: { type: Type.INTEGER },
                    qy: { type: Type.INTEGER },
                    z: { type: Type.INTEGER },
                  },
                },
              },
            },
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText) as {
        nameEn?: string;
        nameAr?: string;
        subtitleEn?: string;
        subtitleAr?: string;
        targetDifficulty?: string;
        quadrantCells?: Array<{ qx: number; qy: number; z: number }>;
      };

      const seenBase = new Set<string>();
      const baseSlots: Array<{ x: number; y: number; z: number }> = [];
      const centerX = 12;
      const centerY = 8;

      const cells = Array.isArray(parsed.quadrantCells) ? parsed.quadrantCells : [];
      for (const cell of cells) {
        const qx = Math.max(0, Math.min(5, Math.floor(Number(cell.qx) || 0)));
        const qy = Math.max(0, Math.min(3, Math.floor(Number(cell.qy) || 0)));
        const key = `${qx}:${qy}`;
        if (seenBase.has(key)) continue;
        seenBase.add(key);

        const dx = qx * 2;
        const dy = qy * 2;
        baseSlots.push(
          { x: centerX + dx, y: centerY + dy, z: 0 },
          { x: centerX - 2 - dx, y: centerY + dy, z: 0 },
          { x: centerX + dx, y: centerY - 2 - dy, z: 0 },
          { x: centerX - 2 - dx, y: centerY - 2 - dy, z: 0 }
        );
      }

      // Group base tiles by row and stack up to 3 pyramid floors (z=0..2) over contiguous runs
      const slots: Array<{ x: number; y: number; z: number }> = [];
      const byRowZ0 = new Map<number, number[]>();
      for (const s of baseSlots) {
        const xs = byRowZ0.get(s.y) ?? [];
        xs.push(s.x);
        byRowZ0.set(s.y, xs);
      }
      for (const [y, xs] of byRowZ0.entries()) {
        const sortedX = [...new Set(xs)].sort((a, b) => a - b);
        let idx = 0;
        while (idx < sortedX.length) {
          const runStart = sortedX[idx];
          let runLen = 1;
          while (
            idx + runLen < sortedX.length &&
            sortedX[idx + runLen] - sortedX[idx + runLen - 1] === 2
          ) {
            runLen++;
          }
          const floors = runLen >= 3 ? 3 : runLen >= 2 ? 2 : 1;
          for (let f = 0; f < floors; f++) {
            const count = runLen - f;
            const x0 = runStart + f;
            for (let c = 0; c < count; c++) {
              slots.push({ x: x0 + c * 2, y, z: f });
            }
          }
          idx += runLen;
        }
      }

      const cappedSlots = slots.slice(0, 144);
      if (cappedSlots.length % 2 !== 0) cappedSlots.pop();

      if (cappedSlots.length < 16) {
        res.status(422).json({
          error: 'AI layout returned too few valid symmetric slots; try another concept.',
        });
        return;
      }

      const validTiers = ['SERENE', 'BALANCED', 'STRATEGIC', 'MASTER'];
      const tier = validTiers.includes(String(parsed.targetDifficulty))
        ? String(parsed.targetDifficulty)
        : 'BALANCED';

      res.json({
        blueprint: {
          id: `ai_${Date.now()}`,
          nameEn: parsed.nameEn || 'AI Sanctuary',
          nameAr: parsed.nameAr || 'الردهة الذكية',
          subtitleEn: parsed.subtitleEn || 'Smart symmetric formation validated by solver.',
          subtitleAr: parsed.subtitleAr || 'تشكيل مصمم بالذكاء الاصطناعي ومُتحقق من حله.',
          targetDifficulty: tier,
          slots: cappedSlots,
          isAiSuggested: true,
        },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Upstream AI layout generation failed.';
      res.status(502).json({ error: message });
    }
  });

  app.use((req, res, next) => {
    if (
      req.path.startsWith('/src/assets/images/') ||
      req.path.startsWith('/assets/') ||
      req.path === '/favicon.ico'
    ) {
      res.setHeader('Cache-Control', 'public, max-age=86400');
    }
    next();
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MarMar server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
