import React from 'react';
import { Outlet } from 'react-router-dom';

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-bg-primary flex flex-col justify-center items-center p-4 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent rounded-full opacity-20 blur-[100px] -z-10" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple rounded-full opacity-20 blur-[100px] -z-10" />

      <div className="w-full max-w-md bg-bg-card border border-border rounded-xl shadow-2xl backdrop-blur-glass p-8 relative z-10">
        <Outlet />
      </div>
    </div>
  );
}
