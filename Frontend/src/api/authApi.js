import api from "./axios";
import { store } from "../store";
import {
  setUser,
  clearUser,
  setLoading,
  setError,
  clearError,
} from "../store/authSlice";
import { toast } from "react-hot-toast";
export const registerAPI = (data) => api.post("/users/register", data);
export const loginAPI = (credentials) => api.post("/users/login", credentials);
export const logoutAPI = () => api.get("/users/logout");
export const getProfileAPI = () => api.get("/users/profile");
export const updateProfileAPI = (data) =>
  api.put("/users/profile/update", data);
export const changePasswordAPI = (data) => api.patch("/users/password", data);
export const loginUser = async (credentials) => {
  store.dispatch(setLoading(true));
  store.dispatch(clearError());
  try {
    const res = await loginAPI(credentials);
    store.dispatch(setUser(res.data.data || res.data.user));
    toast.success("Welcome back!");
    return res.data;
  } catch (err) {
    const msg = err.response?.data?.message || "Invalid email or password.";
    store.dispatch(setError(msg));
    toast.error(msg);
    throw err;
  }
};

export const registerUser = async (data) => {
  store.dispatch(setLoading(true));
  store.dispatch(clearError());
  try {
    const res = await registerAPI(data);
    store.dispatch(setUser(res.data.data || res.data.user));
    toast.success("Account created successfully!");
    return res.data;
  } catch (err) {
    const msg = err.response?.data?.message || "Could not create account.";
    store.dispatch(setError(msg));
    toast.error(msg);
    throw err;
  }
};

export const logoutUser = async () => {
  store.dispatch(setLoading(true));
  try {
    await logoutAPI();
    store.dispatch(clearUser());
    toast.success("Logged out");
  } catch (err) {
    store.dispatch(setError("Logout failed"));
    toast.error("Logout failed");
  }
};

export const fetchUserSession = async () => {
  store.dispatch(setLoading(true));
  try {
    const res = await getProfileAPI();
    store.dispatch(setUser(res.data.data || res.data.user));
  } catch (err) {
    store.dispatch(clearUser());
  }
};
