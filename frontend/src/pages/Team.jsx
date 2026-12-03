
import { useEffect, useState } from "react";
import {
    Users,
    UserPlus,
    RefreshCw,
    X,
    Mail,
    ShieldCheck
} from "lucide-react";

import api from "../services/api";

const Team = () => {
    const [members, setMembers] = useState([]);
    const [templates, setTemplates] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showForm, setShowForm] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        templateId: ""
    });

    // Load team members and permission templates
    const fetchData = async () => {
        setLoading(true);
        setError("");

        try {
            const [teamResponse, templateResponse] =
                await Promise.all([
                    api.get("/team"),
                    api.get("/permission-templates")
                ]);

            setMembers(teamResponse.data.employees || []);
            setTemplates(templateResponse.data.templates || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to load team information."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let ignore = false;

        const loadData = async () => {
            try {
                const [teamResponse, templateResponse] =
                    await Promise.all([
                        api.get("/team"),
                        api.get("/permission-templates")
                    ]);

                if (ignore) return;

                setMembers(teamResponse.data.employees || []);
                setTemplates(templateResponse.data.templates || []);
            } catch (err) {
                if (!ignore) {
                    setError(
                        err.response?.data?.message ||
                        "Failed to load team information."
                    );
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        };

        loadData();

        return () => {
            ignore = true;
        };
    }, []);

    const handleInputChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const resetForm = () => {
        setFormData({
            name: "",
            email: "",
            password: "",
            templateId: ""
        });

        setShowForm(false);
    };

    // Create a new team member
    const handleCreateMember = async (event) => {
        event.preventDefault();

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            await api.post("/team", formData);

            setSuccess("Team member created successfully.");

            resetForm();

            await fetchData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to create team member."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="team-page">

            {/* Header */}
            <div className="leads-header">
                <div>
                    <h1>Team Management</h1>
                    <p>
                        Manage your organisation's employees and
                        their access permissions.
                    </p>
                </div>

                <div className="leads-header-actions">
                    <button
                        className="refresh-button"
                        onClick={fetchData}
                        disabled={loading}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>

                    <button
                        className="add-lead-button"
                        onClick={() => {
                            setError("");
                            setSuccess("");
                            setShowForm(true);
                        }}
                    >
                        <UserPlus size={17} />
                        Add Team Member
                    </button>
                </div>
            </div>

            {/* Messages */}
            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            {success && (
                <div className="success-message">
                    {success}
                </div>
            )}

            {/* Summary */}
            <div className="leads-summary">
                <div className="leads-summary-card">
                    <span>Total Team Members</span>
                    <h2>{members.length}</h2>
                </div>
            </div>

            {/* Create Member Form */}
            {showForm && (
                <div className="add-lead-card">

                    <div className="add-lead-heading">
                        <div>
                            <h2>Add New Team Member</h2>
                            <p>
                                Create an employee account and assign
                                a permission template.
                            </p>
                        </div>

                        <button
                            className="cancel-icon-button"
                            onClick={resetForm}
                            type="button"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    <form onSubmit={handleCreateMember}>

                        <div className="lead-form-grid">

                            <div className="form-group">
                                <label>Full Name</label>

                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    placeholder="Enter employee name"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Email Address</label>

                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    placeholder="employee@example.com"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Password</label>

                                <input
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleInputChange}
                                    placeholder="Minimum 8 characters"
                                    minLength={8}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Permission Template</label>

                                <select
                                    name="templateId"
                                    value={formData.templateId}
                                    onChange={handleInputChange}
                                    required
                                >
                                    <option value="">
                                        Select a template
                                    </option>

                                    {templates.map((template) => (
                                        <option
                                            key={template._id}
                                            value={template._id}
                                        >
                                            {template.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                        </div>

                        <div className="lead-form-actions">

                            <button
                                type="button"
                                className="cancel-button"
                                onClick={resetForm}
                                disabled={saving}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="submit-lead-button"
                                disabled={saving || templates.length === 0}
                            >
                                {saving
                                    ? "Creating..."
                                    : "Create Team Member"}
                            </button>

                        </div>

                        {templates.length === 0 && (
                            <p className="error-message">
                                Create a permission template before
                                adding a team member.
                            </p>
                        )}

                    </form>
                </div>
            )}

            {/* Team Members */}
            <div className="leads-table-container">

                <div style={{ padding: "20px" }}>
                    <h2>Organisation Team</h2>
                    <p style={{ color: "#6b7280", fontSize: "13px" }}>
                        Employees belonging to your organisation.
                    </p>
                </div>

                {loading ? (
                    <div className="loading-message">
                        Loading team members...
                    </div>
                ) : members.length === 0 ? (
                    <div className="empty-message">
                        <Users size={36} />

                        <h3>No Team Members Found</h3>

                        <p>
                            Add your first employee to your organisation.
                        </p>
                    </div>
                ) : (
                    <div className="leads-table-container">
                        <table className="leads-table">
                            <thead>
                                <tr>
                                    <th>Employee</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Permission Template</th>
                                    <th>Lead Visibility</th>
                                </tr>
                            </thead>

                            <tbody>
                                {members.map((member) => {
                                    const assignedTemplate =
                                        member.templateId &&
                                        typeof member.templateId === "object"
                                            ? member.templateId
                                            : null;

                                    return (
                                        <tr key={member._id || member.id}>
                                            <td>
                                                <strong>
                                                    {member.name}
                                                </strong>
                                            </td>

                                            <td>
                                                <Mail
                                                    size={14}
                                                    style={{
                                                        display: "inline",
                                                        marginRight: "6px"
                                                    }}
                                                />
                                                {member.email}
                                            </td>

                                            <td>
                                                <span className="lead-status status-new">
                                                    {member.role || "MEMBER"}
                                                </span>
                                            </td>

                                            <td>
                                                <ShieldCheck
                                                    size={14}
                                                    style={{
                                                        display: "inline",
                                                        marginRight: "5px"
                                                    }}
                                                />
                                                {assignedTemplate?.name || "Not assigned"}
                                            </td>

                                            <td>
                                                {assignedTemplate?.leadVisibility === "ALL"
                                                    ? "All organisation leads"
                                                    : "Assigned leads only"}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

            </div>
        </div>
    );
};

export default Team;
