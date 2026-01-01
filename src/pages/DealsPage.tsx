import React, { useEffect, useState } from "react";
import { SimpleGrid, Container, Heading } from "@chakra-ui/react";
import api from "../api/apiClient";
import DealCard from "../components/DealCard";
import { Deal } from "../types/types";

const DealsPage: React.FC = () => {
  const [deals, setDeals] = useState<Deal[]>([]);

  const fetchDeals = async () => {
    const { data } = await api.get("/deals");
    setDeals(data);
  };

  useEffect(() => {
    fetchDeals();
  }, []);

  return (
    <Container maxW="6xl" py={8}>
      <Heading mb={6}>🔥 Latest Deals</Heading>
      <SimpleGrid columns={[1, 2, 3]} gap={6}>
        {deals.map((deal) => (
          <DealCard key={deal._id} deal={deal} />
        ))}
      </SimpleGrid>
    </Container>
  );
};

export default DealsPage;
