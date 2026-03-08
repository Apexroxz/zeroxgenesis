import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { WalletProvider } from "@/lib/wallet-context";
import Navbar from "@/components/Navbar";
import BottomTabs from "@/components/BottomTabs";
import Notification from "@/components/Notification";
import Footer from "@/components/Footer";


const Dashboard = lazy(() => import("@/pages/Dashboard"));
const SendPage = lazy(() => import("@/pages/SendPage"));
const SwapPage = lazy(() => import("@/pages/SwapPage"));
const MarketPage = lazy(() => import("@/pages/MarketPage"));
const InvestPage = lazy(() => import("@/pages/InvestPage"));
const EarnPage = lazy(() => import("@/pages/EarnPage"));
const AuthPage = lazy(() => import("@/pages/AuthPage"));
const ResetPasswordPage = lazy(() => import("@/pages/ResetPasswordPage"));
const ProfilePage = lazy(() => import("@/pages/ProfilePage"));
const NotFound = lazy(() => import("@/pages/NotFound"));

const queryClient = new QueryClient();

// App root
const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <WalletProvider>
          <Navbar />
          <Notification />
          <Suspense fallback={<div className="min-h-screen" />}>
            <Routes>
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/" element={<Dashboard />} />
              <Route path="/send" element={<SendPage />} />
              <Route path="/swap" element={<SwapPage />} />
              <Route path="/market" element={<MarketPage />} />
              <Route path="/invest" element={<InvestPage />} />
              <Route path="/earn" element={<EarnPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
          <Footer />
          <BottomTabs />
        </WalletProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
