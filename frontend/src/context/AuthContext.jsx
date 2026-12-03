
import { useEffect, useState } from "react";
import api from "../services/api";
import { AuthContext } from "./authContext";

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        try {
            const savedUser = localStorage.getItem("user");
            return savedUser ? JSON.parse(savedUser) : null;
        } catch {
            localStorage.removeItem("user");
            return null;
        }
    });

    const [token, setToken] = useState(
        () => localStorage.getItem("token") || null
    );

    const [isLoading, setIsLoading] = useState(
        () => Boolean(localStorage.getItem("token"))
    );

    // Fetch the latest user information when the app starts
    useEffect(() => {
        const savedToken = localStorage.getItem("token");

        if (!savedToken) {
            return;
        }

        let ignore = false;

        const fetchCurrentUser = async () => {
            try {
                const response = await api.get("/auth/me");

                if (!response.data.success || !response.data.user) {
                    throw new Error("Invalid user response");
                }

                if (!ignore) {
                    const currentUser = response.data.user;

                    localStorage.setItem(
                        "user",
                        JSON.stringify(currentUser)
                    );

                    setUser(currentUser);
                }
            } catch (error) {
                console.error("Session validation failed:", error);

                if (!ignore) {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");

                    setToken(null);
                    setUser(null);
                }
            } finally {
                if (!ignore) {
                    setIsLoading(false);
                }
            }
        };

        fetchCurrentUser();

        return () => {
            ignore = true;
        };
    }, []);

    // Login user and fetch latest permissions
    const login = async (email, password, organisationId) => {
        const response = await api.post("/auth/login", {
            email,
            password,
            organisationId
        });

        const receivedToken = response.data.token;

        if (!receivedToken) {
            throw new Error("Invalid login response from server");
        }

        localStorage.setItem("token", receivedToken);
        setToken(receivedToken);

        try {
            const userResponse = await api.get("/auth/me");

            if (!userResponse.data.success || !userResponse.data.user) {
                throw new Error("Unable to fetch user information");
            }

            const receivedUser = userResponse.data.user;

            localStorage.setItem(
                "user",
                JSON.stringify(receivedUser)
            );

            setUser(receivedUser);
            return receivedUser;
        } catch (error) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");

            setToken(null);
            setUser(null);

            throw error;
        }
    };

    // Logout user
    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setToken(null);
        setUser(null);
        setIsLoading(false);
    };

    const isAuthenticated = Boolean(token && user);

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                isAuthenticated,
                isLoading,
                login,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};
