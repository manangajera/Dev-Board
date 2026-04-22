import React, { useState, useEffect, useRef } from "react";
import { Search, Bell, PanelLeft } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import { toggleSidebar } from "../store/uiSlice";
import { searchSessionsAPI } from "../api/sessionsApi";
import { Link, useNavigate } from "react-router-dom";
import { cn } from "../utils/cn";

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { sidebarOpen } = useSelector((state) => state.ui);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const searchRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const handler = setTimeout(async () => {
      if (query.trim().length >= 2) {
        setIsSearching(true);
        try {
          const res = await searchSessionsAPI(query);
          setResults(res.data.data || []);
          setShowDropdown(true);
        } catch (err) {
          console.error("Search failed", err);
        } finally {
          setIsSearching(false);
        }
      } else {
        setResults([]);
        setShowDropdown(false);
      }
    }, 400);

    return () => clearTimeout(handler);
  }, [query]);

  const handleResultClick = (sessionId) => {
    setShowDropdown(false);
    setQuery("");
    navigate(`/sessions/${sessionId}`);
  };

  const highlightMatch = (text, term) => {
    if (!term) return text;
    const parts = text.split(new RegExp(`(${term})`, "gi"));
    return parts.map((part, i) =>
      part.toLowerCase() === term.toLowerCase() ? (
        <span
          key={i}
          className="bg-accent/30 text-white font-medium rounded-sm px-0.5"
        >
          {part}
        </span>
      ) : (
        part
      ),
    );
  };

  return (
    <nav className="h-16 border-b border-border bg-bg-secondary/80 backdrop-blur-md sticky top-0 flex items-center justify-between px-4 lg:px-8 shrink-0 z-20">
      <div className="flex items-center flex-1">
        <button
          onClick={() => dispatch(toggleSidebar())}
          aria-label="Open Sidebar"
          className={cn(
            "p-2.5 text-text-secondary hover:text-accent hover:bg-accent/10 active:scale-95 rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-accent/20 animate-in fade-in zoom-in duration-200",
            sidebarOpen ? "hidden" : "flex", // Hide if open
            "lg:flex", // On large screens, visibility depends on sidebarOpen (handled by above)
            sidebarOpen && "lg:hidden",
          )}
        >
          <PanelLeft size={22} />
        </button>
      </div>
      <div
        className="flex-[2] hidden md:flex justify-center max-w-2xl mx-auto"
        ref={searchRef}
      >
        <div className="relative w-full max-w-xl group">
          <Search
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-accent transition-colors"
            size={18}
          />
          <input
            type="text"
            placeholder="Search your session notes..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => query.length >= 2 && setShowDropdown(true)}
            className="w-full bg-bg-primary/50 border border-border rounded-xl pl-11 pr-4 py-2.5 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent/50 focus:bg-bg-primary transition-all placeholder:text-text-muted/60 shadow-inner"
          />
          {isSearching && (
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-border border-t-accent rounded-full animate-spin" />
          )}
          {showDropdown && (
            <div className="absolute top-[calc(100%+8px)] left-0 right-0 max-h-[70vh] overflow-y-auto bg-bg-secondary border border-border rounded-2xl shadow-2xl py-3 animate-in fade-in slide-in-from-top-2 duration-200 custom-scrollbar z-50">
              {results.length === 0 ? (
                <div className="px-5 py-8 text-center">
                  <Search
                    size={32}
                    className="mx-auto text-text-muted mb-3 opacity-20"
                  />
                  <p className="text-text-muted text-sm">
                    No results found for "{query}"
                  </p>
                </div>
              ) : (
                <div className="px-2 space-y-1">
                  {results.map((session) => (
                    <button
                      key={session._id}
                      onClick={() => handleResultClick(session._id)}
                      className="w-full text-left px-4 py-3 hover:bg-bg-primary rounded-xl transition-all border-b border-border/50 last:border-0 group flex flex-col gap-1"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-text-primary group-hover:text-accent transition-colors">
                          {session.project_id?.name || "Untitled Project"}
                        </span>
                        <span className="text-[10px] uppercase tracking-wider text-text-muted font-bold bg-bg-tertiary px-2 py-0.5 rounded-md">
                          {new Date(session.date).toLocaleDateString(
                            undefined,
                            { month: "short", day: "numeric" },
                          )}
                        </span>
                      </div>
                      {session.notes && (
                        <p className="text-sm text-text-secondary line-clamp-1 italic">
                          {highlightMatch(session.notes, query)}
                        </p>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center justify-end gap-3 flex-1">
        <button
          onClick={() => {
            alert("Notification system coming soon.");
          }}
          className="relative p-2.5 text-text-secondary hover:text-text-primary hover:bg-bg-primary rounded-xl transition-all active:scale-95"
        >
          <Bell size={20} />
          <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-accent rounded-full border-2 border-bg-secondary"></span>
        </button>

        <div className="h-8 w-px bg-border mx-1 hidden sm:block"></div>

        <Link
          to="/settings"
          className="flex items-center gap-2.5 p-1 pr-3 hover:bg-bg-primary rounded-full transition-all border border-transparent hover:border-border"
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-accent to-accent-light flex items-center justify-center text-white font-bold text-sm shadow-sm">
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>
          <div className="flex flex-col hidden lg:flex">
            <span className="text-xs font-bold text-text-primary leading-tight">
              {user?.name?.split(" ")[0] || "User"}
            </span>
            <span className="text-[10px] text-text-muted font-medium">
              Free Plan
            </span>
          </div>
        </Link>
      </div>
    </nav>
  );
}
