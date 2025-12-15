import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Weather from "./pages/Weather";
import PlantingAreas from "./pages/PlantingAreas";
import Prices from "./pages/Prices";
import Products from "./pages/Products";
import AIChat from "./pages/AiChat";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";
import { FloatingLineButton } from "./components/FloatingLineButton";
import { ScrollToTop } from "./components/ScrollToTop";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/weather" element={<Weather />} />
          <Route path="/planting-areas" element={<PlantingAreas />} />
          <Route path="/prices" element={<Prices />} />
          <Route path="/products" element={<Products />} />
          <Route path="/ai-chat" element={<AIChat />} />
          <Route path="/auth" element={<Auth />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        <FloatingLineButton />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
