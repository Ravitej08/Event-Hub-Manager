import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import LoginPage from "@/pages/login";
import AdminDashboard from "@/pages/admin";
import CoordinatorDashboard from "@/pages/coordinator";
import CreateEventPage from "@/pages/coordinator-events-new";
import CoordinatorEventDetail from "@/pages/coordinator-event-detail";
import StudentDashboard from "@/pages/student";
import RegisterPage from "@/pages/register";
import { AppLayout } from "@/components/app-layout";
import { useAuthStore } from "./hooks/use-auth";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function ProtectedRoute({ component: Component, allowedRole }: { component: any, allowedRole?: string }) {
  const { user, role } = useAuthStore();
  
  if (!user) {
    return <Redirect to="/" />;
  }
  
  if (allowedRole && role !== allowedRole) {
    // Redirect to their respective home
    if (role === "admin") return <Redirect to="/admin" />;
    if (role === "coordinator") return <Redirect to="/coordinator" />;
    return <Redirect to="/student" />;
  }
  
  return <Component />;
}

function Router() {
  const { user, role } = useAuthStore();

  return (
    <Switch>
      <Route path="/">
        {user ? (
          role === "admin" ? <Redirect to="/admin" /> :
          role === "coordinator" ? <Redirect to="/coordinator" /> :
          <Redirect to="/student" />
        ) : (
          <LoginPage />
        )}
      </Route>
      
      <Route path="/register/:token">
        <RegisterPage />
      </Route>

      <Route path="/admin">
        <AppLayout>
          <ProtectedRoute component={AdminDashboard} allowedRole="admin" />
        </AppLayout>
      </Route>

      <Route path="/coordinator">
        <AppLayout>
          <ProtectedRoute component={CoordinatorDashboard} allowedRole="coordinator" />
        </AppLayout>
      </Route>
      
      <Route path="/coordinator/events/new">
        <AppLayout>
          <ProtectedRoute component={CreateEventPage} allowedRole="coordinator" />
        </AppLayout>
      </Route>

      <Route path="/coordinator/events/:id">
        <AppLayout>
          <ProtectedRoute component={CoordinatorEventDetail} allowedRole="coordinator" />
        </AppLayout>
      </Route>

      <Route path="/student">
        <AppLayout>
          <ProtectedRoute component={StudentDashboard} allowedRole="student" />
        </AppLayout>
      </Route>

      <Route>
        <AppLayout>
          <NotFound />
        </AppLayout>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster theme="dark" />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
