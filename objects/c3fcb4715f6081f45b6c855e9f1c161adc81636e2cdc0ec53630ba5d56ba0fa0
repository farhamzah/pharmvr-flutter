import React, { useState, useEffect, useRef, useCallback } from 'react';
import { getViraAnswer } from './ViraKnowledgeBase';
import { speakVira, stopVira, muteVira, unmuteVira, isViraMuted, isTTSSupported, hasViraVoice } from './ViraSpeechService';
import ViraSubtitleBubble from './ViraSubtitleBubble';
import ViraVoiceInput from './ViraVoiceInput';
import { useAppStore } from '../../stores/useAppStore';

interface ChatMessage {
  role: 'vira' | 'user';
  text: string;
  id: number;
}

const VIRA_GREETING = 'Halo, selamat datang di PharmVR. Saya Vira, asisten virtual Anda. Saya siap membantu menjelaskan alur pembelajaran farmasi industri berbasis CPOB dan GMP. Silakan tanya saya apa saja tentang proses di fasilitas ini.';
const FACTORY_GREETING = 'Halo, saya Vira. Saya bisa membantu mencari ruangan, menjelaskan CPOB, dan mengenalkan peralatan di PharmVR.';
const PREMIUM_GREETING = 'Halo, saya Vira. Pintu kiri menuju Learning Gallery. Pintu tengah menuju Lobby Pabrik. Pintu kanan menuju ruang Progres Saya. Hak belajar mengikuti akun PharmVR. Silakan bertanya tentang fasilitas, CPOB, atau peralatan.';

interface ViraChatUIProps {
  isOpen: boolean;
  onClose: () => void;
  onOpen?: () => void;
  embedded?: boolean;
  embeddedLobby?: 'factory' | 'premium';
  answerQuestion?: (question: string) => string | Promise<string>;
  suggestions?: readonly string[];
}

/**
 * ViraChatUI
 * Panel chat Vira — dikendalikan dari luar (diklik badan Vira di lobi 3D).
 */
