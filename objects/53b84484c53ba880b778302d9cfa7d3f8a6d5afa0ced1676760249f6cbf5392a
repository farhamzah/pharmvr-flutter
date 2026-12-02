import React, { useState, useEffect, useRef } from 'react';
import { useAppStore } from '../../stores/useAppStore';
import { askVira, speakVira } from '../../services/viraKnowledge';

export default function ViraChat() {
  const isViraChatOpen = useAppStore(state => state.isViraChatOpen);
  const setViraChatOpen = useAppStore(state => state.setViraChatOpen);
  const viraMessage = useAppStore(state => state.viraMessage);
  const setViraMessage = useAppStore(state => state.setViraMessage);
  
  const [input, setInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{sender: 'user'|'vira', text: string}[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Initialize with greeting
  useEffect(() => {
    if (chatHistory.length === 0 && viraMessage) {
      setChatHistory([{ sender: 'vira', text: viraMessage }]);
    }
  }, [viraMessage]);

  // Auto-scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    // Add user message
    const newHistory = [...chatHistory, { sender: 'user' as const, text: input }];
    setChatHistory(newHistory);
    
    // Get Vira's answer
    const answer = askVira(input);
    setViraMessage(answer); // Sync to global state (useful for 3D bubble/TTS)
    
    // Simulate slight delay for typing
    setTimeout(() => {
      setChatHistory([...newHistory, { sender: 'vira', text: answer }]);
      speakVira(answer);
    }, 600);

    setInput('');
  };

  if (!isViraChatOpen) return null;

  return (
    <div style={{
      position: 'absolute',
      right: '20px',
      bottom: '90px', // Above VR button
      width: '320px',
      height: '450px',
      backgroundColor: 'rgba(15, 23, 42, 0.85)',
      backdropFilter: 'blur(16px)',
      border: '1px solid rgba(14, 165, 233, 0.3)',
      borderRadius: '16px',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 1000,
      pointerEvents: 'auto', // PENTING: Agar bisa diklik dan fokus
      boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
      overflow: 'hidden',
      color: '#fff',
      fontFamily: 'sans-serif'
    }}>
      {/* Header */}
      <div style={{
        padding: '16px',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: 'rgba(14, 165, 233, 0.2)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#22c55e', boxShadow: '0 0 10px #22c55e' }} />
          <strong style={{ fontSize: '16px', letterSpacing: '0.5px' }}>Vira - AI Assistant</strong>
        </div>
        <button 
          onClick={() => {
            setViraChatOpen(false);
            if ('speechSynthesis' in window) window.speechSynthesis.cancel();
          }}
          style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '20px', cursor: 'pointer' }}
        >
          ×
        </button>
      </div>

      {/* Chat Area */}
      <div style={{
        flex: 1,
        padding: '16px',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
      }}>
        {chatHistory.map((msg, i) => (
          <div key={i} style={{
            alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
            maxWidth: '85%',
            backgroundColor: msg.sender === 'user' ? '#0ea5e9' : 'rgba(255,255,255,0.1)',
            padding: '10px 14px',
            borderRadius: msg.sender === 'user' ? '16px 16px 0 16px' : '16px 16px 16px 0',
            fontSize: '14px',
            lineHeight: '1.4'
          }}>
            {msg.text}
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSubmit} style={{
        padding: '12px',
        borderTop: '1px solid rgba(255,255,255,0.1)',
        display: 'flex',
        gap: '8px'
      }}>
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.stopPropagation()} // PENTING: Mencegah tombol WASD terserap oleh 3D PlayerController
          placeholder="Tanya Vira tentang CPOB..."
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.3)',
            border: '1px solid rgba(255,255,255,0.2)',
            borderRadius: '20px',
            padding: '8px 16px',
            color: 'white',
            outline: 'none'
          }}
        />
        <button type="submit" style={{
          backgroundColor: '#0ea5e9',
          color: 'white',
          border: 'none',
          borderRadius: '50%',
          width: '36px',
          height: '36px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer'
        }}>
          ➤
        </button>
      </form>
    </div>
  );
}
