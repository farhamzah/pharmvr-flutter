import React from 'react';
import { Text, Box, Plane } from '@react-three/drei';
import { Interactive } from '@react-three/xr';
import { useWarehouseStore } from '../../../stores/useWarehouseStore';
import { ViraKnowledgeService } from '../../../services/viraKnowledgeService';

const QUICK_CHIPS = [
  "Apa itu Quarantine Area?",
  "Apa itu FEFO?",
  "Fungsi Sampling Booth?",
  "Fungsi CoA?"
];

export default function ViraChatUI({ position = [0, 0, 0] }: { position?: [number, number, number] }) {
  const { chatHistory, addChatMessage, isChatOpen, setChatOpen, setHighlightedArea } = useWarehouseStore();

  if (!isChatOpen) return null;

  const handleAsk = async (question: string) => {
    addChatMessage('user', question);
    const response = await ViraKnowledgeService.ask(question);
    addChatMessage('vira', response.answer);
    if (response.highlightArea) {
      setHighlightedArea(response.highlightArea);
      setTimeout(() => setHighlightedArea(null), 10000); // Highlight for 10s
    }
  };

  const styles = {
    bg: "#051218",
    opacity: 0.75,
    accent: "#00e5ff",
    textMuted: "#94a3b8"
  };

  return (
    <group position={position}>
      {/* Glass Panel Background */}
      <Box args={[1.7, 1.1, 0.02]}>
        <meshStandardMaterial color={styles.bg} transparent opacity={styles.opacity} roughness={0.1} />
      </Box>
      <Box args={[1.71, 1.11, 0.01]} position={[0, 0, -0.01]}>
        <meshBasicMaterial color={styles.accent} transparent opacity={0.3} />
      </Box>

      {/* Header */}
      <group position={[-0.75, 0.45, 0.03]}>
        <Text fontSize={0.06} color={styles.accent} fontWeight="bold" anchorX="left">
          VIRA AI ASSISTANT
        </Text>
        <Interactive onSelect={() => setChatOpen(false)}>
          <group position={[1.4, 0, 0]} onClick={() => setChatOpen(false)} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = 'default'; }}>
            <Box args={[0.12, 0.08, 0.01]}><meshBasicMaterial color="#ef4444" /></Box>
            <Text fontSize={0.03} color="white" fontWeight="bold">CLOSE</Text>
          </group>
        </Interactive>
      </group>

      {/* Chat Messages (Last 2 for better readability) */}
      <group position={[-0.75, 0.3, 0.03]}>
        {chatHistory.slice(-2).map((chat, i) => (
          <group key={i} position={[0, -i * 0.22, 0]}>
            <Text fontSize={0.03} color={chat.sender === 'vira' ? styles.accent : styles.textMuted} anchorX="left" fontWeight="bold">
              {chat.sender === 'vira' ? 'VIRA:' : 'USER:'}
            </Text>
            <Text position={[0, -0.06, 0]} fontSize={0.04} color="white" anchorX="left" maxWidth={1.5} lineHeight={1.4}>
              {chat.message}
            </Text>
          </group>
        ))}
      </group>

      {/* Quick Question Chips - 2 Column Layout */}
      <group position={[-0.75, -0.2, 0.03]}>
        <Text fontSize={0.035} color={styles.textMuted} anchorX="left">Quick FAQ:</Text>
        <group position={[0, -0.1, 0]}>
          {QUICK_CHIPS.map((chip, i) => (
            <Interactive key={i} onSelect={() => handleAsk(chip)}>
              <group 
                position={[ (i % 2) * 0.8, Math.floor(i / 2) * -0.12, 0]} 
                onClick={() => handleAsk(chip)}
                onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
                onPointerOut={() => { document.body.style.cursor = 'default'; }}
              >
                <Plane args={[0.75, 0.1]} material-color="#1e293b" />
                <Text fontSize={0.035} color="#38bdf8">{chip}</Text>
              </group>
            </Interactive>
          ))}
        </group>
      </group>

      {/* Connection / Status Bar */}
      <group position={[0, -0.5, 0.03]}>
         <Text fontSize={0.025} color={styles.accent} fillOpacity={0.6}>
           Powered by ViraKnowledge Engine v2.0
         </Text>
      </group>
    </group>
  );
}
