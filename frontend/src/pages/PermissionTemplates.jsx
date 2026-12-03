

import { useCallback, useEffect, useState } from "react";
import api from "../services/api";
import "./PermissionTemplates.css";

import {
    ShieldCheck,
    Plus,
    Pencil,
    Users,
    Save,
    X,
    RefreshCw
} from "lucide-react";

const defaultPermissions = {
    leads: {
        view: false,
        create: false,
        edit: false,
        delete: false,
        export: false
    }
};

const permissionLabels = [
    { key: "view", label: "View Leads", description: "Allow access to the Leads page." },
    { key: "create", label: "Create Leads", description: "Allow creating new leads." },
    { key: "edit", label: "Edit Leads", description: "Allow updating existing leads." },
    { key: "delete", label: "Delete Leads", description: "Allow deleting leads." },
    { key: "export", label: "Export Leads", description: "Allow downloading leads as CSV." }
];

const getTeamMembers = (data) => {
    if (Array.isArray(data.members)) return data.members;
    if (Array.isArray(data.users)) return data.users;
    if (Array.isArray(data.team)) return data.team;
    if (Array.isArray(data.employees)) return data.employees;
    return [];
};

const PermissionTemplates = () => {
    const [templates, setTemplates] = useState([]);
    const [members, setMembers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [assigningId, setAssigningId] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [teamError, setTeamError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [name, setName] = useState("");
    const [permissions, setPermissions] = useState({
        leads: { ...defaultPermissions.leads }
    });
    const [leadVisibility, setLeadVisibility] = useState("ASSIGNED");

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError("");
        setTeamError("");

        const [templateResult, teamResult] = await Promise.allSettled([
            api.get("/permission-templates"),
            api.get("/team")
        ]);

        if (templateResult.status === "fulfilled") {
            setTemplates(templateResult.value.data.templates || []);
        } else {
            setError(
                templateResult.reason.response?.data?.message ||
                "Failed to load permission templates."
            );
        }

        if (teamResult.status === "fulfilled") {
            setMembers(getTeamMembers(teamResult.value.data));
        } else {
            setTeamError(
                teamResult.reason.response?.data?.message ||
                "Failed to load team members."
            );
        }

        setLoading(false);
    }, []);

    useEffect(() => {
    let ignore = false;

    const loadData = async () => {
        const [templateResult, teamResult] = await Promise.allSettled([
            api.get("/permission-templates"),
            api.get("/team")
        ]);

        if (ignore) return;

        if (templateResult.status === "fulfilled") {
            setTemplates(templateResult.value.data.templates || []);
            setError("");
        } else {
            setError(
                templateResult.reason.response?.data?.message ||
                "Failed to load permission templates."
            );
        }

        if (teamResult.status === "fulfilled") {
            setMembers(getTeamMembers(teamResult.value.data));
            setTeamError("");
        } else {
            setTeamError(
                teamResult.reason.response?.data?.message ||
                "Failed to load team members."
            );
        }

        setLoading(false);
    };

    loadData();

    return () => {
        ignore = true;
    };
}, []);

    const resetForm = () => {
        setName("");
        setPermissions({
            leads: { ...defaultPermissions.leads }
        });
        setLeadVisibility("ASSIGNED");
        setEditingId(null);
        setShowForm(false);
    };

    const openCreateForm = () => {
        setError("");
        setSuccess("");
        setName("");
        setPermissions({
            leads: { ...defaultPermissions.leads }
        });
        setLeadVisibility("ASSIGNED");
        setEditingId(null);
        setShowForm(true);
    };

    const openEditForm = (template) => {
        setError("");
        setSuccess("");
        setName(template.name);
        setPermissions({
            leads: {
                ...defaultPermissions.leads,
                ...template.permissions?.leads
            }
        });
        setLeadVisibility(template.leadVisibility || "ASSIGNED");
        setEditingId(template._id);
        setShowForm(true);
    };

    const handlePermissionChange = (key, checked) => {
        setPermissions((previous) => ({
            ...previous,
            leads: {
                ...previous.leads,
                [key]: checked
            }
        }));
    };

    const handleSaveTemplate = async (event) => {
        event.preventDefault();

        if (!name.trim()) {
            setError("Please enter a template name.");
            return;
        }

        setSaving(true);
        setError("");
        setSuccess("");

        const payload = {
            name: name.trim(),
            permissions,
            leadVisibility
        };

        try {
            if (editingId) {
                await api.put(`/permission-templates/${editingId}`, payload);
                setSuccess("Permission template updated successfully.");
            } else {
                await api.post("/permission-templates", payload);
                setSuccess("Permission template created successfully.");
            }

            resetForm();
            await fetchData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to save permission template."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleAssignTemplate = async (userId, templateId) => {
        if (!templateId) return;

        setAssigningId(userId);
        setError("");
        setSuccess("");

        try {
            await api.put(`/permission-templates/assign/${userId}`, {
                templateId
            });

            setSuccess("Permission template assigned successfully.");
            await fetchData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to assign permission template."
            );
        } finally {
            setAssigningId(null);
        }
    };

    return (
        <div className="permission-templates-page space-y-6">

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1>Permission Templates</h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Create permission templates and control what your team members can access.
                    </p>
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={fetchData}
                        disabled={loading}
                        className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>

                    <button
                        onClick={openCreateForm}
                        className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                    >
                        <Plus size={17} />
                        Create Template
                    </button>
                </div>
            </div>

            {/* Messages */}
            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {success && (
                <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                    {success}
                </div>
            )}

            {teamError && (
                <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-3 text-sm text-yellow-800">
                    {teamError}
                </div>
            )}

            {/* Create/Edit Form */}
            {showForm && (
                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <div className="mb-5 flex items-center justify-between">
                        <h2>
                            {editingId ? "Edit Permission Template" : "Create Permission Template"}
                        </h2>

                        <button
                            onClick={resetForm}
                            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                            aria-label="Close form"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <form onSubmit={handleSaveTemplate} className="space-y-6">
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Template Name
                            </label>

                            <input
                                type="text"
                                value={name}
                                onChange={(event) => setName(event.target.value)}
                                placeholder="Example: Sales Executive"
                                required
                            />
                        </div>

                        <div>
                            <h3 className="mb-3">
                                Lead Permissions
                            </h3>

                            <div className="space-y-3">
                                {permissionLabels.map((item) => (
                                    <label
                                        key={item.key}
                                        className="flex cursor-pointer items-start gap-3 rounded-lg border border-gray-200 p-3"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={permissions.leads[item.key]}
                                            onChange={(event) =>
                                                handlePermissionChange(
                                                    item.key,
                                                    event.target.checked
                                                )
                                            }
                                            className="mt-1"
                                        />

                                        <span>
                                            <span className="block text-sm font-medium text-gray-800">
                                                {item.label}
                                            </span>
                                            <span className="text-xs text-gray-500">
                                                {item.description}
                                            </span>
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h3 className="mb-3">
                                Lead Visibility
                            </h3>

                            <div className="space-y-3">
                                <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-gray-200 p-3">
                                    <input
                                        type="radio"
                                        name="leadVisibility"
                                        checked={leadVisibility === "ASSIGNED"}
                                        onChange={() => setLeadVisibility("ASSIGNED")}
                                        className="mt-1"
                                    />

                                    <span>
                                        <span className="block text-sm font-medium text-gray-800">
                                            Assigned Leads Only
                                        </span>
                                        <span className="text-xs text-gray-500">
                                            Members can view only leads assigned to them.
                                        </span>
                                    </span>
                                </label>

                                <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-gray-200 p-3">
                                    <input
                                        type="radio"
                                        name="leadVisibility"
                                        checked={leadVisibility === "ALL"}
                                        onChange={() => setLeadVisibility("ALL")}
                                        className="mt-1"
                                    />

                                    <span>
                                        <span className="block text-sm font-medium text-gray-800">
                                            All Organisation Leads
                                        </span>
                                        <span className="text-xs text-gray-500">
                                            Members can view all leads belonging to the organisation.
                                        </span>
                                    </span>
                                </label>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-3">
                            <button
                                type="submit"
                                disabled={saving}
                                className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white"
                            >
                                <Save size={16} />
                                {saving
                                    ? "Saving..."
                                    : editingId
                                        ? "Update Template"
                                        : "Create Template"}
                            </button>

                            <button
                                type="button"
                                onClick={resetForm}
                                className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Existing Templates */}
            <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                <div className="border-b border-gray-200 p-5">
                    <div className="flex items-center gap-2">
                        <ShieldCheck className="text-blue-600" size={21} />
                        <h2>Organisation Templates</h2>
                    </div>

                    <p className="mt-1 text-sm text-gray-500">
                        {templates.length} permission template(s) available
                    </p>
                </div>

                {loading ? (
                    <div className="p-8 text-center text-sm text-gray-500">
                        Loading permission templates...
                    </div>
                ) : templates.length === 0 ? (
                    <div className="p-8 text-center">
                        <ShieldCheck className="mx-auto mb-3 text-gray-400" size={36} />

                        <p className="font-medium text-gray-700">
                            No permission templates found
                        </p>

                        <p className="mt-1 text-sm text-gray-500">
                            Create your first template to manage team permissions.
                        </p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-200">
                        {templates.map((template) => (
                            <div
                                key={template._id}
                                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div>
                                    <h3>{template.name}</h3>

                                    <div className="mt-2 flex flex-wrap gap-2">
                                        {permissionLabels.map((item) => (
                                            <span
                                                key={item.key}
                                                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                                    template.permissions?.leads?.[item.key]
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-gray-100 text-gray-500"
                                                }`}
                                            >
                                                {item.label}:{" "}
                                                {template.permissions?.leads?.[item.key]
                                                    ? "Yes"
                                                    : "No"}
                                            </span>
                                        ))}
                                    </div>

                                    <p className="mt-2 text-xs text-gray-500">
                                        Lead visibility:{" "}
                                        {template.leadVisibility === "ALL"
                                            ? "All organisation leads"
                                            : "Assigned leads only"}
                                    </p>
                                </div>

                                <button
                                    onClick={() => openEditForm(template)}
                                    className="flex shrink-0 items-center justify-center gap-2 rounded-lg border border-blue-200 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
                                >
                                    <Pencil size={15} />
                                    Edit
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Team Assignment */}
            <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                <div className="border-b border-gray-200 p-5">
                    <div className="flex items-center gap-2">
                        <Users className="text-blue-600" size={21} />
                        <h2>Assign Templates to Team Members</h2>
                    </div>

                    <p className="mt-1 text-sm text-gray-500">
                        Select a permission template for each member.
                    </p>
                </div>

                {members.length === 0 ? (
                    <div className="p-6 text-center text-sm text-gray-500">
                        No team members available to assign templates.
                    </div>
                ) : (
                    <div className="divide-y divide-gray-200">
                        {members.map((member) => {
                            const memberId = member._id || member.id;

                            return (
                                <div
                                    key={memberId}
                                    className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
                                >
                                    <div>
                                        <p className="font-medium text-gray-800">
                                            {member.name}
                                        </p>

                                        <p className="text-sm text-gray-500">
                                            {member.email}
                                        </p>
                                    </div>

                                    <select
                                        value={
                                            member.templateId?._id ||
                                            member.templateId ||
                                            ""
                                        }
                                        disabled={assigningId === memberId}
                                        onChange={(event) =>
                                            handleAssignTemplate(
                                                memberId,
                                                event.target.value
                                            )
                                        }
                                        className="w-full sm:max-w-xs"
                                    >
                                        <option value="" disabled>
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

                                    {assigningId === memberId && (
                                        <span className="text-xs text-blue-600">
                                            Assigning...
                                        </span>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default PermissionTemplates;
