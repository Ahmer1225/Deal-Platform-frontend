// src/components/Footer.tsx
import React from "react";
import { Box, Text, Stack, Link } from "@chakra-ui/react";

const Footer: React.FC = () => (
  <Box bg="rgb(10,0,75)" color="white" py={8} mt={10}>
    <Stack
      direction={["column", "row"]}
      maxW="1200px"
      mx="auto"
      justify="space-between"
      px={6}
      spacing={4}
    >
      <Box>
        <Text fontWeight="bold">DealsPlatform</Text>
        <Text fontSize="sm">Find best deals around you — shop smart.</Text>
      </Box>

      <Box>
        <Text fontWeight="semibold">Company</Text>
        <Link href="#" display="block">
          About
        </Link>
        <Link href="#" display="block">
          Contact
        </Link>
      </Box>

      <Box>
        <Text fontWeight="semibold">Support</Text>
        <Link href="#" display="block">
          Help Center
        </Link>
        <Link href="#" display="block">
          Terms
        </Link>
      </Box>
    </Stack>
    <Text mt={6} textAlign="center" fontSize="sm">
      © {new Date().getFullYear()} DealsPlatform. All rights reserved.
    </Text>
  </Box>
);

export default Footer;
