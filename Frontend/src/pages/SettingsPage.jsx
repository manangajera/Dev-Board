import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Settings, User, PaintBucket, Shield, Save, Check } from "lucide-react";
import { updateProfileAPI, changePasswordAPI } from "../api/authApi";
import { setUser } from "../store/authSlice";
import { toast } from "react-hot-toast";
import { cn } from "../utils/cn";

const THEME_COLORS = [
  { name: "Indigo", value: "#6366f1" },
  { name: "Purple", value: "#8b5cf6" },
  { name: "Rose", value: "#e11d48" },
  { name: "Emerald", value: "#10b981" },
  { name: "Cyan", value: "#06b6d4" },
];

export default function SettingsPage() {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const [activeTab, setActiveTab] = useState("profile");
  const [isSaving, setIsSaving] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [passwords, setPasswords] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setIsSaving(true);
    try {
      const res = await updateProfileAPI({ name });
      dispatch(setUser(res.data.user || res.data.data));
      toast.success("Profile updated successfully");
    } catch (err) {
      toast.error("Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      return toast.error("New passwords do not match");
    }
    if (passwords.newPassword.length < 6) {
      return toast.error("Password must be at least 6 characters");
    }

    setIsSaving(true);
    try {
      await changePasswordAPI({
        oldPassword: passwords.oldPassword,
        newPassword: passwords.newPassword,
      });
      toast.success("Password changed safely");
      setPasswords({ oldPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to change password");
    } finally {
      setIsSaving(false);
    }
  };

  const handleApplyColor = (colorHex) => {
    document.documentElement.style.setProperty("--color-accent", colorHex);
    localStorage.setItem("accent-color", colorHex);
    toast.success("Theme color applied!");
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-text-primary flex items-center gap-3">
          <Settings className="text-accent" />
          Settings
        </h1>
        <p className="text-text-secondary mt-1">
          Manage your account preferences and application settings.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-1 flex flex-col gap-1">
          <button
            onClick={() => setActiveTab("profile")}
            className={cn(
              "w-full text-left px-4 py-2.5 font-medium rounded-lg transition-colors flex items-center gap-3",
              activeTab === "profile"
                ? "bg-accent/10 border-l-2 border-accent text-accent"
                : "hover:bg-bg-card border-l-2 border-transparent text-text-secondary hover:text-text-primary",
            )}
          >
            <User size={18} /> Profile
          </button>
          <button
            onClick={() => setActiveTab("appearance")}
            className={cn(
              "w-full text-left px-4 py-2.5 font-medium rounded-lg transition-colors flex items-center gap-3",
              activeTab === "appearance"
                ? "bg-accent/10 border-l-2 border-accent text-accent"
                : "hover:bg-bg-card border-l-2 border-transparent text-text-secondary hover:text-text-primary",
            )}
          >
            <PaintBucket size={18} /> Appearance
          </button>
          <button
            onClick={() => setActiveTab("security")}
            className={cn(
              "w-full text-left px-4 py-2.5 font-medium rounded-lg transition-colors flex items-center gap-3",
              activeTab === "security"
                ? "bg-accent/10 border-l-2 border-accent text-accent"
                : "hover:bg-bg-card border-l-2 border-transparent text-text-secondary hover:text-text-primary",
            )}
          >
            <Shield size={18} /> Security
          </button>
        </div>
        <div className="md:col-span-3 bg-bg-card border border-border rounded-xl p-6 md:p-8 space-y-6">
          {activeTab === "profile" && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center gap-4 pb-6 border-b border-border">
                <div className="w-20 h-20 rounded-full bg-accent flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-accent/20">
                  {user?.name?.charAt(0).toUpperCase() || "U"}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-text-primary">
                    {user?.name || "Developer"}
                  </h2>
                  <p className="text-text-secondary">{user?.email}</p>
                </div>
              </div>

              <form className="space-y-4" onSubmit={handleUpdateProfile}>
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full xl:w-2/3 px-3 py-2 bg-bg-primary border border-border rounded-md text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={user?.email || ""}
                    readOnly
                    className="w-full xl:w-2/3 px-3 py-2 bg-bg-primary/50 border border-border rounded-md text-text-muted cursor-not-allowed"
                  />
                  <p className="text-xs text-text-muted mt-1">
                    Email cannot be changed directly.
                  </p>
                </div>

                <div className="pt-4 flex justify-end xl:w-2/3">
                  <button
                    type="submit"
                    disabled={isSaving || name === user?.name}
                    className="flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent-light text-white rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                  >
                    <Save size={16} /> Save Changes
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === "appearance" && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="text-xl font-bold text-text-primary pb-4 border-b border-border">
                Appearance Settings
              </h2>

              <div>
                <label className="block text-text-primary font-medium mb-3">
                  Accent Color
                </label>
                <div className="flex gap-4">
                  {THEME_COLORS.map((color) => (
                    <button
                      key={color.name}
                      onClick={() => handleApplyColor(color.value)}
                      className="group relative w-12 h-12 rounded-full border-2 border-transparent focus:outline-none hover:scale-110 transition-transform"
                      style={{ backgroundColor: color.value }}
                      title={color.name}
                    >
                      <span className="sr-only">{color.name}</span>
                    </button>
                  ))}
                </div>
                <p className="text-sm text-text-secondary mt-3">
                  Select a primary accent color for the platform.
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-border">
                <label className="block text-text-primary font-medium mb-3">
                  Theme Mode
                </label>
                <div className="flex gap-4">
                  <button className="flex-1 flex flex-col items-center justify-center gap-2 p-6 rounded-xl border border-accent bg-accent/10 transition-colors">
                    <div className="w-8 h-8 rounded-full bg-bg-primary border border-border shadow-inner" />
                    <span className="font-bold text-text-primary">
                      Dark Mode (Default)
                    </span>
                  </button>
                  <button
                    disabled
                    className="flex-1 flex flex-col items-center justify-center gap-2 p-6 rounded-xl border border-border bg-bg-primary/50 opacity-50 cursor-not-allowed transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-white border border-gray-200 shadow" />
                    <span className="font-bold text-text-primary">
                      Light Mode
                    </span>
                    <span className="text-xs text-text-muted">
                      (Currently in Development)
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="text-xl font-bold text-text-primary pb-4 border-b border-border">
                Security & Password
              </h2>

              <form className="space-y-4" onSubmit={handleChangePassword}>
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1">
                    Current Password
                  </label>
                  <input
                    type="password"
                    value={passwords.oldPassword}
                    onChange={(e) =>
                      setPasswords({
                        ...passwords,
                        oldPassword: e.target.value,
                      })
                    }
                    className="w-full xl:w-2/3 px-3 py-2 bg-bg-primary border border-border rounded-md text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                    required
                  />
                </div>

                <div className="pt-2">
                  <label className="block text-sm font-medium text-text-secondary mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={passwords.newPassword}
                    onChange={(e) =>
                      setPasswords({
                        ...passwords,
                        newPassword: e.target.value,
                      })
                    }
                    className="w-full xl:w-2/3 px-3 py-2 bg-bg-primary border border-border rounded-md text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                    required
                    minLength={6}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={passwords.confirmPassword}
                    onChange={(e) =>
                      setPasswords({
                        ...passwords,
                        confirmPassword: e.target.value,
                      })
                    }
                    className="w-full xl:w-2/3 px-3 py-2 bg-bg-primary border border-border rounded-md text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                    required
                    minLength={6}
                  />
                </div>

                <div className="pt-4 flex justify-end xl:w-2/3">
                  <button
                    type="submit"
                    disabled={
                      isSaving ||
                      !passwords.oldPassword ||
                      !passwords.newPassword
                    }
                    className="flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent-light text-white rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                  >
                    <Save size={16} /> Update Password
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
