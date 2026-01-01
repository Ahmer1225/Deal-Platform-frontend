import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Container,
  Image,
  Heading,
  Text,
  VStack,
  HStack,
  Badge,
  Button,
  Input,
  Avatar,
  SimpleGrid,
  useToast,
  Grid,
  GridItem,
  IconButton,
} from "@chakra-ui/react";
import axios from "axios";
import EmotionGraph from "../components/EmotionGraph";

interface Comment {
  _id: string;
  user: { name?: string };
  text: string;
  emotion?: string;
  sentiment?: string;
  aiRating?: number;
  createdAt: string;
}

interface Deal {
  _id: string;
  title: string;
  description: string;
  originalPrice: number;
  discountPrice: number;
  discountPercentage: number;
  category: string;
  subcategory: string;
  images: string[] | string;
  activeDays: number;
  expiresAt: string;

  emotionStats: {
    happy: number;
    sad: number;
    angry: number;
    surprised: number;
    disappointed: number;
    total: number;
  };

  comments: Comment[];
  seller: { user?: { name?: string } };
}

const DealDetailPage: React.FC = () => {
  const { id } = useParams();
  const toast = useToast();
  const navigate = useNavigate();

  const [deal, setDeal] = useState<Deal | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [commentText, setCommentText] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDeal();
  }, [id]);

  const fetchDeal = async () => {
    try {
      const { data } = await axios.get(`http://localhost:5000/api/deals/${id}`);
      setDeal(data);
    } catch {
      toast({
        title: "Error loading deal",
        status: "error",
        duration: 3000,
      });
    }
  };

  const addComment = async () => {
    if (!commentText.trim()) return;

    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `http://localhost:5000/api/deals/${id}/comments`,
        { text: commentText },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setCommentText("");
      fetchDeal();

      toast({
        title: "Comment added",
        status: "success",
        duration: 3000,
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to post comment",
        status: "error",
        duration: 3000,
      });
    }

    setLoading(false);
  };

  const getRemainingDays = (exp: string) => {
    const now = new Date();
    const expiry = new Date(exp);
    const diff = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  };

  if (!deal) {
    return (
      <Container maxW="1200px" py={8}>
        <Text>Loading...</Text>
      </Container>
    );
  }

  const images = Array.isArray(deal.images)
    ? deal.images
    : deal.images
    ? [deal.images]
    : [];

  return (
    <Container maxW="1200px" py={8}>
      <Button onClick={() => navigate("/")}>← Back to Deals</Button>

      <Grid templateColumns={{ base: "1fr", lg: "2fr 1fr" }} gap={8} mt={6}>
        {/* LEFT COLUMN */}
        <GridItem>
          <VStack spacing={8} align="stretch">
            {/* MAIN IMAGE */}
            <Box position="relative" bg="gray.50" borderRadius="lg" overflow="hidden">
              <Box h="400px" display="flex" justifyContent="center" alignItems="center">
                <Image
                  src={
                    images.length
                      ? `http://localhost:5000${images[currentImageIndex]}`
                      : "/placeholder.png"
                  }
                  objectFit="contain"
                  maxW="100%"
                  maxH="100%"
                  fallbackSrc="https://via.placeholder.com/400x300?text=No+Image"
                />
              </Box>

              {/* NAV ARROWS */}
              {images.length > 1 && (
                <>
                  <IconButton
                    aria-label="Prev"
                    icon={<Text fontSize="2xl">‹</Text>}
                    pos="absolute"
                    top="50%"
                    left="10px"
                    transform="translateY(-50%)"
                    onClick={() =>
                      setCurrentImageIndex((i) =>
                        i === 0 ? images.length - 1 : i - 1
                      )
                    }
                  />

                  <IconButton
                    aria-label="Next"
                    icon={<Text fontSize="2xl">›</Text>}
                    pos="absolute"
                    top="50%"
                    right="10px"
                    transform="translateY(-50%)"
                    onClick={() =>
                      setCurrentImageIndex((i) =>
                        i === images.length - 1 ? 0 : i + 1
                      )
                    }
                  />
                </>
              )}

              {/* COUNTER */}
              {images.length > 1 && (
                <Badge
                  pos="absolute"
                  bottom={4}
                  left="50%"
                  transform="translateX(-50%)"
                >
                  {currentImageIndex + 1} / {images.length}
                </Badge>
              )}
            </Box>

            {/* THUMBNAILS */}
            {images.length > 1 && (
              <SimpleGrid columns={Math.min(images.length, 5)} spacing={2}>
                {images.map((img, i) => (
                  <Box
                    key={i}
                    p={1}
                    borderRadius="md"
                    border={currentImageIndex === i ? "2px solid #3182ce" : "1px solid #ddd"}
                    cursor="pointer"
                    onClick={() => setCurrentImageIndex(i)}
                  >
                    <Image
                      src={`http://localhost:5000${img}`}
                      objectFit="contain"
                      h="60px"
                      w="100%"
                    />
                  </Box>
                ))}
              </SimpleGrid>
            )}

            {/* DESCRIPTION */}
            <Box bg="white" p={6} borderRadius="lg" boxShadow="sm">
              <Heading size="lg">Product Description</Heading>
              <Text mt={4}>{deal.description}</Text>
            </Box>

            {/* COMMENTS */}
            <Box>
              <Heading size="lg">Comments ({deal.comments.length})</Heading>

              <HStack mt={4}>
                <Input
                  placeholder="Write your comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                />
                <Button colorScheme="blue" isLoading={loading} onClick={addComment}>
                  Post
                </Button>
              </HStack>

              <VStack align="stretch" mt={6} spacing={4}>
                {deal.comments.map((c) => (
                  <Box key={c._id} bg="gray.50" p={4} borderRadius="lg">
                    <HStack>
                      <Avatar size="sm" name={c.user?.name} />
                      <Box>
                        <Text fontWeight="bold">{c.user?.name || "User"}</Text>
                        <Text color="gray.500" fontSize="sm">
                          {new Date(c.createdAt).toLocaleDateString()}
                        </Text>
                      </Box>

                      <Badge ml="auto" colorScheme="purple">
                        {c.emotion || "neutral"}
                      </Badge>
                    </HStack>

                    <Text mt={2}>{c.text}</Text>
                  </Box>
                ))}
              </VStack>
            </Box>
          </VStack>
        </GridItem>

        {/* RIGHT COLUMN */}
        <GridItem>
          <VStack spacing={6} align="stretch">
            {/* DEAL INFO */}
            <Box bg="white" p={6} borderRadius="lg" boxShadow="sm">
              <Badge colorScheme="blue">
                {deal.category} • {deal.subcategory}
              </Badge>

              <Heading mt={3} size="xl">
                {deal.title}
              </Heading>

              <VStack align="start" spacing={3} mt={4}>
                <HStack>
                  <Text as="s" color="gray.500">
                    £{deal.originalPrice}
                  </Text>
                  <Text fontSize="2xl" fontWeight="bold" color="red.500">
                    £{deal.discountPrice}
                  </Text>
                </HStack>

                <Text>
                  <b>Seller:</b> {deal.seller?.user?.name || "Unknown Seller"}
                </Text>

                <Text>
                  <b>Expires in:</b>{" "}
                  <Badge colorScheme="green">
                    {getRemainingDays(deal.expiresAt)} days
                  </Badge>
                </Text>
              </VStack>
            </Box>

            {/* EMOTION GRAPH */}
            <EmotionGraph
              stats={deal.emotionStats}
              compact={false}
              height={110}
              showCounts={true}
              title="Emotion Analytics"
            />
          </VStack>
        </GridItem>
      </Grid>
    </Container>
  );
};

export default DealDetailPage;
