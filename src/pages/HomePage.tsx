import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Box,
  Container,
  Heading,
  Text,
  Image,
  Badge,
  HStack,
  VStack,
  Input,
  Select,
  Button,
  Grid,
  GridItem,
} from "@chakra-ui/react";
import axios from "axios";
import EmotionGraph from "../components/EmotionGraph";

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

  averageRating: number;
  commentCount: number;

  seller: {
    user: { name: string };
  };

  createdAt: string;
}

const HomePage: React.FC = () => {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    fetchDeals();
    fetchCategories();
  }, []);

  const fetchDeals = async () => {
    try {
      const { data } = await axios.get("http://localhost:5000/api/deals");
      setDeals(data.deals || data);
    } catch (error) {
      console.error("Error fetching deals:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const { data } = await axios.get("http://localhost:5000/api/deals/categories");
      setCategories(data.map((cat: any) => cat.name));
    } catch {
      setCategories([...new Set(deals.map((d) => d.category))]);
    }
  };

  const getDaysRemaining = (expiresAt: string) => {
    const now = new Date();
    const expiry = new Date(expiresAt);
    const diff = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  };

  const filteredDeals = deals.filter((deal) => {
    const matchText =
      deal.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      deal.description.toLowerCase().includes(searchTerm.toLowerCase());

    const matchCategory = !categoryFilter || deal.category === categoryFilter;

    const hasImage = Array.isArray(deal.images)
      ? deal.images.length > 0 && !!deal.images[0]
      : !!deal.images;

    return matchText && matchCategory && hasImage;
  });

  if (loading) {
    return (
      <Container maxW="1200px" py={8}>
        <Text>Loading deals...</Text>
      </Container>
    );
  }

  return (
    <Container maxW="1200px" py={8}>
      <VStack spacing={6} align="stretch">
        <Heading textAlign="center">🔥 AI Powered Deals Platform</Heading>
        <Text textAlign="center" color="gray.600">
          Discover the best deals across the UK — now with AI Emotion Insights
        </Text>

        {/* Filters */}
        <HStack spacing={4}>
          <Input
            placeholder="Search deals..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            flex={1}
          />

          <Select
            placeholder="All categories"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            w="200px"
          >
            {categories.map((cat) => (
              <option key={cat}>{cat}</option>
            ))}
          </Select>

          <Button onClick={() => { setSearchTerm(""); setCategoryFilter(""); }}>
            Clear
          </Button>
        </HStack>

        {/* Deals List */}
        <VStack spacing={6} align="stretch">
          {filteredDeals.map((deal) => (
            <Link key={deal._id} to={`/deal/${deal._id}`}>
              <Box
                bg="white"
                borderRadius="lg"
                boxShadow="sm"
                border="1px solid"
                borderColor="gray.200"
                overflow="hidden"
                cursor="pointer"
                _hover={{ transform: "translateY(-2px)", shadow: "md" }}
                transition="all 0.15s ease"
              >
                <Grid templateColumns={{ base: "1fr", md: "300px 1fr 300px" }}>

                  {/* IMAGE */}
                  <GridItem>
                    <Box
                      h="200px"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                      bg="gray.50"
                      borderRight="1px solid"
                      borderColor="gray.100"
                      position="relative"
                    >
                      <Image
                        src={
                          Array.isArray(deal.images)
                            ? `http://localhost:5000${deal.images[0]}`
                            : `http://localhost:5000${deal.images}`
                        }
                        fallbackSrc="https://via.placeholder.com/200x150?text=No+Image"
                        alt={deal.title}
                        objectFit="contain"
                        maxW="100%"
                        maxH="100%"
                      />

                      <Badge position="absolute" top={2} left={2} colorScheme="red">
                        {deal.discountPercentage}% OFF
                      </Badge>
                    </Box>
                  </GridItem>

                  {/* EMOTION MINI GRAPH */}
                  <GridItem
                    borderLeft="1px solid"
                    borderRight="1px solid"
                    borderColor="gray.100"
                  >
                    <Box
                      p={1}
                      h="220px"
                      w="450px"     // ⭐ THINNER WIDTH
                      mx="auto"
                      marginLeft={20}
                      display="flex"
                      alignItems="center"
                    >
                      <EmotionGraph
                        compact
                        height={100}
                        containerWidth={65}  // ⭐ width of each emotion container
                        title=""
                        showCounts={false}
                        stats={deal.emotionStats}
                      />
                    </Box>
                  </GridItem>

                  {/* DETAILS */}
                  <GridItem>
                    <Box p={4} h="200px" display="flex" flexDirection="column" justifyContent="space-between">
                      <VStack align="start" spacing={2} flex={1}>
                        <Heading size="md" noOfLines={2}>{deal.title}</Heading>

                        <Text fontSize="sm" color="gray.600" noOfLines={3}>
                          {deal.description}
                        </Text>

                        <HStack justify="space-between" w="100%">
                          <Text fontSize="sm" color="gray.500">
                            by {deal.seller?.user?.name || "Unknown Seller"}
                          </Text>
                          <Badge colorScheme="green">{getDaysRemaining(deal.expiresAt)}d left</Badge>
                        </HStack>
                      </VStack>

                      <HStack justify="space-between">
                        <Box>
                          <Text as="s" fontSize="sm" color="gray.500">
                            £{deal.originalPrice}
                          </Text>
                          <Text fontSize="xl" fontWeight="bold" color="red.500">
                            £{deal.discountPrice}
                          </Text>
                        </Box>

                        <HStack spacing={3}>
                          <Text fontSize="sm" color="gray.600">💬 {deal.commentCount}</Text>
                          <Badge colorScheme="purple">{deal.subcategory}</Badge>
                        </HStack>
                      </HStack>
                    </Box>
                  </GridItem>

                </Grid>
              </Box>
            </Link>
          ))}
        </VStack>

        {filteredDeals.length === 0 && (
          <Text textAlign="center" color="gray.500">No deals found.</Text>
        )}
      </VStack>
    </Container>
  );
};

export default HomePage;
