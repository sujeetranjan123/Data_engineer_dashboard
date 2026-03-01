'use client';

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth";
import Link from "next/link";

export default function HomePage() {
  const { isAuthenticated, user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    useAuthStore.getState().loadFromStorage();
  }, []);

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === "admin") {
        router.push("/admin/dashboard");
      } else {
        router.push("/dashboard");
      }
    }
  }, [isAuthenticated, user, router]);

  if (isAuthenticated && user) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <p className="text-gray-600">Redirecting...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center p-4">
      <div className="max-w-2xl mx-auto text-white text-center">
        <h1 className="text-5xl font-bold mb-6">
          Data Engineering Platform
        </h1>
        <p className="text-xl mb-4">
          Training and Job Assistance for Data Engineers
        </p>
        <p className="text-lg mb-8 opacity-90">
          Connect with experts, learn new skills, and advance your career in
          data engineering.
        </p>

        <div className="flex gap-4 justify-center">
          <Link
            href="/login"
            className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition"
          >
            Login
          </Link>
          <Link
            href="/register"
            className="bg-transparent border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition"
          >
            Register
          </Link>
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white bg-opacity-10 backdrop-blur-md p-6 rounded-lg">
            <h3 className="text-2xl font-bold mb-3">For Learners</h3>
            <p>
              Request training sessions with industry experts and accelerate
              your learning journey.
            </p>
          </div>
          <div className="bg-white bg-opacity-10 backdrop-blur-md p-6 rounded-lg">
            <h3 className="text-2xl font-bold mb-3">Job Assistance</h3>
            <p>
              Get guidance and support in landing your dream data engineering
              job.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
