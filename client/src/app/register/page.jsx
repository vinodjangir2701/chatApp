"use client";
import { axiosClient, notify } from "@/utils/helper";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {

  const router = useRouter();

  const submitformHandler = (e) => {
    e.preventDefault();

    const form = e.currentTarget;

    const payload = {
      name: e.target.username.value,
      email: e.target.email.value,
      password: e.target.password.value,
    };

    axiosClient.post("api/auth/register", payload).then(
      (res) => {
        notify(res.data.message, res.data.success);
        if (res.data.success) {
          form.reset();
          router.push("/login");
        }
      }).catch((err) => {
        notify(err.response.data.message || 'something went wrong', false);
      })
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">

        <h1 className="text-3xl font-bold text-center mb-2">Create account</h1>
        <p className="text-gray-500 text-center mb-6">Get started in seconds</p>

        <form
          onSubmit={(e) => submitformHandler(e)}
          className="flex flex-col gap-4">
          <div>
            <label htmlFor="username" className="block text-sm font-medium mb-1">
              Username
            </label>
            <input
              id="username"
              name="username"
              type="text"
              placeholder="vinod123"
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium mb-1">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium mb-1">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="At least 6 characters"
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg p-3"
          >
            Sign up
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          Already have an account?{" "}
          <Link href="/login" className="text-blue-600 font-semibold hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </main>
  );
}