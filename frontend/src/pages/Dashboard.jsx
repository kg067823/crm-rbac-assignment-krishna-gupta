
import { useEffect, useState } from "react";
import { useAuth } from "../context/useAuth";
import api from "../services/api";

const Dashboard = () => {
    const { user } = useAuth();

    const [stats, setStats] = useState({
        totalLeads: 0,
        newLeads: 0,
        teamMembers: 0,
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchDashboardStats = async () => {
        try {
            setLoading(true);
            setError("");

            // Fetch leads accessible to the logged-in user
            const leadsResponse = await api.get("/leads");

            const leads = leadsResponse.data.leads || [];

            const totalLeads =
                leadsResponse.data.count ?? leads.length;

            const newLeads = leads.filter(
                (lead) => lead.status?.toUpperCase() === "NEW"
            ).length;

            let teamMembers = 0;

            // Only owners can access team information
            if (user?.role === "OWNER") {
                const teamResponse = await api.get("/team");

                teamMembers =
                    teamResponse.data.count ??
                    teamResponse.data.employees?.length ??
                    0;
            }

            setStats({
                totalLeads,
                newLeads,
                teamMembers,
            });
        } catch (err) {
            console.error("Dashboard error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load dashboard statistics."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
    if (!user?.role) return;

    let ignore = false;

    const loadStats = async () => {
        try {
            setError("");

            const leadsResponse = await api.get("/leads");

            if (ignore) return;

            const leads = leadsResponse.data.leads || [];

            const totalLeads =
                leadsResponse.data.count ?? leads.length;

            const newLeads = leads.filter(
                (lead) => lead.status?.toUpperCase() === "NEW"
            ).length;

            let teamMembers = 0;

            if (user.role === "OWNER") {
                const teamResponse = await api.get("/team");

                if (ignore) return;

                teamMembers =
                    teamResponse.data.count ??
                    teamResponse.data.employees?.length ??
                    0;
            }

            if (ignore) return;

            setStats({
                totalLeads,
                newLeads,
                teamMembers,
            });
        } catch (err) {
            if (!ignore) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load dashboard statistics."
                );
            }
        } finally {
            if (!ignore) {
                setLoading(false);
            }
        }
    };

    loadStats();

    return () => {
        ignore = true;
    };
}, [user?.role]);

    return (
        <div className="dashboard-page">
            <div className="page-heading">
                <h1>Welcome, {user?.name || "User"}!</h1>
                <p>Here's an overview of your CRM workspace.</p>

                <button
                    className="refresh-button"
                    onClick={fetchDashboardStats}
                    disabled={loading}
                >
                    {loading ? "Loading..." : "Refresh"}
                </button>
            </div>

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            <div className="stats-grid">
                <div className="stat-card">
                    <h3>Total Leads</h3>
                    <h2>{loading ? "--" : stats.totalLeads}</h2>
                    <p>Accessible leads in your organisation</p>
                </div>

                <div className="stat-card">
                    <h3>New Leads</h3>
                    <h2>{loading ? "--" : stats.newLeads}</h2>
                    <p>Leads with NEW status</p>
                </div>

                {user?.role === "OWNER" && (
                    <div className="stat-card">
                        <h3>Team Members</h3>
                        <h2>{loading ? "--" : stats.teamMembers}</h2>
                        <p>Members in your organisation</p>
                    </div>
                )}

                <div className="stat-card">
                    <h3>Your Role</h3>
                    <h2 className="role-value">
                        {user?.role || "USER"}
                    </h2>
                    <p>Current account role</p>
                </div>
            </div>

            <div className="dashboard-welcome">
                <h2>CRM Workspace</h2>
                <p>
                    Your workspace is ready. Use the sidebar to manage
                    leads and access the features available to your role.
                </p>
            </div>
        </div>
    );
};

export default Dashboard;
