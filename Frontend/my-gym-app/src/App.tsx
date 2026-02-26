import { Toaster } from "./components/ui/toaster";
import { Toaster as Sonner } from "./components/ui/sonner";
import { TooltipProvider } from "./components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { AuthProvider, useAuth } from "./lib/auth";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Register from "./pages/Register";
import EmailConfirmation from "./pages/EmailConfirmation";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import PaymentSuccess from "./pages/PaymentSuccess";

// Pages
import ClientDashboard from "./pages/client/ClientDashboard";
import ClientProfile from "./pages/client/ClientProfile";
import Subscriptions from "./pages/client/Subscriptions";
import DietPlans from "./pages/client/DietPlans";
import Payments from "./pages/client/Payments";
import TrainerDashboard from "./pages/trainer/TrainerDashboard";
import TrainerProfile from "./pages/trainer/TrainerProfile";
import TrainerList from "./pages/trainer/TrainerList";
import AdminDashboard from "./pages/admin/AdminDashboard";
import UserManagement from "./pages/admin/UserManagement";
import TrainerManagement from "./pages/admin/TrainerManagement";
import ChatPage from "./pages/Chat";

// New Import for the Diet Plan Management Page
import DietPlanManagement from "./components/DietPlan";

const queryClient = new QueryClient();

const DashboardRouter = () => {
  const { user, isLoading } = useAuth();
  if (isLoading) return <div className="flex h-screen items-center justify-center text-primary font-black uppercase tracking-widest">Loading Neural Grid...</div>;
  if (!user) return <Navigate to="/login" replace />;

  const role = user.role?.toUpperCase();
  switch (role) {
    case 'ADMIN': return <AdminDashboard />;
    case 'TRAINER': return <TrainerDashboard />;
    case 'CLIENT': return <ClientDashboard />;
    default: return <ClientDashboard />;
  }
};

const ProfileRouter = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  const role = user.role?.toUpperCase();
  
  switch (role) {
    case 'CLIENT': return <ClientProfile />;
    case 'TRAINER': return <TrainerProfile />;
    default: return <ClientProfile />;
  }
};
// NEW: Diet Plan Router to handle the different views
const DietPlanRouter = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  const role = user.role?.toUpperCase();
  
  switch (role) {
    case 'TRAINER':
    case 'ADMIN':
      // FIX: Add currentUserId={user.id} here!
      // If your user object uses "nameid" or "userId", use that instead.
      return <DietPlanManagement 
                currentUserRole={user.role} 
                currentUserId={user.userId || (user as any).nameid} 
             />; 
    case 'CLIENT':
    default:
      return <DietPlans />; 
  }
};
const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* PUBLIC PAGES (No Layout/Sidebar) */}
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/confirm-email" element={<EmailConfirmation />} />

            {/* STRIPE REDIRECT TARGET - PUBLIC FOR PROCESSING */}
            <Route path="/payment-success" element={<PaymentSuccess />} />

            {/* MEMBER PAGES (Wrapped in Layout with Sidebar) */}
            <Route element={<Layout><Outlet /></Layout>}>
              
              <Route path="/dashboard" element={
                <ProtectedRoute><DashboardRouter /></ProtectedRoute>
              } />
              
              <Route path="/profile" element={
                <ProtectedRoute><ProfileRouter /></ProtectedRoute>
              } />

              {/* Chat Integration */}
              <Route path="/chat/:roomId" element={
                <ProtectedRoute><ChatPage /></ProtectedRoute>
              } />

              {/* Client specific */}
              <Route path="/subscriptions" element={
                <ProtectedRoute roles={['Client']}><Subscriptions /></ProtectedRoute>
              } />
              
              {/* UPDATED DIET PLANS ROUTE */}
              <Route path="/diet-plans" element={
                <ProtectedRoute roles={['Client', 'Trainer', 'Admin']}>
                  <DietPlanRouter />
                </ProtectedRoute>
              } />
              
              <Route path="/payments" element={
                <ProtectedRoute roles={['Client']}><Payments /></ProtectedRoute>
              } />
              
              <Route path="/trainers" element={
                <ProtectedRoute roles={['Client']}><TrainerList /></ProtectedRoute>
              } />

              {/* Admin specific */}
              <Route path="/admin/users" element={
                <ProtectedRoute roles={['Admin']}><UserManagement /></ProtectedRoute>
              } />
              
              <Route path="/admin/trainers" element={
                <ProtectedRoute roles={['Admin']}><TrainerManagement /></ProtectedRoute>
              } />
              
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;