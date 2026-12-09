"use client";

import React, { useState, useEffect } from 'react'
import { useDispatch, useSelector } from "react-redux";
import { setUserData } from "@/redux/features/userSlice";
import Link from 'next/link';
import { userlogout } from "@/api/apiCall";
import { useRouter } from 'next/navigation';
import { axiosClient } from '@/utils/helper';

export default function HomePage() {

  const dispatch = useDispatch();
  const router = useRouter();
  const { userItem } = useSelector((store) => store.user);

  const handleLogout = async () => {
    const response = await userlogout();
    if (response.success) {
      dispatch(setUserData(null));
      router.push("/");
    }
  }

   

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-600 to-indigo-700 flex flex-col">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 py-4 text-white">
        <h1 className="text-2xl font-bold">💬 ChatApp</h1>
        <div className="flex gap-3">
          <div href="/login" className="px-4 py-2 rounded-lg border hover:bg-white/10">
            {
              userItem ? (
                <span>Hello 👋{userItem?.name}</span>
              ) : (
                <Link href="/login">Login</Link>
              )
            }
          </div>
          <div
            className="px-4 cursor-pointer py-2 rounded-lg bg-white text-blue-700 font-semibold hover:bg-blue-50"
          >  {
              userItem ? (
                <span onClick={handleLogout}>Logout</span>
              ) : (
                <Link href="/register">Register</Link>
              )
            }
          </div>
        </div>
      </nav>

      {/* Hero section */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-6 text-white">
        <h2 className="text-4xl md:text-5xl font-extrabold mb-4">
          Chat with your friends instantly
        </h2>
        <p className="text-lg text-blue-100 max-w-xl mb-8">
          Real-time 1-to-1 and group chat, typing indicators, online status and file sharing —
          all in one place.
        </p>
        <div className="flex gap-4">
          <Link
            href="/chat"
            className="px-6 py-3 rounded-xl bg-white text-blue-700 font-semibold shadow-lg hover:bg-blue-50"
          >
            Chat Start Now
          </Link>

        </div>
      </section>

      {/* Features */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 px-6 pb-12 max-w-5xl mx-auto w-full">
        {[
          { icon: "⚡", title: "Real-time", text: "Messages arrive instantly with Socket.io." },
          { icon: "👥", title: "Group chat", text: "Create groups and talk together." },
          { icon: "📎", title: "File sharing", text: "Send photos and files right in the chat." },
        ].map((f) => (
          <div key={f.title} className="bg-white/10 backdrop-blur rounded-2xl p-5 text-white">
            <div className="text-3xl mb-2">{f.icon}</div>
            <h3 className="font-semibold text-lg">{f.title}</h3>
            <p className="text-blue-100 text-sm">{f.text}</p>
          </div>
        ))}
      </section>
    </main>
  )
}
