import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import PhysicalCopy from "./pages/PhysicalCopy";
import AdminPasswordSetup from "./pages/AdminPasswordSetup";
import StudentDashboard from "./pages/StudentDashboard";
import StudentJournalForm from "./pages/StudentJournalForm";
import AdminDashboard from "./pages/AdminDashboard";
import AdminJournalReview from "./pages/AdminJournalReview";
import StudentProfile from "./pages/StudentProfile";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/login"} component={Login} />
      <Route path={"/register"} component={Register} />
      <Route path={"/forgot-password"} component={ForgotPassword} />
      <Route path={"/reset-password"} component={ResetPassword} />
      <Route path={"/family-copy"} component={PhysicalCopy} />
      <Route path={"/admin/setup-password"} component={AdminPasswordSetup} />
      <Route path={"/student/dashboard"} component={StudentDashboard} />
      <Route path="/student/journal/new" component={StudentJournalForm} />
      <Route path="/student/profile" component={StudentProfile} />
      <Route path="/admin/dashboard" component={AdminDashboard} />
      <Route path="/admin/journal/:id" component={AdminJournalReview} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
