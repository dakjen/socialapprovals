"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react'; // Import signIn

export default function Home() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault(); // Prevent default form submission
    setError(null); // Clear previous errors

    try {
      const result = await signIn('credentials', {
        redirect: false, // Do not redirect automatically
        email,
        password,
      });

      if (result?.error) {
        setError(result.error);
        console.error('Login error:', result.error);
      } else {
        // If login is successful, redirect to the portal
        router.push('/portal');
      }
    } catch (err) {
      setError((err as Error).message || 'An unexpected error occurred during login.');
      console.error('Unexpected login error:', err);
    }
  };

  return (
    <div className="min-h-screen bg-[#b8b8b8] flex items-center justify-center">
      <div className="max-w-md w-full bg-white p-8 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold text-center text-[#000000] mb-8">Login</h2>
        <form onSubmit={handleLogin}> {/* Use onSubmit for the form */}
          <div className="mb-4">
            <label className="block text-[#000000] text-sm font-bold mb-2" htmlFor="email">
              Email
            </label>
            <input
              className="shadow appearance-none border rounded w-full py-2 px-3 text-[#000000] leading-tight focus:outline-none focus:shadow-outline placeholder-gray-500"
              id="email"
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="mb-6">
            <label className="block text-[#000000] text-sm font-bold mb-2" htmlFor="password">
              Password
            </label>
            <input
              className="shadow appearance-none border rounded w-full py-2 px-3 text-[#000000] mb-3 leading-tight focus:outline-none focus:shadow-outline placeholder-gray-500"
              id="password"
              type="password"
              placeholder="******************"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && <p className="text-red-500 text-xs italic mb-4">{error}</p>} {/* Display error message */}
          <div className="flex items-center justify-between">
            <button
              className="bg-[#740403] hover:bg-[#d2232a] text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline border-2 border-[#740403]"
              type="submit" // Change to type="submit"
            >
              Sign In
            </button>
            <a href="/register" className="inline-block bg-transparent hover:bg-[#740403] text-[#740403] font-semibold hover:text-white py-2 px-4 border border-[#740403] hover:border-transparent rounded">
              Create Account
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}

