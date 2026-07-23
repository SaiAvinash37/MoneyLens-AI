/**
 * gemini.ts — Core Gemini AI service for MoneyLens product analysis.
 *
 * Uses plain fetch() against the Gemini REST API — no SDK required.
 * API key is read from import.meta.env.VITE_GEMINI_API_KEY (never hardcoded).
 *
 * Usage:
 *   const result = await analyzeProduct({ amazonUrl: 'https://...' });
 *   if ('code' in result) { // GeminiError — handle gracefully }
 *   else { // AnalysisResult — pass to dashboard }
 */

/// <reference types="vite/client" />

import type { ProductInput, AnalysisResult, GeminiError } from '../types/analysis';
import { buildProductPrompt } from '../utils/prompts';

/* ── Constants ───────────────────────────────────────────────────── */

const GEMINI_MODEL = 'gemini-2.0-flash';
const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

/* ── Helpers ─────────────────────────────────────────────────────── */

/**
 * Strips markdown code fences that Gemini occasionally adds despite instructions.
 * Handles: ```json ... ``` and ``` ... ```
 */
function stripMarkdownFences(raw: string): string {
  return raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```\s*$/, '')
    .trim();
}

/**
 * Validates that the parsed object has the minimum required fields.
 * Throws if critical top-level keys are missing.
 */
function validateAnalysisResult(obj: unknown): asserts obj is AnalysisResult {
  if (typeof obj !== 'object' || obj === null) {
    throw new Error('Response is not an object');
  }
  const required = [
    'product', 'smartPurchaseScore', 'priceFairness',
    'reviewIntelligence', 'darkPatterns', 'sustainability',
    'sustainableAlternative', 'longevity',
  ] as const;
  for (const key of required) {
    if (!(key in obj)) {
      throw new Error(`Missing required field: ${key}`);
    }
  }
}

/* ── Main service function ───────────────────────────────────────── */

/**
 * Analyzes a product using the Gemini AI API.
 *
 * @param input - URL(s) or screenshot data for the product
 * @returns AnalysisResult on success, GeminiError on failure
 */
export async function analyzeProduct(
  input: ProductInput
): Promise<AnalysisResult | GeminiError> {

  /* 1 — Validate input ─────────────────────────────────────────── */
  const hasInput =
    input.amazonUrl?.trim() ||
    input.flipkartUrl?.trim() ||
    input.screenshotBase64;

  if (!hasInput) {
    return {
      code: 'EMPTY_INPUT',
      message: 'Please paste a product URL or upload a screenshot first.',
    };
  }

  /* 2 — Validate API key ───────────────────────────────────────── */
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;

  if (!apiKey || apiKey.trim() === '') {
    return {
      code: 'MISSING_API_KEY',
      message: 'Gemini API key is not configured. Set VITE_GEMINI_API_KEY in your .env file.',
    };
  }

  /* 3 — Build request ─────────────────────────────────────────── */
  const prompt = buildProductPrompt(input);

  const endpoint = `${GEMINI_BASE_URL}/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

  const requestBody = {
    contents: [
      {
        parts: [
          { text: prompt },
          // Future: add inlineData for screenshot
          // ...(input.screenshotBase64 ? [{ inlineData: { mimeType: 'image/png', data: input.screenshotBase64 } }] : []),
        ],
      },
    ],
    generationConfig: {
      // Request JSON output from the model
      responseMimeType: 'application/json',
      temperature: 0.4,       // Low temperature for reliable structured output
      topP: 0.9,
      maxOutputTokens: 4096,
    },
  };

  /* 4 — Fetch ─────────────────────────────────────────────────── */
  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
    });
  } catch (networkErr) {
    console.error('[MoneyLens] Network error:', networkErr);
    return {
      code: 'NETWORK_ERROR',
      message: 'Could not reach Gemini. Check your internet connection.',
    };
  }

  /* 5 — Handle HTTP errors ────────────────────────────────────── */
  if (!response.ok) {
    let apiMessage = `HTTP ${response.status}`;
    try {
      const errBody = await response.json() as { error?: { message?: string } };
      apiMessage = errBody?.error?.message ?? apiMessage;
    } catch { /* ignore parse error in error path */ }

    console.error('[MoneyLens] API error:', apiMessage);

    // Surface a clean message for common error codes
    if (response.status === 400) {
      return {
        code: 'API_ERROR',
        message: 'Invalid request sent to Gemini. Please try again.',
      };
    }
    if (response.status === 403 || response.status === 401) {
      return {
        code: 'MISSING_API_KEY',
        message: 'Invalid or missing Gemini API key. Check your .env file.',
      };
    }
    if (response.status === 429) {
      return {
        code: 'API_ERROR',
        message: 'Gemini rate limit reached. Please wait a moment and try again.',
      };
    }
    return {
      code: 'API_ERROR',
      message: `Gemini returned an error: ${apiMessage}`,
    };
  }

  /* 6 — Parse response ────────────────────────────────────────── */
  let rawJson: string;
  try {
    const responseData = await response.json() as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
        finishReason?: string;
      }>;
      error?: { message?: string };
    };

    // Surface Gemini-level errors returned inside a 200 response
    if (responseData.error) {
      return {
        code: 'API_ERROR',
        message: responseData.error.message ?? 'Unknown Gemini error.',
      };
    }

    const candidate = responseData.candidates?.[0];
    if (!candidate) {
      return {
        code: 'API_ERROR',
        message: 'Gemini returned no candidates. The content may have been filtered.',
      };
    }

    // Extract the text part
    rawJson = candidate.content?.parts?.[0]?.text ?? '';

    if (!rawJson.trim()) {
      return {
        code: 'PARSE_ERROR',
        message: 'Gemini returned an empty response.',
      };
    }
  } catch (parseErr) {
    console.error('[MoneyLens] Failed to parse Gemini HTTP response:', parseErr);
    return {
      code: 'PARSE_ERROR',
      message: 'Could not read Gemini response. Please try again.',
    };
  }

  /* 7 — Parse JSON content ─────────────────────────────────────── */
  let analysisResult: unknown;
  try {
    const cleaned = stripMarkdownFences(rawJson);
    analysisResult = JSON.parse(cleaned);
  } catch (jsonErr) {
    console.error('[MoneyLens] JSON parse error. Raw response:', rawJson, jsonErr);
    return {
      code: 'PARSE_ERROR',
      message: 'Gemini returned malformed JSON. Showing demo results instead.',
    };
  }

  /* 8 — Validate shape ────────────────────────────────────────── */
  try {
    validateAnalysisResult(analysisResult);
  } catch (validationErr) {
    console.error('[MoneyLens] Validation error:', validationErr, analysisResult);
    return {
      code: 'PARSE_ERROR',
      message: 'AI response was incomplete. Showing demo results instead.',
    };
  }

  return analysisResult;
}

/* ── Type guard ──────────────────────────────────────────────────── */

/** Returns true if result is a GeminiError (not a successful AnalysisResult). */
export function isGeminiError(
  result: AnalysisResult | GeminiError
): result is GeminiError {
  return 'code' in result;
}
