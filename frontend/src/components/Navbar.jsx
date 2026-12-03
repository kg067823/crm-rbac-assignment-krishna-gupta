import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    return (
        <header className="navbar">

            <div className="navbar-title">
                <h3>CRM Dashboard</h3>
                <p>Manage your business efficiently</p>
            </div>

            <div className="navbar-user">

                <div className="user-info">
                    <strong>{user?.name || "User"}</strong>
                    <span>{user?.role || "MEMBER"}</span>
                </div>

                <div className="user-avatar">
                    {(user?.name || "U").charAt(0).toUpperCase()}
                </div>

                <button
                    className="navbar-logout"
                    onClick={handleLogout}
                >
                    Logout
                </button>

            </div>

        </header>
    );
};

export default Navbar;