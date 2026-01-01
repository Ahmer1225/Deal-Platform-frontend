import React from "react";
import { Box, Progress, Text, VStack } from "@chakra-ui/react";
import { SentimentStats } from "../types/types";

const SentimentBar: React.FC<{ stats: SentimentStats }> = ({ stats }) => {
  if (!stats || stats.total === 0) return <Text>No sentiment data yet.</Text>;

  const positive = ((stats.positive / stats.total) * 100).toFixed(1);
  const neutral = ((stats.neutral / stats.total) * 100).toFixed(1);
  const negative = ((stats.negative / stats.total) * 100).toFixed(1);

  return (
    <VStack align="start" gap={2} mt={2}>
      <Text fontWeight="bold">Sentiment Summary:</Text>
      <Box w="100%">
        <Text fontSize="sm">😊 Positive: {positive}%</Text>
        <Progress.Root
          value={+positive}
          size="sm"
          borderRadius="md"
          colorPalette="green"
        >
          <Progress.Track />
          <Progress.Range />
        </Progress.Root>
      </Box>
      <Box w="100%">
        <Text fontSize="sm">😐 Neutral: {neutral}%</Text>
        <Progress.Root
          value={+neutral}
          size="sm"
          borderRadius="md"
          colorPalette="gray"
        >
          <Progress.Track />
          <Progress.Range />
        </Progress.Root>
      </Box>
      <Box w="100%">
        <Text fontSize="sm">😡 Negative: {negative}%</Text>
        <Progress.Root
          value={+negative}
          size="sm"
          borderRadius="md"
          colorPalette="red"
        >
          <Progress.Track />
          <Progress.Range />
        </Progress.Root>
      </Box>
    </VStack>
  );
};

export default SentimentBar;
