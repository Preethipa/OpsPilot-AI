
import { Navigate, Route, Routes } from "react-router-dom";

import Login from "../pages/auth/Login";
import AdminDashboard from "../pages/admin/AdminDashboard";
import ManagerDashboard from "../pages/manager/ManagerDashboard";
import TechnicianDashboard from "../pages/technician/TechnicianDashboard";
import Unauthorized from "../pages/Unauthorized";

import ProtectedRoute from "./ProtectedRoute";
import RoleRedirect from "./RoleRedirect";
import WorkOrders from "../pages/admin/WorkOrders";
import MyWorkOrders from "../pages/technician/MyWorkOrders";
import Customers from "../pages/admin/Customers";
import Assets from "../pages/admin/Assets";
import Technicians from "../pages/admin/Technicians";

function AppRoutes() {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />

            <Route path="/unauthorized" element={<Unauthorized />} />

            <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
                <Route
                    path="/admin/dashboard"
                    element={<AdminDashboard />}
                />
                <Route
                    path="/admin/work-orders"
                    element={<WorkOrders />}
                /><Route path="/admin/assets" element={<Assets />} />
                <Route path="/admin/customers" element={<Customers />} />
                <Route
                    path="/admin/technicians"
                    element={<Technicians />}
                />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={["manager"]} />}>
                <Route
                    path="/manager/dashboard"
                    element={<ManagerDashboard />}
                />

                <Route
                    path="/manager/work-orders"
                    element={<WorkOrders />}
                />
                <Route path="/manager/assets" element={<Assets />} />
                <Route
                    path="/manager/technicians"
                    element={<Technicians />}
                />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={["technician"]} />}>
                <Route
                    path="/technician/dashboard"
                    element={<TechnicianDashboard />}
                />
                <Route
                    path="/technician/work-orders"
                    element={<MyWorkOrders />}
                />
                <Route path="/technician/assets" element={<Assets />} />
            </Route>

            <Route path="/" element={<RoleRedirect />} />

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

export default AppRoutes;
