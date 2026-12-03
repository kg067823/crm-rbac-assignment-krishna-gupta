import { NavLink } from "react-router-dom";
import { useAuth } from "../context/useAuth";

const Sidebar = () => {
    const { user } = useAuth();

    const isOwner = user?.role === "OWNER";

    const navItems = [
        {
            name: "Dashboard",
            path: "/dashboard",
            icon: "📊",
            show: true
        },
        {
            name: "Leads",
            path: "/leads",
            icon: "👥",
            show: true
        },
        {
            name: "Team",
            path: "/team",
            icon: "👨‍💻",
            show: isOwner
        },
        {
            name: "Permission Templates",
            path: "/permission-templates",
            icon: "🔐",
            show: isOwner
        }
    ];

    return (
        <aside className="sidebar">

            <div className="sidebar-logo">
                <h2>LeadZam</h2>
                <span>CRM Platform</span>
            </div>

            <nav className="sidebar-nav">

                <p className="sidebar-heading">MENU</p>

                {navItems
                    .filter((item) => item.show)
                    .map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                isActive ? "nav-item active" : "nav-item"
                            }
                        >
                            <span>{item.icon}</span>
                            <span>{item.name}</span>
                        </NavLink>
                    ))}

            </nav>

            <div className="sidebar-footer">
                <p>LeadZam CRM</p>
                <span>Version 1.0</span>
            </div>

        </aside>
    );
};

export default Sidebar;