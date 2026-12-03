
import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/authContext";
import api from "../services/api";

import AddLeadForm from "../components/AddLeadForm";
import EditLeadForm from "../components/EditLeadForm";

const Leads = () => {
    const { user } = useContext(AuthContext);

    // Permission checks
    const isOwner = user?.role === "OWNER";

    const canView =
        isOwner || user?.permissions?.leads?.view === true;

    const canCreate =
        isOwner || user?.permissions?.leads?.create === true;

    const canEdit =
        isOwner || user?.permissions?.leads?.edit === true;

    const canDelete =
        isOwner || user?.permissions?.leads?.delete === true;

    const canExport =
        isOwner || user?.permissions?.leads?.export === true;

    // States
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showAddForm, setShowAddForm] = useState(false);
    const [selectedLead, setSelectedLead] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    // Search and filter states
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("");

    // Export state
    const [exporting, setExporting] = useState(false);

    // Fetch accessible leads
    const fetchLeads = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/leads");

            if (!Array.isArray(response.data.leads)) {
                throw new Error("Invalid leads response from server");
            }

            setLeads(response.data.leads);
        } catch (err) {
            console.error("Error fetching leads:", err);

            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to fetch leads"
            );
        } finally {
            setLoading(false);
        }
    };

    // Search and filter leads
    const applyFilters = async (e) => {
        if (e) {
            e.preventDefault();
        }

        try {
            setLoading(true);
            setError("");
            setSuccess("");

            const response = await api.get("/leads/search", {
                params: {
                    q: searchTerm.trim(),
                    status: statusFilter
                }
            });

            if (!Array.isArray(response.data.leads)) {
                throw new Error("Invalid search response from server");
            }

            setLeads(response.data.leads);
        } catch (err) {
            console.error("Error searching leads:", err);

            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to search leads"
            );
        } finally {
            setLoading(false);
        }
    };

    // Refresh current view
    const refreshCurrentView = async () => {
        if (searchTerm.trim() || statusFilter) {
            await applyFilters();
        } else {
            await fetchLeads();
        }
    };

    // Initial fetch when user has view permission
