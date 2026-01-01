// src/pages/ProductPage.tsx
import React, { useEffect, useState } from "react";
import { useParams, Link as RouterLink } from "react-router-dom";
import {
  Box,
  Container,
  Image,
  Heading,
  Text,
  SimpleGrid,
  Button,
} from "@chakra-ui/react";
import axios from "axios";

const ProductPage: React.FC = () => {
  const { id } = useParams();
  const [product, setProduct] = useState<any>(null);
  const [recommended, setRecommended] = useState<any[]>([]);

  useEffect(() => {
    if (!id) return;
    axios
      .get(`http://localhost:5000/api/deals/${id}`)
      .then((res) => {
        setProduct(res.data);
        // fetch recommended: other products from same seller (backend can have route, otherwise filter)
        const sellerId = res.data.seller?._id || res.data.seller;
        if (sellerId) {
          axios
            .get(`http://localhost:5000/api/deals?seller=${sellerId}`)
            .then((r2) => {
              // exclude current
              setRecommended(
                r2.data.filter((p: any) => p._id !== res.data._id).slice(0, 4)
              );
            })
            .catch(() => setRecommended([]));
        }
      })
      .catch(console.error);
  }, [id]);

  if (!product) return <Container py={10}>Loading...</Container>;

  return (
    <Container maxW="1000px" py={8}>
      <SimpleGrid columns={[1, 2]} spacing={6}>
        <Box>
          <Image
            src={product.image || "/placeholder.png"}
            alt={product.title}
            w="100%"
            borderRadius="md"
          />
        </Box>
        <Box>
          <Heading>{product.title}</Heading>
          <Text mt={2}>{product.description}</Text>
          <Text mt={3} fontWeight="bold">
            £{product.price}
          </Text>
          <Text>Discount: {product.discount}%</Text>
          {/* sentiment bar or stats component can be used here */}
        </Box>
      </SimpleGrid>

      <Heading size="md" mt={8} mb={4}>
        Recommended from this seller
      </Heading>
      <SimpleGrid columns={[1, 2, 4]} spacing={4}>
        {recommended.map((r) => (
          <Box key={r._id} p={3} bg="white" borderRadius="md" boxShadow="sm">
            <Image
              src={r.image || "/placeholder.png"}
              alt={r.title}
              h="120px"
              w="100%"
              objectFit="cover"
            />
            <Heading size="sm" mt={2}>
              {r.title}
            </Heading>
            <Text>£{r.price}</Text>
            <Button as={RouterLink} to={`/product/${r._id}`} size="sm" mt={2}>
              View
            </Button>
          </Box>
        ))}
      </SimpleGrid>
    </Container>
  );
};

export default ProductPage;
