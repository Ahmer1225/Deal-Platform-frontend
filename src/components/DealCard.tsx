import React from "react";
import { Box, Image, Text, Badge, VStack } from "@chakra-ui/react";
import { Deal } from "../types/types";
import SentimentBar from "./SentimentBar";
import CommentSection from "./CommentSection";

const DealCard: React.FC<{ deal: Deal }> = ({ deal }) => {
  return (
    <Box borderWidth="1px" borderRadius="lg" p={4} shadow="md" bg="white">
      <Image src={deal.image} alt={deal.title} borderRadius="md" />
      <VStack align="start" mt={2}>
        <Text fontWeight="bold">{deal.title}</Text>
        <Text fontSize="sm" color="gray.600">
          {deal.description}
        </Text>
        <Badge colorScheme="green">{deal.discount}% OFF</Badge>
        <SentimentBar stats={deal.sentimentStats!} />
        <CommentSection dealId={deal._id} />
      </VStack>
    </Box>
  );
};

export default DealCard;
