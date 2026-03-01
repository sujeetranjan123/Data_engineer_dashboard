'use client';

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { userAPI } from "@/api";
import { useAuthStore } from "@/store/auth";
import { Navigation } from "@/components/Navigation";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Request as RequestType } from "@/types";

function DashboardContent() {
  const [requests, setRequests] = useState<RequestType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedType, setSelectedType] = useState<"training" | "job_assistance">(
    "training"
  );
  const [submitting, setSubmitting] = useState(false);
  const { user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const response = await userAPI.getUserRequests();
      setRequests(response.data);
    } catch (err: any) {
      setError("Failed to fetch requests");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRequest = async () => {
    setSubmitting(true);
    setError("");

    try {
      await userAPI.createRequest({ type: selectedType });
      await fetchRequests();
      setSelectedType("training");
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
          "Failed to create request"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <div className="max-w-7xl mx-auto p-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">
          Welcome, {user?.name}!
        </h1>

        {/* Create Request Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Submit New Request
          </h2>

          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Interest
              </label>
              <div className="flex gap-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="type"
                    value="training"
                    checked={selectedType === "training"}
                    onChange={(e) =>
                      setSelectedType(e.target.value as "training" | "job_assistance")
                    }
                    className="mr-2"
                  />
                  <span className="text-gray-700">Training</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="type"
                    value="job_assistance"
                    checked={selectedType === "job_assistance"}
                    onChange={(e) =>
                      setSelectedType(e.target.value as "training" | "job_assistance")
                    }
                    className="mr-2"
                  />
                  <span className="text-gray-700">Job Assistance</span>
                </label>
              </div>
            </div>

            <button
              onClick={handleCreateRequest}
              disabled={submitting}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400"
            >
              {submitting ? "Submitting..." : "Submit Request"}
            </button>
          </div>
        </div>

        {/* Requests List Section */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Your Requests
          </h2>

          {loading ? (
            <div className="text-center py-8">Loading requests...</div>
          ) : requests.length === 0 ? (
            <div className="text-center py-8 text-gray-600">
              No requests yet. Create one above!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-100">
                  <tr>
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
                      Meeting Link
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((req) => (
                    <tr
                      key={req.id}
                      className="border-t border-gray-200 hover:bg-gray-50"
                    >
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
                        {req.meeting ? (
                          <a
                            href={req.meeting.meeting_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline"
                          >
                            Join Meeting
                          </a>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute requiredRole="user">
      <DashboardContent />
    </ProtectedRoute>
  );
}
