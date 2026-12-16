
import { createContext, useContext, useState } from "react";
import API from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(
        localStorage.getItem("token")
    );

    // Login function
    const login = async (email, password) => {
        const response = await API.post("/auth/login", {
            email,
            password,
        });

        const receivedToken = response.data.token;

        localStorage.setItem("token", receivedToken);
        setToken(receivedToken);

        const userResponse = await API.get("/auth/me", {
            headers: {
                Authorization: `Bearer ${receivedToken}`,
            },
        });

        setUser(userResponse.data.user);

        return userResponse.data;
    };

    // Register function
    const register = async (name, email, password) => {
        const response = await API.post("/auth/register", {
            name,
            email,
            password,
        });

        return response.data;
    };

    // Logout function
    const logout = () => {
        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                login,
                register,
                logout,
                isAuthenticated: !!token,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

// Custom hook
export const useAuth = () => {
    return useContext(AuthContext);
};
