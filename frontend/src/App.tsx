import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { AuthProvider } from "@/contexts/AuthContext";
import { Layout } from "@/components/Layout";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AILoadingIndicator } from "@/components/ai/AILoadingIndicator";
import {
  DashboardPage,
  TasksPage,
  CalendarPage,
  JournalPage,
  PlannerPage,
  InsightsPage,
  ProjectsPage,
  ProjectDetailPage,
  SettingsPage,
  AboutPage,
  LoginPage,
  RegisterPage,
  OnboardingPage,
  MarketingPage,
} from "@/pages";
import { TestAILoadingPage } from "@/pages/TestAILoadingPage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60, // 1 minute - data considered fresh
      gcTime: 1000 * 60 * 5, // 5 minutes - garbage collection time (formerly cacheTime)
      retry: 1, // Single retry on failure
      refetchOnWindowFocus: false, // Don't refetch when window regains focus
    },
    mutations: {
      retry: 0, // Don't retry mutations
    },
  },
});

const router = createBrowserRouter([
  // Public routes
  { path: "/", element: <MarketingPage /> },
  { path: "/login", element: <LoginPage /> },
  { path: "/register", element: <RegisterPage /> },
  { path: "/onboarding", element: <OnboardingPage /> },
  { path: "/test-ai-loading", element: <TestAILoadingPage /> },
  // Protected routes - App dashboard
  {
    path: "/app",
    element: (
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "tasks", element: <TasksPage /> },
      { path: "calendar", element: <CalendarPage /> },
      { path: "journal", element: <JournalPage /> },
      { path: "planner", element: <PlannerPage /> },
      { path: "insights", element: <InsightsPage /> },
      { path: "projects", element: <ProjectsPage /> },
      { path: "projects/:projectId", element: <ProjectDetailPage /> },
      { path: "settings", element: <SettingsPage /> },
      { path: "about", element: <AboutPage /> },
    ],
  },
]);

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
        <Toaster
          position="bottom-right"
          toastOptions={{
            duration: 4000,
            className: "text-sm",
          }}
          richColors
          closeButton
        />
        <AILoadingIndicator position="bottom-left" />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
