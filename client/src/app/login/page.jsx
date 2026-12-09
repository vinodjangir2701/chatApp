"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { axiosClient, notify } from "@/utils/helper";

export default function LoginPage() {

  const router = useRouter();
  const submitHandeler = (e) => {
    e.preventDefault();
    const form = e.currentTarget;

    const payload = {
      email: e.target.email.value,
      password: e.target.password.value,
    };

    axiosClient.post("api/auth/login", payload).then(
      (res) => {
        notify(res.data.message, res.data.success);
        if (res.data.success) {
          form.reset();
          router.push("/chat");
          router.refresh();
        }
      }).catch((err) => {
        notify(err.response.data.message || 'something went wrong', false);
      })
  }


  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-center mb-2">Welcome back 👋</h1>
        <p className="text-gray-500 text-center mb-6">Log in to your account</p>


        <form className="flex flex-col gap-4" onSubmit={(e) => submitHandeler(e)}>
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
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Error message की जगह — बाद में state से दिखाएंगे */}
          {/* <p className="text-red-500 text-sm">Invalid email or password</p> */}

          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg p-3"

          >
            Login
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          Dont have an account?{" "}
          <Link href="/register" className="text-blue-600 font-semibold hover:underline">
            Register
          </Link>
        </p>
      </div>
    </main>
  );
}