import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Leads from "./pages/Leads";
import Team from "./pages/Team";
import PermissionTemplates from "./pages/PermissionTemplates";

import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";

const App = () => {
    return (
        <BrowserRouter>
            <Routes>

                {/* Public route */}
                <Route
                    path="/login"
                    element={<Login />}
                />

                {/* Protected routes */}
                <Route element={<ProtectedRoute />}>

                    <Route element={<Layout />}>

                        <Route
                            path="/dashboard"
                            element={<Dashboard />}
                        />

                        <Route
                            path="/leads"
                            element={<Leads />}
                        />

                        <Route
                            path="/team"
                            element={<Team />}
                        />

                        <Route
                            path="/permission-templates"
                            element={<PermissionTemplates />}
                        />

                    </Route>

                </Route>

                {/* Default route */}
                <Route
                    path="/"
                    element={<Navigate to="/dashboard" replace />}
                />

                {/* Unknown routes */}
                <Route
                    path="*"
                    element={<Navigate to="/dashboard" replace />}
                />

            </Routes>
        </BrowserRouter>
    );
};

export default App;