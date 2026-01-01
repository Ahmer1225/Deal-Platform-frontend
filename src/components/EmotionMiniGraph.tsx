import React, { useEffect, useRef } from "react";
import { Box, VStack, Text, HStack } from "@chakra-ui/react";

interface EmotionStats {
  happy: number;
  sad: number;
  angry: number;
  surprised: number;
  disappointed: number;
  total: number;
}

interface Props {
  stats: EmotionStats;
}

const EMOTIONS = [
  { key: "happy", emoji: "😀", label: "Happy", color: "#2ECC71" },
  { key: "surprised", emoji: "😮", label: "Surprised", color: "#3498DB" },
  { key: "sad", emoji: "😢", label: "Sad", color: "#9B59B6" },
  { key: "disappointed", emoji: "😞", label: "Disappointed", color: "#F1C40F" },
  { key: "angry", emoji: "😡", label: "Angry", color: "#E74C3C" },
] as const;

const EmotionMiniGraph: React.FC<Props> = ({ stats }) => {
  const barRefs = useRef<HTMLDivElement[]>([]);

  const percentages = EMOTIONS.map((em) => {
    const value = stats[em.key as keyof EmotionStats] || 0;
    if (stats.total === 0) return 0;
    return Math.round((value / stats.total) * 100);
  });

  useEffect(() => {
    barRefs.current.forEach((bar, index) => {
      if (!bar) return;
      const pct = percentages[index];
      bar.style.height = `${Math.max(pct, 6)}%`;
    });
  }, [stats]);

  return (
    <Box w="100%" p={2}>
      <HStack spacing={3} justify="space-between" align="end">
        {EMOTIONS.map((em, index) => (
          <VStack key={em.key} spacing={1} flex={1}>
            {/* Emoji */}
            <Text fontSize="xl" mb={1}>
              {em.emoji}
            </Text>

            {/* Liquid Bar */}
            <Box
              ref={(el) => (barRefs.current[index] = el!)}
              width="100%"
              height="8%"
              minH="8px"
              borderRadius="10px 10px 0 0"
              transition="height 900ms cubic-bezier(0.22, 1, 0.36, 1)"
              boxShadow={`0 0 8px ${em.color}80`}
              bg={`linear-gradient(to top, ${em.color}, ${em.color}aa)`}
            />

            {/* Percentage */}
            <Text fontSize="xs" fontWeight="bold" color={em.color}>
              {percentages[index]}%
            </Text>

            {/* Label */}
            <Text fontSize="xs" color="gray.600">
              {em.label}
            </Text>
          </VStack>
        ))}
      </HStack>
    </Box>
  );
};

export default EmotionMiniGraph;
