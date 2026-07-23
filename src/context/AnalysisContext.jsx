/**
 * AnalysisContext.jsx — Shares Gemini analysis results between
 * LandingPage (producer) and DashboardPage (consumer).
 *
 * State:
 *   analysisResult  – structured JSON result (from Phase 4 path), null = demo mode
 *   rawResponse     – raw text string returned by gemini.js analyzeProduct()
 *   analysisInput   – URL / filename used to trigger the analysis
 */

import { createContext, useContext, useState } from 'react';

/* ── Context shape ───────────────────────────────────────────────── */
const AnalysisContext = createContext({
  /** Structured JSON result from Gemini, or null for demo mode. */
  analysisResult: null,
  setAnalysisResult: (_result) => {},
  /** Raw text string exactly as returned by analyzeProduct() in gemini.js. */
  rawResponse: null,
  setRawResponse: (_text) => {},
  /** True while Gemini is actively fetching. */
  isAnalyzing: false,
  setIsAnalyzing: (_v) => {},
  /** The URL / filename that triggered the analysis (shown in AnalysisScreen). */
  analysisInput: '',
  setAnalysisInput: (_v) => {},
});

/* ── Provider ────────────────────────────────────────────────────── */
export function AnalysisProvider({ children }) {
  const [analysisResult, setAnalysisResult] = useState(null);
  const [rawResponse, setRawResponse] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisInput, setAnalysisInput] = useState('');

  return (
    <AnalysisContext.Provider
      value={{
        analysisResult,
        setAnalysisResult,
        rawResponse,
        setRawResponse,
        isAnalyzing,
        setIsAnalyzing,
        analysisInput,
        setAnalysisInput,
      }}
    >
      {children}
    </AnalysisContext.Provider>
  );
}

/* ── Hook ────────────────────────────────────────────────────────── */
/**
 * Access the shared analysis state from any component.
 * Must be used inside <AnalysisProvider>.
 */
export function useAnalysis() {
  return useContext(AnalysisContext);
}