export default function ViraChatUI({ isOpen, onClose, onOpen, embedded = false, embeddedLobby = 'factory',
  answerQuestion = getViraAnswer, suggestions }: ViraChatUIProps) {
  const setViraChatOpen = useAppStore(state => state.setViraChatOpen);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isMuted, setIsMuted] = useState(() => embedded && isViraMuted());
  const [voiceAvailable, setVoiceAvailable] = useState(hasViraVoice);
  const [subtitle, setSubtitle] = useState('');
  const [subtitleVisible, setSubtitleVisible] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const subtitleTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const messageIdRef = useRef(0);
  const greetingSpokenRef = useRef(false);
  const conversation = useRef(0);
  const lastReply = messages.reduce((latest, message) => message.role === 'vira' ? message.text : latest, '');
  const embeddedGreeting = embeddedLobby === 'premium' ? PREMIUM_GREETING : FACTORY_GREETING;

  // ─── AUTO SCROLL ───────────────────────────────────────────────────────────
  useEffect(() => {
    if (embedded) {
      const content = contentRef.current;
      if (content && messages.length > 1) content.scrollTop = content.scrollHeight;
      return;
    }
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [embedded, messages]);

  // ─── FUNGSI SUBTITLE ───────────────────────────────────────────────────────
  const showSubtitle = useCallback((text: string) => {
    clearTimeout(subtitleTimerRef.current);
    setSubtitle(text);
    setSubtitleVisible(true);
  }, []);

  const hideSubtitle = useCallback(() => {
    subtitleTimerRef.current = setTimeout(() => {
      setSubtitleVisible(false);
    }, 1500); // Delay hilang subtitle
  }, []);

  // ─── FUNGSI BERBICARA VIRA ─────────────────────────────────────────────────
  const viiraSpeak = useCallback((text: string) => {
    showSubtitle(text);
    speakVira(text, undefined, hideSubtitle);
  }, [showSubtitle, hideSubtitle]);

  // ─── MENAMBAH PESAN VIRA ───────────────────────────────────────────────────
  const addViraMessage = useCallback((text: string, speak = true) => {
    const id = ++messageIdRef.current;
    setMessages(prev => [...prev, { role: 'vira', text, id }]);
    if (speak) viiraSpeak(text);
  }, [viiraSpeak]);

  // ─── SAPAAN AWAL (GREETING) ────────────────────────────────────────────────
  // Greeting diaktifkan oleh event dari LobbyAudio (interaksi pertama user)
  useEffect(() => {
    if (embedded) return;
    const handleFirstInteraction = () => {
      if (!greetingSpokenRef.current) {
        greetingSpokenRef.current = true;
        // Tunda sedikit agar musik lobi sempat mulai lebih dulu
        setTimeout(() => {
          showSubtitle(VIRA_GREETING);
          speakVira(VIRA_GREETING, undefined, hideSubtitle);
        }, 1500);
      }
      window.removeEventListener('vira-lobby-ready', handleFirstInteraction);
    };
    window.addEventListener('vira-lobby-ready', handleFirstInteraction);
    return () => window.removeEventListener('vira-lobby-ready', handleFirstInteraction);
  }, [embedded, showSubtitle, hideSubtitle]);

  // ─── BUKA CHAT: Tampilkan riwayat sambutan jika belum ada, TANPA bicara lagi ─
  useEffect(() => {
    if (isOpen) {
      // Jika belum ada pesan sama sekali, tambahkan teks sambutan (diam, tidak bicara)
      if (messages.length === 0) {
        const id = ++messageIdRef.current;
        setMessages([{ role: 'vira', text: embedded ? embeddedGreeting : VIRA_GREETING, id }]);
      }
      const timer = setTimeout(() => {
        const focus = embedded && window.matchMedia('(pointer: coarse)').matches ? closeRef : inputRef;
        focus.current?.focus({preventScroll: embedded});
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [embedded, embeddedGreeting, isOpen]);

  useEffect(() => {
    if (!embedded || !isOpen) return;
    return () => {
      conversation.current += 1;
      clearTimeout(subtitleTimerRef.current);
      stopVira();
      setSubtitleVisible(false);
      setIsListening(false);
      setIsThinking(false);
    };
  }, [embedded, isOpen]);

  useEffect(() => {
    if (!embedded || !isOpen || !isTTSSupported()) return;
    const refresh = () => setVoiceAvailable(hasViraVoice());
    refresh();
    window.speechSynthesis.addEventListener('voiceschanged', refresh);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', refresh);
  }, [embedded, isOpen]);

  // ─── KIRIM PERTANYAAN ──────────────────────────────────────────────────────
  const handleSubmit = useCallback(async (question: string) => {
    const trimmed = question.trim();
    if (!trimmed) return;
    const turn = conversation.current;

    const id = ++messageIdRef.current;
    setMessages(prev => [...prev, { role: 'user', text: trimmed, id }]);
    setInput('');
    setIsThinking(true);
    window.dispatchEvent(new CustomEvent('vira-thinking-start', { detail: { question: trimmed } }));

    try {
      const answer = await answerQuestion(trimmed);
      if (turn !== conversation.current) return;
      setIsThinking(false);
      window.dispatchEvent(new CustomEvent('vira-thinking-end'));
      addViraMessage(answer);
    } catch (err) {
      if (turn !== conversation.current) return;
      // Safety: selalu reset isThinking agar input tidak terkunci
      console.error('[Vira] getViraAnswer error:', err);
      setIsThinking(false);
      window.dispatchEvent(new CustomEvent('vira-thinking-end'));
      addViraMessage('Maaf, ada gangguan teknis. Coba lagi beberapa saat.');
    } finally {
      // Kembalikan fokus ke input setelah jawaban diterima
      setTimeout(() => {
        if (turn === conversation.current && (!embedded || !window.matchMedia('(pointer: coarse)').matches))
          inputRef.current?.focus({preventScroll: embedded});
      }, 100);
    }
  }, [addViraMessage, answerQuestion, embedded]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSubmit(input);
  };

  // ─── INPUT SUARA MASUK KE CHAT ─────────────────────────────────────────────
  const handleVoiceResult = (text: string) => {
    handleSubmit(text);
  };

  const handleListeningChange = (nextListening: boolean) => {
    setIsListening(nextListening);
    window.dispatchEvent(new CustomEvent(nextListening ? 'vira-listening-start' : 'vira-listening-end'));
  };

  // ─── MUTE/UNMUTE ──────────────────────────────────────────────────────────
  const handleToggleMute = () => {
    if (isMuted) {
      unmuteVira();
      setIsMuted(false);
    } else {
      muteVira();
      setIsMuted(true);
      setSubtitleVisible(false);
    }
  };

  const handleClose = () => {
    onClose();
    stopVira();
    setIsListening(false);
    window.dispatchEvent(new CustomEvent('vira-listening-end'));
    window.dispatchEvent(new CustomEvent('vira-thinking-end'));
    setSubtitleVisible(false);
  };

  return (
    <>
      {/* ─── SUBTITLE OVERLAY ─────────────────────────────────────────────── */}
      {!embedded && <ViraSubtitleBubble text={subtitle} visible={subtitleVisible && !isMuted} />}

      {/* ─── PANEL CHAT (muncul hanya saat isOpen = true) ─────────────────── */}
      {!isOpen && !embedded && (
        <button
          type="button"
          onClick={() => {
            setViraChatOpen(true);
            onOpen?.();
            window.dispatchEvent(new CustomEvent('vira-lobby-ready'));
          }}
          style={askButtonStyle}
          title="Buka chat Vira"
        >
          <span style={askButtonPulseStyle} />
          Ask Vira
        </button>
      )}

      {isOpen && (
        <div className={embedded ? 'vira-chat-panel r06-vira-chat' : 'vira-chat-panel'}
          style={embedded ? undefined : panelStyle} onClick={e => e.stopPropagation()}>

          {/* Header */}
          <div className="vira-chat-head" style={embedded ? undefined : headerStyle}>
            <div className="vira-chat-persona" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {embedded ? <img className="vira-chat-avatar" src="/assets/vira.png" alt="" width="48" height="48" />
                : <div style={statusDotStyle} />}
              <div className="vira-chat-persona-copy">
                {embedded && <span className="vira-chat-eyebrow">PHARMVR · ASISTEN VIRTUAL</span>}
                <div className="vira-chat-title" style={embedded ? undefined : { fontWeight: '700', fontSize: '15px', color: '#f0f9ff' }}>Vira</div>
                <div className="vira-chat-status" style={embedded ? undefined : { fontSize: '11px', color: '#7dd3fc', letterSpacing: '0.5px' }}>
                  {isThinking ? 'Menyiapkan jawaban…' : isListening ? 'Mendengarkan…' : embedded
                    ? (embeddedLobby === 'premium' ? 'Pemandu Lobby Premium' : 'Pemandu Factory Lobby')
                    : 'Asisten Virtual PharmVR'}
                </div>
              </div>
            </div>
            <div className="vira-chat-header-actions" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              {isTTSSupported() && (!embedded || voiceAvailable) && (
                <button type="button" onClick={handleToggleMute} style={embedded ? undefined : iconButtonStyle}
                  aria-label={isMuted ? 'Aktifkan suara Vira' : 'Bisukan suara Vira'}
                  title={isMuted ? 'Aktifkan Suara Vira' : 'Bisukan Suara Vira'}>
                  {isMuted ? '🔇' : '🔊'}
                </button>
              )}
              <button ref={closeRef} type="button" onClick={handleClose} style={embedded ? undefined : iconButtonStyle}
                title="Tutup Chat" aria-label="Tutup chat Vira">
                ✕
              </button>
            </div>
          </div>

          {/* Chat Messages */}
          <div className="vira-chat-content" ref={contentRef} style={embedded ? undefined : {display: 'contents'}}>
          <div className="vira-chat-messages" style={embedded ? undefined : chatBodyStyle}
            role={embedded ? 'log' : undefined} aria-label={embedded ? 'Percakapan dengan Vira' : undefined}>
            {messages.map(msg => (
              <div key={msg.id} style={{
                display: 'flex',
                justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
              }}>
                <div className="vira-chat-message" data-role={msg.role} style={embedded ? undefined : bubbleStyle(msg.role)}>
                  {msg.text}
                </div>
              </div>
            ))}

            {/* Indikator Berpikir */}
            {isThinking && (
              <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                <div className="vira-chat-message" data-role="vira" style={embedded ? undefined : {...bubbleStyle('vira'), fontStyle: 'italic', color: '#7dd3fc'}}>
                  Vira sedang menyiapkan jawaban...
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {suggestions && !messages.some(message => message.role === 'user') && <section className="r06-vira-suggestions" aria-label="Contoh pertanyaan">
            <h3>Contoh pertanyaan</h3>
            <div>
              {suggestions.map(question => <button key={question} type="button" onClick={() => void handleSubmit(question)}>{question}</button>)}
            </div>
          </section>}
          </div>

          {/* Input Area */}
          <div className="vira-chat-footer" style={embedded ? undefined : {display: 'contents'}}>
          <form className="vira-chat-form" onSubmit={handleFormSubmit} style={embedded ? undefined : inputAreaStyle}>
            <ViraVoiceInput onResult={handleVoiceResult} onListeningChange={handleListeningChange} />
            <input
              ref={inputRef}
              type="text"
              aria-label="Pertanyaan untuk Vira"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (embedded && e.key === 'Escape') {
                  e.stopPropagation();
                  handleClose();
                  return;
                }
                e.stopPropagation();
                (e.nativeEvent as any).stopImmediatePropagation?.(); // Blokir listener lain
              }}
              onKeyUp={e => e.stopPropagation()}
              onFocus={e => e.stopPropagation()}
              onClick={() => inputRef.current?.focus()}
              placeholder="Ketik pertanyaan Anda..."
              autoComplete="off"
              style={embedded ? undefined : textInputStyle}
            />
            <button className="vira-chat-send" type="submit" style={embedded ? undefined : sendButtonStyle}
              title="Kirim pertanyaan" aria-label="Kirim pertanyaan">
              {embedded ? 'Kirim' : '➤'}
            </button>
          </form>
          {embedded && (voiceAvailable ? (
            <button className="vira-chat-replay" type="button" disabled={isMuted || !lastReply}
              onClick={() => viiraSpeak(lastReply)}>Bacakan jawaban terakhir</button>
          ) : <small className="vira-chat-voice-note">Mode teks · suara wanita belum tersedia di perangkat ini</small>)}
          </div>
        </div>
      )}
    </>
  );
}

// ─── STYLES ───────────────────────────────────────────────────────────────────

const askButtonStyle: React.CSSProperties = {
  position: 'absolute',
  bottom: '116px',
  right: '26px',
  background: 'linear-gradient(135deg, rgba(6, 78, 118, 0.92), rgba(14, 165, 233, 0.92))',
  color: '#ecfeff',
  border: '1px solid rgba(125, 211, 252, 0.5)',
  borderRadius: '50px',
  padding: '11px 20px 11px 14px',
  fontSize: '14px',
  fontWeight: '800',
  letterSpacing: '0.5px',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: '9px',
  boxShadow: '0 16px 36px rgba(2, 8, 23, 0.35), 0 0 24px rgba(56, 189, 248, 0.22)',
  backdropFilter: 'blur(14px)',
  transition: 'all 0.3s ease',
  pointerEvents: 'auto',
  zIndex: 10000000,
};

const askButtonPulseStyle: React.CSSProperties = {
  width: '9px',
  height: '9px',
  borderRadius: '999px',
  background: '#67e8f9',
  boxShadow: '0 0 14px rgba(103, 232, 249, 0.9)',
  display: 'inline-block',
};

const panelStyle: React.CSSProperties = {
  position: 'absolute',
  right: '20px',
  bottom: '90px',
  width: '340px',
  height: '480px',
  background: 'linear-gradient(160deg, rgba(7, 89, 133, 0.8), rgba(15, 23, 42, 0.92))',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  border: '1px solid rgba(14, 165, 233, 0.3)',
  borderRadius: '20px',
  display: 'flex',
  flexDirection: 'column',
  zIndex: 10000000, // Di atas segalanya
  pointerEvents: 'auto',
  boxShadow: '0 20px 60px rgba(0,0,0,0.5), 0 0 40px rgba(14, 165, 233, 0.08)',
  overflow: 'hidden',
  fontFamily: "'Inter', 'Segoe UI', sans-serif",
};

const headerStyle: React.CSSProperties = {
  padding: '16px 18px',
  borderBottom: '1px solid rgba(14, 165, 233, 0.2)',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  background: 'rgba(14, 165, 233, 0.1)',
};

const statusDotStyle: React.CSSProperties = {
  width: '10px',
  height: '10px',
  borderRadius: '50%',
  backgroundColor: '#22c55e',
  boxShadow: '0 0 8px #22c55e',
  animation: 'viraPulse 2s ease-in-out infinite',
};

const chatBodyStyle: React.CSSProperties = {
  flex: 1,
  padding: '16px',
  overflowY: 'auto',
  display: 'flex',
  flexDirection: 'column',
  gap: '10px',
};

const bubbleStyle = (role: 'vira' | 'user'): React.CSSProperties => ({
  maxWidth: '85%',
  padding: '10px 14px',
  borderRadius: role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
  background: role === 'user'
    ? 'linear-gradient(135deg, #0ea5e9, #0284c7)'
    : 'rgba(255, 255, 255, 0.08)',
  border: role === 'user' ? 'none' : '1px solid rgba(255,255,255,0.1)',
  color: '#f0f9ff',
  fontSize: '14px',
  lineHeight: '1.5',
});

const inputAreaStyle: React.CSSProperties = {
  padding: '12px',
  borderTop: '1px solid rgba(14, 165, 233, 0.2)',
  display: 'flex',
  gap: '8px',
  alignItems: 'center',
};

const textInputStyle: React.CSSProperties = {
  flex: 1,
  background: 'rgba(0, 0, 0, 0.3)',
  border: '1px solid rgba(14, 165, 233, 0.3)',
  borderRadius: '20px',
  padding: '9px 16px',
  color: 'white',
  fontSize: '13px',
  outline: 'none',
  fontFamily: 'inherit',
};

const sendButtonStyle: React.CSSProperties = {
  background: 'linear-gradient(135deg, #0ea5e9, #0284c7)',
  color: 'white',
  border: 'none',
  borderRadius: '50%',
  width: '38px',
  height: '38px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  fontSize: '14px',
  flexShrink: 0,
};

const iconButtonStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.08)',
  border: '1px solid rgba(255,255,255,0.15)',
  borderRadius: '8px',
  color: '#94a3b8',
  width: '32px',
  height: '32px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  fontSize: '14px',
};
