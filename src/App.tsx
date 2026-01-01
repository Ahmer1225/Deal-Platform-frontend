import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ChakraProvider, Box, extendTheme } from "@chakra-ui/react";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ProductPage from "./pages/ProductPage";
import DealDetailPage from "./pages/DealDetailPage";
import SellerDashboard from "./pages/SellerDashboard";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

const theme = extendTheme({
  config: {
    initialColorMode: "light",
    useSystemColorMode: false,
  },
});

function App() {
  // Move useEffect inside the App component
  useEffect(() => {
    const user = localStorage.getItem("user");
    const token = localStorage.getItem("token");
    console.log("🔍 Current auth status:", { user, token });
  }, []);

  return (
    <ChakraProvider theme={theme}>
      <BrowserRouter>
        <Navbar />
        <Box minH="80vh" bg="gray.50" pb={10}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/product/:id" element={<ProductPage />} />
            <Route path="/seller/dashboard" element={<SellerDashboard />} />
            <Route path="/deal/:id" element={<DealDetailPage />} />
          </Routes>
        </Box>
        <Footer />
      </BrowserRouter>
    </ChakraProvider>
  );
}

export default App;
