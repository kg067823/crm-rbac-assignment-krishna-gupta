import { useState } from "react";
import api from "../services/api";

const EditLeadForm = ({ lead, onLeadUpdated, onCancel }) => {
    const [formData, setFormData] = useState({
        name: lead.name || "",
        email: lead.email || "",
        phone: lead.phone || "",
        company: lead.company || "",
        status: lead.status || "NEW"
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError("");

        try {
            await api.put(`/leads/${lead._id}`, {
                name: formData.name.trim(),
                email: formData.email.trim(),
                phone: formData.phone.trim(),
                company: formData.company.trim(),
                status: formData.status
            });

            await onLeadUpdated();

        } catch (err) {
            console.error("Error updating lead:", err);

            setError(
                err.response?.data?.message ||
                "Unable to update lead. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="add-lead-card edit-lead-card">

            <div className="add-lead-heading">
                <div>
                    <h2>Edit Lead</h2>
                    <p>Update the lead information below.</p>
                </div>

                <button
                    type="button"
                    className="cancel-icon-button"
                    onClick={onCancel}
                    disabled={loading}
                >
                    ✕
                </button>
            </div>

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit}>

                <div className="lead-form-grid">

                    <div className="form-group">
                        <label>Full Name</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Email Address</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Phone Number</label>
                        <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Company</label>
                        <input
                            type="text"
                            name="company"
                            value={formData.company}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Lead Status</label>

                        <select
                            name="status"
                            value={formData.status}
                            onChange={handleChange}
                        >
                            <option value="NEW">New</option>
                            <option value="CONTACTED">Contacted</option>
                            <option value="CONVERTED">Converted</option>
                            <option value="LOST">Lost</option>
                        </select>
                    </div>

                </div>

                <div className="lead-form-actions">

                    <button
                        type="button"
                        className="cancel-button"
                        onClick={onCancel}
                        disabled={loading}
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        className="submit-lead-button"
                        disabled={loading}
                    >
                        {loading ? "Updating..." : "Save Changes"}
                    </button>

                </div>

            </form>
        </div>
    );
};

export default EditLeadForm;