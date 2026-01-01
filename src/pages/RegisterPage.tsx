import React, { useState } from "react";
import {
  Box,
  Input,
  Button,
  Heading,
  VStack,
  Select,
  Text,
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const RegisterPage: React.FC = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("customer");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async () => {
    // Validate form
    if (!name.trim()) {
      alert("Please enter your name");
      return;
    }
    if (!email.trim()) {
      alert("Please enter your email");
      return;
    }
    if (!password.trim()) {
      alert("Please enter your password");
      return;
    }

    setLoading(true);
    try {
      console.log("🔄 Starting registration...", { name, email, role });

      // Step 1: Register user
      const registerRes = await axios.post(
        "http://localhost:5000/api/auth/register",
        {
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password: password.trim(),
          role,
        }
      );
      console.log("✅ User registered:", registerRes.data);

      // Step 2: Auto-login after registration
      console.log("🔄 Attempting auto-login...");
      const loginRes = await axios.post(
        "http://localhost:5000/api/auth/login",
        {
          email: email.trim().toLowerCase(),
          password: password.trim(),
        }
      );
      console.log("✅ Login successful:", loginRes.data);

      const loginData = loginRes.data;

      // Store auth data
      localStorage.setItem("token", loginData.token);
      localStorage.setItem("user", JSON.stringify(loginData.user));
      console.log("🔐 Token stored");

      // Step 3: If seller, auto-create seller profile
      if (role === "seller") {
        try {
          console.log("🔄 Registering as seller...");
          await axios.post(
            "http://localhost:5000/api/sellers/register",
            {
              shopName: `${name.trim()}'s Shop`,
              description: "Welcome to my shop!",
            },
            {
              headers: {
                Authorization: `Bearer ${loginData.token}`,
                "Content-Type": "application/json",
              },
            }
          );
          console.log("✅ Seller profile created");
        } catch (sellerError: any) {
          console.log(
            "ℹ️ Seller registration:",
            sellerError.response?.data?.message || "Seller profile handled"
          );
        }
      }

      alert("Registration successful! You are now logged in.");

      // FIX: Use window.location.href instead of navigate to avoid React state issues
      window.location.href = "/";
    } catch (err: any) {
      console.error("❌ Registration error:", err);

      // More detailed error messages
      if (err.response?.data?.error?.includes("name")) {
        alert("Name is required. Please enter your full name.");
      } else if (err.response?.data?.error?.includes("email")) {
        alert("Email is required or already exists.");
      } else if (err.response?.data?.error?.includes("password")) {
        alert("Password is required.");
      } else {
        alert(
          err.response?.data?.message ||
            "Registration failed. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box maxW="400px" mx="auto" mt={10} p={6}>
      {/* @ts-ignore */}
      <Heading mb={6} textAlign="center">
        Register
      </Heading>
      <VStack spacing={4}>
        <Input
          placeholder="Full name *"
          value={name}
          onChange={(e) => setName(e.target.value)}
          isDisabled={loading}
          isRequired
        />
        <Input
          placeholder="Email *"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          isDisabled={loading}
          isRequired
        />
        <Input
          type="password"
          placeholder="Password *"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          isDisabled={loading}
          isRequired
        />
        <Select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          isDisabled={loading}
        >
          <option value="customer">Customer</option>
          <option value="seller">Seller</option>
        </Select>
        <Text fontSize="sm" color="gray.600" textAlign="center">
          * Required fields
        </Text>
        <Button
          colorScheme="blue"
          width="100%"
          onClick={handleRegister}
          isLoading={loading}
          loadingText="Registering..."
          isDisabled={!name.trim() || !email.trim() || !password.trim()}
        >
          Register
        </Button>
      </VStack>
    </Box>
  );
};

export default RegisterPage;
