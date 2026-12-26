"use client";

import { usePrefs } from "@/lib/prefs";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

// The Web Speech API isn't in lib.dom for every TS version, so type the slice we use.
interface RecognitionResult {
  isFinal: boolean;
  0: { transcript: string };
}
interface RecognitionEvent {
  resultIndex: number;
  results: ArrayLike<RecognitionResult>;
}
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: RecognitionEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type RecognitionCtor = new () => Recognition;

function getCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/** The app language decides: Hindi recognition also copes with Hinglish; otherwise Indian English. */
const speechLang = (lang: "en" | "hi") => (lang === "hi" ? "hi-IN" : "en-IN");

const subscribeNoop = () => () => {};

const ERRORS: Record<string, string> = {
  "not-allowed": "Microphone is blocked. Allow it in your browser settings.",
  "service-not-allowed": "Voice isn't available in this browser.",
  "no-speech": "Didn't catch that. Tap the mic and try again.",
  "audio-capture": "No microphone found.",
  network: "Voice needs a connection. Type it instead.",
};

/**
 * Browser speech recognition for the quick-log mic. Interim words stream into `transcript`;
 * the final phrase goes to `onFinal` so the caller can log it straight away.
 */
export function useSpeech(opts: { onFinal: (text: string) => void; onError: (message: string) => void }) {
  const supported = useSyncExternalStore(subscribeNoop, () => getCtor() !== null, () => false);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const recRef = useRef<Recognition | null>(null);
  const finalRef = useRef("");
  const appLang = usePrefs().lang;
  const optsRef = useRef(opts);
  useEffect(() => {
    optsRef.current = opts;
  });

  useEffect(() => () => recRef.current?.abort(), []);

  const stop = useCallback(() => recRef.current?.stop(), []);

  const start = useCallback(() => {
    const Ctor = getCtor();
    if (!Ctor || recRef.current) return;
    const rec = new Ctor();
    rec.lang = speechLang(appLang);
    rec.continuous = false;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    finalRef.current = "";
    let failed = false;
    rec.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalRef.current += r[0].transcript + " ";
        else interim += r[0].transcript;
      }
      setTranscript((finalRef.current + interim).trim());
    };
    rec.onerror = (e) => {
      if (e.error === "aborted") return;
      failed = true;
      optsRef.current.onError(ERRORS[e.error] ?? "Voice didn't work. Type it instead.");
    };
    rec.onend = () => {
      recRef.current = null;
      setListening(false);
      const text = finalRef.current.trim();
      setTranscript("");
      if (text && !failed) optsRef.current.onFinal(text);
    };
    recRef.current = rec;
    setTranscript("");
    setListening(true);
    try {
      rec.start();
    } catch {
      recRef.current = null;
      setListening(false);
    }
  }, [appLang]);

  return { supported, listening, transcript, start, stop };
}
