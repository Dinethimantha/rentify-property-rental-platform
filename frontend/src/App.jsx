
import { Navigate, Route, Routes } from "react-router-dom";

import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProperties from "./pages/admin/AdminProperties";
import AdminApplications from "./pages/admin/AdminApplications";
import AdminAgreements from "./pages/admin/AdminAgreements";
import AdminRentPayments from "./pages/admin/AdminRentPayments";
import AdminMaintenance from "./pages/admin/AdminMaintenance";

function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to="/admin/dashboard" replace />}
      />

      <Route
        path="/admin/dashboard"
        element={<AdminDashboard />}
      />

      <Route
        path="/admin/properties"
        element={<AdminProperties />}
      />

      <Route
        path="/admin/applications"
        element={<AdminApplications />}
      />

      <Route
        path="/admin/agreements"
        element={<AdminAgreements />}
      />

      <Route
        path="/admin/rent-payments"
        element={<AdminRentPayments />}
      />

      <Route
        path="/admin/maintenance"
        element={<AdminMaintenance />}
      />

      <Route
        path="*"
        element={<Navigate to="/admin/dashboard" replace />}
      />
    </Routes>
  );
}

export default App;
