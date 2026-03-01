'use client';

import React from "react";
import { useAuthStore } from "@/store/auth";
import { useRouter } from "next/navigation";

export const Navigation: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <nav className="bg-blue-600 text-white p-4 shadow-lg">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className="text-2xl font-bold">DE Platform</div>
        <div className="flex items-center gap-6">
          <div className="text-sm">
            Welcome, <span className="font-semibold">{user.name}</span>
          </div>
          <div className="text-xs bg-blue-700 px-3 py-1 rounded">
            {user.role.toUpperCase()}
          </div>
          {user.role === "user" && (
            <button
              onClick={() => router.push("/dashboard")}
              className="px-4 py-2 bg-blue-700 rounded hover:bg-blue-800"
            >
              Dashboard
            </button>
          )}
          {user.role === "admin" && (
            <button
              onClick={() => router.push("/admin/dashboard")}
              className="px-4 py-2 bg-blue-700 rounded hover:bg-blue-800"
            >
              Admin Panel
            </button>
          )}
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600 rounded hover:bg-red-700"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};
