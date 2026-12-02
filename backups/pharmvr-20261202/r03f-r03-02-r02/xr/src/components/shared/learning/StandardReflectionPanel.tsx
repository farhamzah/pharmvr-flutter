import React, { useState } from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { Interactive } from '@react-three/xr';
import type { LearningPanelVariant, Vector3Tuple } from './types';

type ReflectionOption = {
  key: string;
  label: string;
};

type StandardReflectionPanelProps = {
  title: string;
  question: string;
  options: ReflectionOption[];
  correctAnswer: string;
  correctFeedback: string;
  wrongFeedback: string;
  onAnswered: (answer: string, isCorrect: boolean) => void;
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
  variant?: LearningPanelVariant;
  accentColor?: string;
  enableGaze?: boolean;
  width?: number;
  height?: number;
  fontSize?: number;
};

const VARIANT_DEFAULTS: Record<LearningPanelVariant, {
  width: number;
  height: number;
  titleFontSize: number;
  questionFontSize: number;
  optionFontSize: number;
  feedbackFontSize: number;
  optionHeight: number;
  optionGap: number;
}> = {
  compact: {
    width: 1.28,
    height: 1.08,
    titleFontSize: 0.027,
    questionFontSize: 0.022,
    optionFontSize: 0.0165,
    feedbackFontSize: 0.018,
    optionHeight: 0.085,
    optionGap: 0.12,
  },
  standard: {
    width: 2.45,
    height: 1.35,
    titleFontSize: 0.043,
    questionFontSize: 0.035,
    optionFontSize: 0.027,
    feedbackFontSize: 0.029,
    optionHeight: 0.13,
    optionGap: 0.18,
  },
};

export const StandardReflectionPanel: React.FC<StandardReflectionPanelProps> = ({
  title,
  question,
  options,
  correctAnswer,
  correctFeedback,
  wrongFeedback,
  onAnswered,
  position = [2.92, 1.52, -0.88],
  rotation = [0, -Math.PI / 2, 0],
  variant = 'compact',
  accentColor = '#7c3aed',
  enableGaze = true,
  width,
  height,
  fontSize,
}) => {
  const [feedback, setFeedback] = useState('');
  const defaults = VARIANT_DEFAULTS[variant];
  const panelWidth = width ?? defaults.width;
  const panelHeight = height ?? defaults.height;
  const titleFontSize = fontSize ?? defaults.titleFontSize;
  const questionFontSize = fontSize ? fontSize * 0.8 : defaults.questionFontSize;
  const optionFontSize = fontSize ? fontSize * 0.62 : defaults.optionFontSize;
  const feedbackFontSize = fontSize ? fontSize * 0.67 : defaults.feedbackFontSize;
  const contentWidth = panelWidth - 0.2;
  const headerY = panelHeight / 2 - 0.06;
  const questionY = headerY - 0.12;
  const optionsStartY = variant === 'compact' ? 0.07 : 0.1;
  const feedbackY = -panelHeight / 2 + 0.11;

  const handleAnswer = (answer: string) => {
    const isCorrect = answer === correctAnswer;
    onAnswered(answer, isCorrect);
    setFeedback(isCorrect ? correctFeedback : wrongFeedback);
  };

  return (
    <group position={position} rotation={rotation}>
      <RoundedBox args={[panelWidth, panelHeight, 0.05]} radius={0.04}>
        <meshStandardMaterial color="#0f172a" transparent opacity={0.72} roughness={0.5} />
      </RoundedBox>
      <mesh position={[0, headerY, 0.038]}>
        <planeGeometry args={[contentWidth, variant === 'compact' ? 0.085 : 0.12]} />
        <meshBasicMaterial color={accentColor} />
      </mesh>
      <Text position={[-contentWidth / 2 + 0.03, headerY, 0.055]} fontSize={titleFontSize} color="#ffffff" fontWeight="bold" anchorX="left">
        {title}
      </Text>
      <Text position={[-contentWidth / 2 + 0.03, questionY, 0.055]} fontSize={questionFontSize} color="#e2e8f0" anchorX="left" anchorY="top" maxWidth={contentWidth - 0.06} lineHeight={1.08}>
        {question}
      </Text>

      <group position={[-contentWidth / 2 + 0.04, optionsStartY, 0.06]}>
        {options.map((option, index) => {
          const isCorrectAndSelected = option.key === correctAnswer && feedback === correctFeedback;
          const optionUserData = enableGaze ? { interactive: true, onClick: () => handleAnswer(option.key) } : undefined;

          return (
            <Interactive key={option.key} onSelect={() => handleAnswer(option.key)}>
              <group position={[0, -index * defaults.optionGap, 0]} userData={optionUserData} onClick={() => handleAnswer(option.key)}>
                <RoundedBox args={[contentWidth - 0.08, defaults.optionHeight, 0.026]} radius={0.016}>
                  <meshStandardMaterial color={isCorrectAndSelected ? '#16a34a' : '#1e293b'} roughness={0.45} />
                </RoundedBox>
                <Text position={[-(contentWidth - 0.14) / 2, 0, 0.028]} fontSize={optionFontSize} color="#ffffff" anchorX="left" maxWidth={contentWidth - 0.16}>
                  {option.label}
                </Text>
              </group>
            </Interactive>
          );
        })}
      </group>

      {feedback && (
        <Text position={[-contentWidth / 2 + 0.03, feedbackY, 0.055]} fontSize={feedbackFontSize} color={feedback === correctFeedback ? '#bbf7d0' : '#facc15'} anchorX="left" maxWidth={contentWidth - 0.06} lineHeight={1.08}>
          {feedback}
        </Text>
      )}
    </group>
  );
};

export default StandardReflectionPanel;
