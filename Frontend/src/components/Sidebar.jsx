import React, { useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { 
  FolderKanban, 
  Clock, 
  Target, 
  Settings, 
  LogOut, 
  TerminalSquare,
  PanelLeftClose 
} from 'lucide-react';
import { toggleSidebar, setSidebarOpen } from '../store/uiSlice';
import { logoutUser } from '../api/authApi';
import { cn } from '../utils/cn';

export default function Sidebar() {
  const dispatch = useDispatch();
  const location = useLocation();
  const { sidebarOpen } = useSelector((state) => state.ui);
  useEffect(() => {
    if (window.innerWidth < 1024 && sidebarOpen) {
      dispatch(setSidebarOpen(false));
    }
  }, [location.pathname]);
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
      } else if (sidebarOpen) {
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [sidebarOpen, dispatch]);

  const links = [
    { to: '/', icon: Target, label: 'Dashboard' },
    { to: '/projects', icon: FolderKanban, label: 'Projects' },
    { to: '/sessions', icon: Clock, label: 'Sessions' },
    { to: '/analytics', icon: TerminalSquare, label: 'Analytics' },
    { to: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <>
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => dispatch(toggleSidebar())}
        />
      )}

      <aside className={cn(
        "fixed inset-y-0 left-0 z-40 bg-bg-secondary border-r border-border transition-all duration-300 flex flex-col shadow-2xl lg:shadow-none",
        sidebarOpen ? "w-[260px] translate-x-0" : "-translate-x-full lg:w-0 lg:overflow-hidden"
      )}>
        <div className="h-16 flex items-center justify-between px-4 shrink-0 border-b border-border bg-bg-secondary/50">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-accent-dark flex items-center justify-center text-white font-bold shrink-0 shadow-lg shadow-accent/20">
              D
            </div>
            <span className="font-bold text-lg tracking-tight text-text-primary whitespace-nowrap">
              Dev<span className="text-accent">Board</span>
            </span>
          </div>

          <button 
            onClick={() => dispatch(setSidebarOpen(false))}
            className="p-2 text-text-secondary hover:text-accent hover:bg-accent/10 rounded-xl transition-all active:scale-95"
            title="Close Sidebar"
          >
            <PanelLeftClose size={20} />
          </button>
        </div>
        <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto custom-scrollbar">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => cn(
                "group relative flex items-center px-3 py-2.5 rounded-lg transition-all duration-200 text-sm font-medium",
                isActive 
                  ? "bg-accent/10 text-accent" 
                  : "text-text-secondary hover:bg-bg-primary hover:text-text-primary"
              )}
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-accent rounded-r-md" />
                  )}
                  
                  <div className={cn(
                    "flex items-center justify-center",
                    !sidebarOpen && "lg:w-full"
                  )}>
                    <link.icon size={20} className={cn(
                      "shrink-0 transition-transform duration-200",
                      isActive ? "text-accent" : "group-hover:scale-110 group-hover:text-amber-500" // Subtle hover color pop
                    )} />
                  </div>
                  
                  <span className={cn(
                    "ml-3 whitespace-nowrap transition-all duration-300",
                    !sidebarOpen && "lg:hidden"
                  )}>
                    {link.label}
                  </span>
                  {!sidebarOpen && (
                    <div className="fixed left-20 bg-bg-tertiary text-text-primary text-xs px-2.5 py-1.5 rounded-md border border-border shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap lg:block hidden z-50">
                      {link.label}
                    </div>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-border shrink-0">
          <button 
            onClick={logoutUser}
            className={cn(
              "group relative w-full flex items-center px-3 py-2.5 rounded-lg text-text-muted hover:text-danger hover:bg-danger/10 transition-colors text-sm font-medium",
              !sidebarOpen && "lg:justify-center"
            )}
          >
            <div className={cn(
              "flex items-center justify-center",
              !sidebarOpen && "lg:w-full"
            )}>
              <LogOut size={20} className="shrink-0 group-hover:scale-110 transition-transform" />
            </div>
            
            <span className={cn(
              "ml-3 whitespace-nowrap transition-all duration-300",
              !sidebarOpen && "lg:hidden"
            )}>
              Logout
            </span>
            {!sidebarOpen && (
              <div className="fixed left-20 bg-bg-tertiary text-danger text-xs px-2.5 py-1.5 rounded-md border border-danger/20 shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap lg:block hidden z-50">
                Logout
              </div>
            )}
          </button>
        </div>

      </aside>
      <div className={cn(
        "hidden lg:block shrink-0 transition-all duration-300 ease-in-out",
        sidebarOpen ? "w-[260px]" : "w-0"
      )} />
    </>
  );
}
