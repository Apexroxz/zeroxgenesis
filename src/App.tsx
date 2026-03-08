import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { WalletProvider } from "@/lib/wallet-context";
import Navbar from "@/components/Navbar";
import Notification from "@/components/Notification";
import Dashboard from "@/pages/Dashboard";
import SendPage from "@/pages/SendPage";
import SwapPage from "@/pages/SwapPage";
import MarketPage from "@/pages/MarketPage";
import NotFound from "./pages/NotFound";
import Footer from "@/components/Footer";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <WalletProvider>
          <Navbar />
          <Notification />
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/send" element={<SendPage />} />
            <Route path="/swap" element={<SwapPage />} />
            <Route path="/market" element={<MarketPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <Footer />
        </WalletProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