useEffect(() => {
    if (!canView) return;

    let ignore = false;

    const loadLeads = async () => {
        try {
            const response = await api.get("/leads");

            if (!Array.isArray(response.data.leads)) {
                throw new Error("Invalid leads response from server");
            }

            if (!ignore) {
                setLeads(response.data.leads);
                setError("");
            }
        } catch (err) {
            console.error("Error fetching leads:", err);

            if (!ignore) {
                setError(
                    err.response?.data?.message ||
                    err.message ||
                    "Unable to fetch leads"
                );
            }
        } finally {
            if (!ignore) {
                setLoading(false);
            }
        }
    };

    loadLeads();

    return () => {
        ignore = true;
    };
}, [canView]);

    // After creating a lead
    const handleLeadCreated = async () => {
        setShowAddForm(false);
        setSuccess("Lead created successfully!");

        await refreshCurrentView();
    };

    // After updating a lead
    const handleLeadUpdated = async () => {
        setSelectedLead(null);
        setSuccess("Lead updated successfully!");

        await refreshCurrentView();
    };

    // Delete lead
    const handleDeleteLead = async (lead) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${lead.name}"?`
        );

        if (!confirmed) return;

        try {
            setDeletingId(lead._id);
            setError("");
            setSuccess("");

            await api.delete(`/leads/${lead._id}`);

            setSuccess("Lead deleted successfully!");

            await refreshCurrentView();
        } catch (err) {
            console.error("Error deleting lead:", err);

            setError(
                err.response?.data?.message ||
                "Unable to delete lead. Please try again."
            );
        } finally {
            setDeletingId(null);
        }
    };

    // Export accessible leads as CSV
    const handleExportLeads = async () => {
        try {
            setExporting(true);
            setError("");
            setSuccess("");

            const response = await api.get("/leads/export", {
                responseType: "blob"
            });

            const blob = new Blob(
                [response.data],
                { type: "text/csv;charset=utf-8;" }
            );

            const downloadUrl = window.URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = downloadUrl;
            link.download = "leads.csv";

            document.body.appendChild(link);
            link.click();

            document.body.removeChild(link);
            window.URL.revokeObjectURL(downloadUrl);

            setSuccess("Leads exported successfully!");
        } catch (err) {
            console.error("Error exporting leads:", err);

            setError(
                err.response?.status === 403
                    ? "You do not have permission to export leads."
                    : "Unable to export leads. Please try again."
            );
        } finally {
            setExporting(false);
        }
    };

    // Clear search and filters
    const clearFilters = async () => {
        setSearchTerm("");
        setStatusFilter("");
        setSuccess("");

        try {
            setLoading(true);
            setError("");

            const response = await api.get("/leads");

            if (!Array.isArray(response.data.leads)) {
                throw new Error("Invalid leads response from server");
            }

            setLeads(response.data.leads);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to fetch leads"
            );
        } finally {
            setLoading(false);
        }
    };

    // Format lead status
    const getStatusClass = (status) => {
        switch (status) {
            case "NEW":
                return "status-new";

            case "CONTACTED":
                return "status-contacted";

            case "CONVERTED":
                return "status-converted";

            case "LOST":
                return "status-lost";

            default:
                return "";
        }
    };

    // Access denied page
    if (!canView) {
        return (
            <div className="leads-page">
                <div className="empty-message">
                    <h2>Access Denied</h2>
                    <p>
                        You do not have permission to view leads.
                        Please contact your organisation owner.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="leads-page">

            {/* Page heading */}
            <div className="leads-header">
                <div>
                    <h1>Leads Management</h1>
                    <p>
                        View and manage your organisation's leads.
                    </p>
                </div>

                {/* Header buttons */}
                <div className="leads-header-actions">

                    <button
                        className="refresh-button"
                        onClick={refreshCurrentView}
                        disabled={loading || exporting}
                    >
                        ↻ Refresh
                    </button>

                    {canExport && (
                        <button
                            className="export-leads-button"
                            onClick={handleExportLeads}
                            disabled={exporting || loading}
                        >
                            {exporting ? "Exporting..." : "↓ Export CSV"}
                        </button>
                    )}

                    {canCreate && (
                        <button
                            className="add-lead-button"
                            onClick={() => {
                                setShowAddForm(!showAddForm);
                                setSelectedLead(null);
                                setSuccess("");
                            }}
                        >
                            + Add New Lead
                        </button>
                    )}

                </div>
            </div>

            {/* Success message */}
            {success && (
                <div className="success-message">
                    {success}
                </div>
            )}

            {/* Error message */}
            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            {/* Add lead form */}
            {canCreate && showAddForm && (
                <AddLeadForm
                    onLeadCreated={handleLeadCreated}
                    onCancel={() => setShowAddForm(false)}
                />
            )}

            {/* Edit lead form */}
            {canEdit && selectedLead && (
                <EditLeadForm
                    lead={selectedLead}
                    onLeadUpdated={handleLeadUpdated}
                    onCancel={() => setSelectedLead(null)}
                />
            )}

            {/* Search and filters */}
            <form
                className="leads-search-form"
                onSubmit={applyFilters}
            >
                <div className="search-input-group">
                    <label htmlFor="lead-search">
                        Search Leads
                    </label>

                    <input
                        id="lead-search"
                        type="text"
                        placeholder="Search by name, email or company..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="status-filter-group">
                    <label htmlFor="status-filter">
                        Filter by Status
                    </label>

                    <select
                        id="status-filter"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="">All Statuses</option>
                        <option value="NEW">New</option>
                        <option value="CONTACTED">Contacted</option>
                        <option value="CONVERTED">Converted</option>
                        <option value="LOST">Lost</option>
                    </select>
                </div>

                <div className="search-actions">
                    <button
                        type="submit"
                        className="search-button"
                        disabled={loading}
                    >
                        Search
                    </button>

                    <button
                        type="button"
                        className="clear-filter-button"
                        onClick={clearFilters}
                        disabled={loading}
                    >
                        Clear
                    </button>
                </div>
            </form>

            {/* Lead count */}
            <div className="leads-summary">
                <div className="leads-summary-card">
                    <span>Total Accessible Leads</span>
                    <h2>{leads.length}</h2>
                </div>
            </div>

            {/* Leads table */}
            <div className="leads-table-container">

                {loading ? (
                    <div className="loading-message">
                        Loading leads...
                    </div>
                ) : leads.length === 0 ? (
                    <div className="empty-message">
                        <h3>No Leads Found</h3>
                        <p>
                            No leads match your search or selected filters.
                        </p>
                    </div>
                ) : (
                    <table className="leads-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Company</th>
                                <th>Status</th>

                                {(canEdit || canDelete) && (
                                    <th>Actions</th>
                                )}
                            </tr>
                        </thead>

                        <tbody>
                            {leads.map((lead) => (
                                <tr key={lead._id}>
                                    <td>
                                        <strong>{lead.name}</strong>
                                    </td>

                                    <td>{lead.email || "-"}</td>
                                    <td>{lead.phone || "-"}</td>
                                    <td>{lead.company || "-"}</td>

                                    <td>
                                        <span
                                            className={`lead-status ${getStatusClass(lead.status)}`}
                                        >
                                            {lead.status}
                                        </span>
                                    </td>

                                    {(canEdit || canDelete) && (
                                        <td>
                                            <div className="lead-actions">

                                                {canEdit && (
                                                    <button
                                                        className="edit-lead-button"
                                                        onClick={() => {
                                                            setShowAddForm(false);
                                                            setSuccess("");
                                                            setError("");
                                                            setSelectedLead(lead);
                                                        }}
                                                    >
                                                        Edit
                                                    </button>
                                                )}

                                                {canDelete && (
                                                    <button
                                                        className="delete-lead-button"
                                                        onClick={() => handleDeleteLead(lead)}
                                                        disabled={deletingId === lead._id}
                                                    >
                                                        {deletingId === lead._id
                                                            ? "Deleting..."
                                                            : "Delete"}
                                                    </button>
                                                )}

                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default Leads;
