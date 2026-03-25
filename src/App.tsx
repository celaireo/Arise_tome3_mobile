import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { ContentProvider } from "./contexts/ContentContext";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import Home from "./pages/Home";
import CategoryView from "./pages/CategoryView";
import ElementDetail from "./pages/ElementDetail";
import Auth from "./pages/Auth";
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

// Initialize admin user on app load
const initializeAdmin = async () => {
  try {
    const { data, error } = await supabase.functions.invoke('init-admin');
    if (error) throw error;
    if (data?.created) {
      console.log('✅ Compte admin initialisé:', data.email);
    }
  } catch (error) {
    console.error('Erreur lors de l\'initialisation admin:', error);
  }
};

const App = () => {
  useEffect(() => {
    initializeAdmin();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
        <TooltipProvider>
          <ContentProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="/category/:categoryId" element={<CategoryView />} />
                <Route path="/category/:categoryId/element/:elementId" element={<ElementDetail />} />
                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </ContentProvider>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
