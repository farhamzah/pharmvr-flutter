import React, { useState, useEffect, useCallback } from 'react';

interface ViraVoiceInputProps {
  onResult: (text: string) => void;
  isListening?: boolean;
  onListeningChange?: (isListening: boolean) => void;
}

// Periksa dukungan browser (Safari menggunakan webkitSpeechRecognition)
const SpeechRecognitionAPI =
  (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
const isSpeechRecognitionSupported = !!SpeechRecognitionAPI;

/**
 * ViraVoiceInput
 * 
 * Komponen input suara menggunakan SpeechRecognition API (id-ID).
 * Aman terhadap browser yang tidak mendukung (fallback ke notifikasi).
 */
export default function ViraVoiceInput({ onResult, onListeningChange }: ViraVoiceInputProps) {
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    if (!isSpeechRecognitionSupported) return;

    const rec = new SpeechRecognitionAPI();
    rec.lang = 'id-ID';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.continuous = false;

    rec.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      onResult(transcript);
    };

    rec.onend = () => {
      setIsListening(false);
      onListeningChange?.(false);
    };

    rec.onerror = (event: any) => {
      console.warn('[Vira STT] Error:', event.error);
      setIsListening(false);
      onListeningChange?.(false);
    };

    setRecognition(rec);
    return () => rec.abort();
  }, []);

  const toggleListening = useCallback(() => {
    if (!recognition) return;
    if (isListening) {
      recognition.stop();
    } else {
      recognition.start();
      setIsListening(true);
      onListeningChange?.(true);
    }
  }, [recognition, isListening]);

  if (!isSpeechRecognitionSupported) {
    return (
      <button
        type="button"
        aria-label="Input suara tidak tersedia"
        title="Input suara tidak didukung di browser ini. Silakan gunakan input teks."
        style={micButtonStyle(false, true)}
        disabled
      >
        🎤
      </button>
    );
  }

  return (
    <button
      type="button"
      aria-label={isListening ? 'Berhenti mendengarkan' : 'Tanya Vira dengan suara'}
      onClick={toggleListening}
      title={isListening ? 'Klik untuk berhenti mendengarkan' : 'Klik untuk berbicara ke Vira (id-ID)'}
      style={micButtonStyle(isListening, false)}
    >
      {isListening ? '⏹' : '🎤'}
    </button>
  );
}

const micButtonStyle = (active: boolean, disabled: boolean): React.CSSProperties => ({
  background: active ? 'rgba(239, 68, 68, 0.3)' : 'rgba(14, 165, 233, 0.2)',
  border: `1px solid ${active ? '#ef4444' : '#0ea5e9'}`,
  borderRadius: '50%',
  width: '40px',
  height: '40px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: disabled ? 'not-allowed' : 'pointer',
  fontSize: '16px',
  flexShrink: 0,
  opacity: disabled ? 0.4 : 1,
  animation: active ? 'pulse 1s infinite' : 'none',
  transition: 'all 0.2s ease',
});
