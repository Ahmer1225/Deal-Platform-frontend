import React, { useEffect, useState } from "react";
import {
  Box,
  Flex,
  Button,
  HStack,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  Avatar,
  Text,
  Link,
  useToast,
} from "@chakra-ui/react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import axios from "axios";

function getUser() {
  const raw = localStorage.getItem("user");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

const Navbar: React.FC = () => {
  const [user, setUser] = useState(() => {
    const userData = localStorage.getItem("user");
    return userData ? JSON.parse(userData) : null;
  });
  const [isSellerRegistered, setIsSellerRegistered] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  // Check if user is registered as seller
  useEffect(() => {
    const checkSellerStatus = async () => {
      if (user && user.role === "seller") {
        setLoading(true);
        try {
          const token = localStorage.getItem("token");
          const response = await axios.get(
            "http://localhost:5000/api/sellers/profile",
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );
          setIsSellerRegistered(true);
          console.log("✅ Seller is registered");
        } catch (error: any) {
          console.log("ℹ️ Seller not registered, auto-registering...");
          // If not registered as seller, auto-register
          await registerAsSeller();
        } finally {
          setLoading(false);
        }
      }
    };

    checkSellerStatus();
  }, [user]);

  const registerAsSeller = async () => {
    try {
      const token = localStorage.getItem("token");
      const userData = getUser();

      await axios.post(
        "http://localhost:5000/api/sellers/register",
        {
          shopName: `${userData.name}'s Shop`,
          description: "Welcome to my shop!",
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      setIsSellerRegistered(true);
      toast({
        title: "Seller registered!",
        description: "Your seller account has been created successfully.",
        status: "success",
        duration: 3000,
      });
    } catch (error: any) {
      console.error("Seller registration failed:", error);
      // If seller already exists, still mark as registered
      if (
        error.response?.status === 400 &&
        error.response?.data?.message?.includes("already")
      ) {
        setIsSellerRegistered(true);
      }
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setIsSellerRegistered(false);
    navigate("/");
    window.location.reload();
  };

  // Add debug logging
  useEffect(() => {
    console.log("🔍 Navbar - Current user:", user);
    console.log("🔍 Navbar - Is seller registered:", isSellerRegistered);
  }, [user, isSellerRegistered]);

  return (
    <Box bg="white" boxShadow="sm" px={6} py={3}>
      <Flex align="center" maxW="1200px" mx="auto">
        <Link as={RouterLink} to="/">
          <Text fontWeight="bold" fontSize="xl" color="rgb(28,12,61)">
            DealsPlatform
          </Text>
        </Link>

        <Box flex="1" />

        <HStack spacing={4}>
          <Button variant="ghost" as={RouterLink} to="/">
            Home
          </Button>
          {/* <Button variant="ghost" as={RouterLink} to="/categories">
            Categories
          </Button> */}

          {!user && (
            <>
              <Button colorScheme="blue" as={RouterLink} to="/login">
                Login
              </Button>
              <Button variant="outline" as={RouterLink} to="/register">
                Register
              </Button>
            </>
          )}

          {user && (
            <Menu>
              <MenuButton as={Button} variant="ghost">
                <HStack spacing={2}>
                  <Avatar size="sm" name={user.name} />
                  <Text>{user.name}</Text>
                  {loading && <Text fontSize="xs">...</Text>}
                </HStack>
              </MenuButton>
              <MenuList>
                {user.role === "seller" && isSellerRegistered && (
                  <MenuItem onClick={() => navigate("/seller/dashboard")}>
                    Seller Dashboard
                  </MenuItem>
                )}
                <MenuItem onClick={logout}>Logout</MenuItem>
              </MenuList>
            </Menu>
          )}
        </HStack>
      </Flex>
    </Box>
  );
};

export default Navbar;
