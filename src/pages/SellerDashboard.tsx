import React, { useEffect, useState, useRef } from "react";
import {
  Box,
  Input,
  Button,
  VStack,
  Heading,
  HStack,
  Textarea,
  Select,
  Image,
  SimpleGrid,
  Text,
  Badge,
  useToast,
  AlertDialog,
  AlertDialogBody,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogContent,
  AlertDialogOverlay,
  useDisclosure,
} from "@chakra-ui/react";
import axios from "axios";

interface Deal {
  _id: string;
  title: string;
  description: string;
  originalPrice: number;
  discountPrice: number;
  discountPercentage: number;
  category: string;
  subcategory: string;
  images: string[];
  activeDays: number;
  expiresAt: string;
  sentimentStats: {
    positive: number;
    neutral: number;
    negative: number;
    total: number;
  };
  commentCount: number;
  seller: {
    user: {
      name: string;
    };
  };
  createdAt: string;
}

interface Category {
  name: string;
  subs: string[];
}

const SellerDashboard: React.FC = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [originalPrice, setOriginalPrice] = useState<number | "">("");
  const [discountPrice, setDiscountPrice] = useState<number | "">("");
  const [category, setCategory] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [activeDays, setActiveDays] = useState<number | "">(7);
  const [images, setImages] = useState<File[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [dealToDelete, setDealToDelete] = useState<string | null>(null);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const toast = useToast();

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchDeals();
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const { data } = await axios.get(
        "http://localhost:5000/api/deals/categories"
      );
      setCategories(data);
      if (data.length > 0) {
        setCategory(data[0].name);
        setSubcategory(data[0].subs[0]);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  // const fetchDeals = async () => {
  //   try {
  //     const { data } = await axios.get("http://localhost:5000/api/deals");
  //     setDeals(data.deals || data);
  //   } catch (error) {
  //     console.error("Error fetching deals:", error);
  //   }
  // };
  const fetchDeals = async () => {
    try {
      const { data } = await axios.get(
        "http://localhost:5000/api/deals/seller/my-deals",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setDeals(data || []); // Use data directly since it's the deals array
    } catch (error: any) {
      console.error("Error fetching seller deals:", error);
      toast({
        title: "Error",
        description:
          error.response?.data?.message || "Failed to fetch your deals",
        status: "error",
        duration: 3000,
      });
      setDeals([]); // Set empty array on error
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setImages(Array.from(e.target.files));
    }
  };

  const handleSubmit = async () => {
    if (
      !title ||
      !originalPrice ||
      !discountPrice ||
      !category ||
      !subcategory
    ) {
      toast({
        title: "Error",
        description: "Please fill all required fields",
        status: "error",
        duration: 3000,
      });
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      formData.append("originalPrice", originalPrice.toString());
      formData.append("discountPrice", discountPrice.toString());
      formData.append("category", category);
      formData.append("subcategory", subcategory);
      formData.append("activeDays", activeDays.toString());

      // Append multiple images
      images.forEach((image) => {
        formData.append("images", image);
      });

      await axios.post("http://localhost:5000/api/deals", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });

      // Reset form
      setTitle("");
      setDescription("");
      setOriginalPrice("");
      setDiscountPrice("");
      setImages([]);

      toast({
        title: "Success",
        description: "Deal created successfully!",
        status: "success",
        duration: 3000,
      });

      fetchDeals();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to create deal",
        status: "error",
        duration: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDeal = async (dealId: string) => {
    setDeleteLoading(true);
    try {
      await axios.delete(`http://localhost:5000/api/deals/${dealId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      toast({
        title: "Deal deleted",
        description: "The deal has been deleted successfully",
        status: "success",
        duration: 3000,
      });

      fetchDeals();
      onClose();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to delete deal",
        status: "error",
        duration: 3000,
      });
    } finally {
      setDeleteLoading(false);
      setDealToDelete(null);
    }
  };

  const confirmDelete = (dealId: string) => {
    setDealToDelete(dealId);
    onOpen();
  };

  const getDaysRemaining = (expiresAt: string) => {
    const now = new Date();
    const expiry = new Date(expiresAt);
    const diffTime = expiry.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const SentimentBar: React.FC<{ stats: Deal["sentimentStats"] }> = ({
    stats,
  }) => {
    // Always show the sentiment bar, even with 0 comments
    const positivePercent =
      stats.total > 0 ? (stats.positive / stats.total) * 100 : 0;
    const negativePercent =
      stats.total > 0 ? (stats.negative / stats.total) * 100 : 0;
    const neutralPercent =
      stats.total > 0 ? (stats.neutral / stats.total) * 100 : 0;

    return (
      <Box w="100%" h="4px" bg="gray.200" borderRadius="full" overflow="hidden">
        <Box
          h="100%"
          bg="green.400"
          w={`${Math.max(positivePercent, 2)}%`}
          display="inline-block"
          opacity={stats.total > 0 ? 1 : 0.5}
        />
        <Box
          h="100%"
          bg="yellow.400"
          w={`${Math.max(neutralPercent, 2)}%`}
          display="inline-block"
          opacity={stats.total > 0 ? 1 : 0.5}
        />
        <Box
          h="100%"
          bg="red.400"
          w={`${Math.max(negativePercent, 2)}%`}
          display="inline-block"
          opacity={stats.total > 0 ? 1 : 0.5}
        />
      </Box>
    );
  };

  return (
    <Box maxW="1200px" mx="auto" p={6}>
      <Heading mb={6}>Seller Dashboard</Heading>

      {/* Create Deal Form */}
      <Box bg="white" p={6} borderRadius="lg" boxShadow="sm" mb={8}>
        <Heading size="md" mb={4}>
          Create New Deal
        </Heading>
        <VStack spacing={4} align="stretch">
          <Input
            placeholder="Deal Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            isDisabled={loading}
          />

          <Textarea
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            isDisabled={loading}
          />

          <HStack>
            <Input
              placeholder="Original Price (£)"
              type="number"
              value={originalPrice}
              onChange={(e) => setOriginalPrice(Number(e.target.value))}
              isDisabled={loading}
            />
            <Input
              placeholder="Discounted Price (£)"
              type="number"
              value={discountPrice}
              onChange={(e) => setDiscountPrice(Number(e.target.value))}
              isDisabled={loading}
            />
          </HStack>

          <HStack>
            <Select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                const selectedCategory = categories.find(
                  (c) => c.name === e.target.value
                );
                setSubcategory(selectedCategory?.subs[0] || "");
              }}
              isDisabled={loading}
            >
              {categories.map((cat) => (
                <option key={cat.name} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </Select>

            <Select
              value={subcategory}
              onChange={(e) => setSubcategory(e.target.value)}
              isDisabled={loading}
            >
              {categories
                .find((c) => c.name === category)
                ?.subs.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
            </Select>
          </HStack>

          <HStack>
            <Select
              value={activeDays}
              onChange={(e) => setActiveDays(Number(e.target.value))}
              isDisabled={loading}
            >
              <option value={1}>1 day</option>
              <option value={3}>3 days</option>
              <option value={7}>7 days</option>
              <option value={14}>14 days</option>
              <option value={30}>30 days</option>
            </Select>

            <Input
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageChange}
              isDisabled={loading}
            />
          </HStack>

          {images.length > 0 && (
            <Text fontSize="sm" color="green.600">
              {images.length} image(s) selected for upload
            </Text>
          )}

          <Button
            colorScheme="blue"
            onClick={handleSubmit}
            isLoading={loading}
            loadingText="Creating Deal..."
          >
            Create Deal
          </Button>
        </VStack>
      </Box>

      {/* Deals Grid */}
      <Heading size="lg" mb={4}>
        Your Deals
      </Heading>
      <SimpleGrid columns={[1, 2, 3]} spacing={6}>
        {deals.map((deal) => (
          <Box
            key={deal._id}
            bg="white"
            borderRadius="lg"
            boxShadow="sm"
            overflow="hidden"
            position="relative"
            _hover={{ transform: "translateY(-2px)", shadow: "md" }}
            transition="all 0.2s"
          >
            {/* Delete Button */}
            <Button
              size="sm"
              colorScheme="red"
              position="absolute"
              top={2}
              right={2}
              zIndex={10}
              onClick={() => confirmDelete(deal._id)}
            >
              Delete
            </Button>

            {/* Image Section - Fixed centering */}
            <Box
              position="relative"
              h="200px"
              display="flex"
              alignItems="center"
              justifyContent="center"
              bg="gray.50"
            >
              <Image
                src={
                  `http://localhost:5000${deal.images[0]}` || "/placeholder.png"
                }
                alt={deal.title}
                objectFit="contain"
                maxW="100%"
                maxH="100%"
                w="auto"
                h="auto"
                p={2}
              />
              <Badge
                position="absolute"
                top={2}
                left={2}
                colorScheme="red"
                fontSize="sm"
              >
                {deal.discountPercentage}% OFF
              </Badge>
            </Box>

            {/* Sentiment Bar - Always shows even with 0 comments */}
            <Box p={3}>
              <SentimentBar stats={deal.sentimentStats} />
            </Box>

            {/* Details Section */}
            <Box p={4}>
              <Heading size="sm" noOfLines={2} mb={2}>
                {deal.title}
              </Heading>

              <Text fontSize="sm" color="gray.600" mb={2} noOfLines={2}>
                {deal.description}
              </Text>

              <HStack justify="space-between" mb={2}>
                <Text fontSize="sm" fontWeight="bold">
                  by {deal.seller.user.name}
                </Text>
                <Badge colorScheme="green" fontSize="xs">
                  {getDaysRemaining(deal.expiresAt)}d left
                </Badge>
              </HStack>

              <HStack justify="space-between">
                <Box>
                  <Text as="s" fontSize="sm" color="gray.500">
                    £{deal.originalPrice}
                  </Text>
                  <Text fontSize="lg" fontWeight="bold" color="red.500">
                    £{deal.discountPrice}
                  </Text>
                </Box>

                <HStack>
                  <Text fontSize="sm" color="gray.600">
                    💬 {deal.commentCount}
                  </Text>
                </HStack>
              </HStack>
            </Box>
          </Box>
        ))}
      </SimpleGrid>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        isOpen={isOpen}
        leastDestructiveRef={cancelRef}
        onClose={onClose}
      >
        <AlertDialogOverlay>
          <AlertDialogContent>
            <AlertDialogHeader fontSize="lg" fontWeight="bold">
              Delete Deal
            </AlertDialogHeader>

            <AlertDialogBody>
              Are you sure? This will permanently delete the deal and all
              associated comments. This action cannot be undone.
            </AlertDialogBody>

            <AlertDialogFooter>
              <Button
                ref={cancelRef}
                onClick={onClose}
                isDisabled={deleteLoading}
              >
                Cancel
              </Button>
              <Button
                colorScheme="red"
                onClick={() => dealToDelete && handleDeleteDeal(dealToDelete)}
                ml={3}
                isLoading={deleteLoading}
                loadingText="Deleting..."
              >
                Delete
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </Box>
  );
};

export default SellerDashboard;
