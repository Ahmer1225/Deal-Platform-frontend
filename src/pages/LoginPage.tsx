import React, { useState } from "react";
import {
  Box,
  Input,
  Button,
  Heading,
  VStack,
  useToast,
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      alert("Please enter both email and password");
      return;
    }

    setLoading(true);
    try {
      console.log("🔄 Login attempt...", { email });

      const res = await axios.post("http://localhost:5000/api/auth/login", {
        email: email.trim().toLowerCase(),
        password: password.trim(),
      });

      const data = res.data;
      console.log("✅ Login successful:", data);

      // Store auth data
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      console.log("🔐 Token stored");

      // If user is seller, check and auto-register as seller
      if (data.user.role === "seller") {
        try {
          console.log("🔄 Checking seller status...");
          await axios.get("http://localhost:5000/api/sellers/profile", {
            headers: { Authorization: `Bearer ${data.token}` },
          });
          console.log("✅ Seller already registered");
        } catch (error: any) {
          console.log("🔄 Auto-registering as seller...");
          // Auto-register as seller if not registered
          await axios.post(
            "http://localhost:5000/api/sellers/register",
            {
              shopName: `${data.user.name}'s Shop`,
              description: "Welcome to my shop!",
            },
            {
              headers: {
                Authorization: `Bearer ${data.token}`,
                "Content-Type": "application/json",
              },
            }
          );
          console.log("✅ Seller profile created");
        }
      }

      toast({
        title: "Login successful!",
        status: "success",
        duration: 3000,
      });

      // Force navigation and reload
      window.location.href = "/";
    } catch (err: any) {
      console.error("❌ Login error:", err);
      alert(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box maxW="400px" mx="auto" mt={10} p={6}>
      <Heading mb={6} textAlign="center">
        Login
      </Heading>
      <VStack spacing={3}>
        <Input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          isDisabled={loading}
        />
        <Input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          isDisabled={loading}
        />
        <Button
          colorScheme="blue"
          width="100%"
          onClick={handleLogin}
          isLoading={loading}
          loadingText="Logging in..."
        >
          Login
        </Button>
      </VStack>
    </Box>
  );
};

export default LoginPage;
