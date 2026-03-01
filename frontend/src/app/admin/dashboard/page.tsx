'use client';

import React, { useState, useEffect } from "react";
import { adminAPI } from "@/api";
import { useAuthStore } from "@/store/auth";
import { Navigation } from "@/components/Navigation";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { User, Request as RequestType } from "@/types";

function AdminDashboardContent() {
  const [users, setUsers] = useState<User[]>([]);
  const [requests, setRequests] = useState<RequestType[]>([]);
  const [activeTab, setActiveTab] = useState<"users" | "requests">("requests");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  useEffect(() => {
    fetchData();
  }, [statusFilter]);

  const fetchData = async () => {
    setLoading(true);
    setError("");

    try {
      if (activeTab === "users") {
        const response = await adminAPI.getAllUsers();
        setUsers(response.data);
      } else {
        const response = await adminAPI.getAllRequests(
          statusFilter || undefined
        );
        setRequests(response.data);
      }
    } catch (err: any) {
      setError("Failed to fetch data");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveRequest = async (requestId: number) => {
    setUpdatingId(requestId);
    setError("");

    try {
      await adminAPI.updateRequestStatus(requestId, {
        status: "approved",
      });
      await fetchData();
    } catch (err: any) {
      setError("Failed to approve request");
      console.error(err);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRejectRequest = async (requestId: number) => {
    setUpdatingId(requestId);
    setError("");

    try {
      await adminAPI.updateRequestStatus(requestId, {
        status: "rejected",
      });
      await fetchData();
    } catch (err: any) {
      setError("Failed to reject request");
      console.error(err);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <div className="max-w-7xl mx-auto p-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">
          Admin Dashboard
        </h1>

        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => {
              setActiveTab("requests");
              fetchData();
            }}
            className={`px-6 py-2 rounded-lg font-semibold transition ${
              activeTab === "requests"
                ? "bg-blue-600 text-white"
                : "bg-gray-200 text-gray-800 hover:bg-gray-300"
            }`}
          >
            Requests
          </button>
          <button
            onClick={() => {
              setActiveTab("users");
              fetchData();
            }}
            className={`px-6 py-2 rounded-lg font-semibold transition ${
              activeTab === "users"
                ? "bg-blue-600 text-white"
                : "bg-gray-200 text-gray-800 hover:bg-gray-300"
            }`}
          >
            Users
          </button>
        </div>

        {/* Requests Tab */}
        {activeTab === "requests" && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                All Requests ({requests.length})
              </h2>

              <div className="flex gap-2">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-8">Loading requests...</div>
            ) : requests.length === 0 ? (
              <div className="text-center py-8 text-gray-600">
                No requests found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-2 text-left text-gray-700 font-semibold">
                        ID
                      </th>
                      <th className="px-4 py-2 text-left text-gray-700 font-semibold">
                        User ID
                      </th>
                      <th className="px-4 py-2 text-left text-gray-700 font-semibold">
                        Type
                      </th>
                      <th className="px-4 py-2 text-left text-gray-700 font-semibold">
                        Status
                      </th>
                      <th className="px-4 py-2 text-left text-gray-700 font-semibold">
                        Created
                      </th>
                      <th className="px-4 py-2 text-left text-gray-700 font-semibold">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map((req) => (
                      <tr
                        key={req.id}
                        className="border-t border-gray-200 hover:bg-gray-50"
                      >
                        <td className="px-4 py-3 text-gray-800">{req.id}</td>
                        <td className="px-4 py-3 text-gray-600">
                          {req.user_id}
                        </td>
                        <td className="px-4 py-3 text-gray-800">
                          {req.type === "training" ? "Training" : "Job Assistance"}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-semibold ${
                              req.status === "approved"
                                ? "bg-green-100 text-green-800"
                                : req.status === "rejected"
                                ? "bg-red-100 text-red-800"
                                : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {req.status.charAt(0).toUpperCase() +
                              req.status.slice(1)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-600">
                          {new Date(req.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3">
                          {req.status === "pending" ? (
                            <div className="flex gap-2">
                              <button
                                onClick={() =>
                                  handleApproveRequest(req.id)
                                }
                                disabled={updatingId === req.id}
                                className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 disabled:bg-gray-400 text-sm"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() =>
                                  handleRejectRequest(req.id)
                                }
                                disabled={updatingId === req.id}
                                className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 disabled:bg-gray-400 text-sm"
                              >
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="text-gray-400 text-sm">-</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Users Tab */}
        {activeTab === "users" && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              All Users ({users.length})
            </h2>

            {loading ? (
              <div className="text-center py-8">Loading users...</div>
            ) : users.length === 0 ? (
              <div className="text-center py-8 text-gray-600">
                No users found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-2 text-left text-gray-700 font-semibold">
                        ID
                      </th>
                      <th className="px-4 py-2 text-left text-gray-700 font-semibold">
                        Name
                      </th>
                      <th className="px-4 py-2 text-left text-gray-700 font-semibold">
                        Email
                      </th>
                      <th className="px-4 py-2 text-left text-gray-700 font-semibold">
                        Joined
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr
                        key={user.id}
                        className="border-t border-gray-200 hover:bg-gray-50"
                      >
                        <td className="px-4 py-3 text-gray-800">{user.id}</td>
                        <td className="px-4 py-3 text-gray-800">
                          {user.name}
                        </td>
                        <td className="px-4 py-3 text-gray-600">
                          {user.email}
                        </td>
                        <td className="px-4 py-3 text-gray-600">
                          {new Date(user.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute requiredRole="admin">
      <AdminDashboardContent />
    </ProtectedRoute>
  );
}
