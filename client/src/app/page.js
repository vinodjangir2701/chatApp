"use client";

import { useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { setUserData } from "@/redux/features/userSlice";
import { userlogout } from "@/api/apiCall";

gsap.registerPlugin(useGSAP);

export default function HomePage() {
  const dispatch = useDispatch();
  const router = useRouter();
  const { userItem } = useSelector((store) => store.user);
  const root = useRef(null);

  const handleLogout = async () => {
    const response = await userlogout();
    if (response?.success) {
      dispatch(setUserData(null));
      router.push("/");
    }
  };

  useGSAP(() => {
    
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

    tl.from(".hero-nav", { y: -30, opacity: 0, duration: 0.6 })
      .from(".hero-title", { y: 40, opacity: 0, duration: 0.8 }, "-=0.2")
      .from(".hero-sub", { y: 24, opacity: 0, duration: 0.6 }, "-=0.4")
      .from(".hero-cta", { scale: 0.8, opacity: 0, duration: 0.5, ease: "back.out(1.7)" }, "-=0.2")
      .from(".feature-card", { y: 30, opacity: 0, duration: 0.5, stagger: 0.12 }, "-=0.2");

    gsap.to(".blob", {
      x: "random(-40, 40)",
      y: "random(-40, 40)",
      duration: 6,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true,
      repeatRefresh: true,
      stagger: 1,
    });
  }, { scope: root });

  return (
    <main
      ref={root}
      className="relative isolate overflow-hidden min-h-screen bg-linear-to-br from-blue-600 via-indigo-600 to-purple-700 flex flex-col"
    >

      <div className="blob pointer-events-none absolute -top-24 -left-24 -z-10 h-96 w-96 rounded-full bg-fuchsia-500/30 blur-3xl" />
      <div className="blob pointer-events-none absolute -bottom-24 -right-24 -z-10 h-96 w-96 rounded-full bg-cyan-400/30 blur-3xl" />

      {/* Navbar */}
      <nav className="hero-nav flex items-center justify-between px-6 py-4 text-white">
        <h1 className="font-heading text-2xl font-bold">💬 ChatApp</h1>

        <div className="flex gap-3">
          {userItem ? (
            <>
              <span className="capitalize px-4 py-2 rounded-lg border border-white/30 bg-white/10 backdrop-blur">
                Hi, {userItem.name} 👋
              </span>
              <button
                onClick={handleLogout}
                className="px-4 py-2 rounded-lg bg-white text-blue-700 font-semibold hover:bg-blue-50"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="px-4 py-2 rounded-lg border border-white/30 hover:bg-white/10">
                Login
              </Link>
              <Link href="/register" className="px-4 py-2 rounded-lg bg-white text-blue-700 font-semibold hover:bg-blue-50">
                Register
              </Link>
            </>
          )}
        </div>
      </nav>


      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-6 text-white">
        <h2 className="hero-title font-heading text-4xl md:text-6xl font-extrabold mb-4 py-2 bg-linear-to-r from-white to-blue-200 bg-clip-text text-transparent">
          दोस्तों से बात करो, तुरंत
        </h2>
        <p className="hero-sub text-lg text-blue-100 max-w-xl mb-8">
          Real-time messaging, बिना refresh, बिना इंतज़ार। अपने दोस्तों से सीधे जुड़ो।
        </p>
        <Link
          href="/chat"
          className="hero-cta px-6 py-3 rounded-xl bg-white text-blue-700 font-semibold shadow-lg hover:bg-blue-50 transition-colors"
        >
          {userItem ? "अपनी chats खोलें" : "चैट शुरू करें"}
        </Link>
      </section>


    </main>
  );
}