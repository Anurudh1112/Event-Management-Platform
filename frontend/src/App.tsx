
import { Navigate, Route, Routes } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Events from "./pages/Events";
import EventForm from "./pages/EventForm";
import LandingPageBuilder from "./pages/LandingPageBuilder";
import RegistrationBuilder from "./pages/RegistrationBuilder";
import PublicEvent from "./pages/PublicEvent";
import Participants from "./pages/Participants";

import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./components/DashboardLayout";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      {/* Public pages: no login required */}
      <Route path="/events/:slug" element={<PublicEvent />} />

      {/* Organization authentication */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Organization dashboard and management pages */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/events" element={<Events />} />
          <Route path="/events/new" element={<EventForm />} />
          <Route path="/events/:id/edit" element={<EventForm />} />

          <Route
            path="/events/:id/builder"
            element={<LandingPageBuilder />}
          />

          <Route
            path="/events/:id/registration"
            element={<RegistrationBuilder />}
          />

          <Route path="/participants" element={<Participants />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
