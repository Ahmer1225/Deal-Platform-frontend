import React, { useEffect, useState } from "react";
import {
  Box,
  Text,
  Input,
  Button,
  VStack,
  HStack,
  Badge,
} from "@chakra-ui/react";
import api from "../api/apiClient";
import { Comment } from "../types/types";

interface Props {
  dealId: string;
}

const CommentSection: React.FC<Props> = ({ dealId }) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");

  const fetchComments = async () => {
    const { data } = await api.get(`/comments/${dealId}`);
    setComments(data.comments);
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    await api.post(`/comments/${dealId}`, { text: newComment });
    setNewComment("");
    fetchComments();
  };

  useEffect(() => {
    fetchComments();
  }, []);

  const sentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case "positive":
        return "green";
      case "negative":
        return "red";
      default:
        return "gray";
    }
  };

  return (
    <Box mt={4} p={4} border="1px solid #ddd" borderRadius="lg">
      <Text fontWeight="bold" mb={2}>
        Comments
      </Text>

      {/* FIX: Changed spacing to gap */}
      <VStack align="stretch" gap={3}>
        {comments.map((c) => (
          <HStack key={c._id} justify="space-between" align="start">
            <Box>
              <Text fontSize="sm" fontWeight="medium">
                {c.user?.name}
              </Text>
              <Text>{c.text}</Text>
            </Box>
            <Badge colorScheme={sentimentColor(c.sentiment)}>
              {c.sentiment}
            </Badge>
          </HStack>
        ))}
      </VStack>

      <HStack mt={4}>
        <Input
          placeholder="Add your comment..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
        />
        <Button colorScheme="blue" onClick={handleAddComment}>
          Post
        </Button>
      </HStack>
    </Box>
  );
};

export default CommentSection;
