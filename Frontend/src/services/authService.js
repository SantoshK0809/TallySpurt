import api from "../lib/api";

const extractUser = (response) => response?.data?.data?.user ?? null;

const login = async (credentials) => {
    const response = await api.post("/auth/login", credentials);
    return extractUser(response);
};

const adminLogin = async (credentials) => {
    const response = await api.post("/auth/admin/login", credentials);
    return extractUser(response);
};

const getCurrentUser = async () => {
    try {
        const response = await api.get("/auth/me");
        return extractUser(response);
    } catch (error) {
        // 401 simply means there is no active valid session.
        if (error?.status === 401) {
            return null;
        }

        // Propagate 403 (suspended shop / expired demo / inactive user) and network/5xx errors
        throw error;
    }
};

const logout = async () => {
    const response = await api.post("/auth/logout");
    return response.data;
};

const adminLogout = async () => {
    const response = await api.post("/auth/admin/logout");
    return response.data;
};

const authService = {
    login,
    adminLogin,
    getCurrentUser,
    logout,
    adminLogout,
};

export default authService;
