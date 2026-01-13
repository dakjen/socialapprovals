
"use client";

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CurrentUserProvider, useCurrentUser } from '../../contexts/CurrentUserContext'; // Import context

const PortalLayoutContent = ({ children }: { children: React.ReactNode }) => { // Renamed for clarity
  const router = useRouter();
  const { user, loading, error } = useCurrentUser(); // Use the context

  const handleLogout = () => {
    router.push('/login');
  };

  // Determine if sidebar should be greyed out
  // Grey out if user data is loaded and role is 'user'
  const isSidebarGreyedOut = !loading && user?.role === 'user';

  return (
    <div className="flex h-screen bg-[#b8b8b8]">
      <div className={`w-64 bg-white shadow-md flex flex-col ${isSidebarGreyedOut ? 'opacity-50 pointer-events-none' : ''}`}> {/* Apply conditional styling */}
        <div className="p-4">
          <h2 className="text-xl font-bold text-[#000000]">Social Media</h2>
        </div>
        <nav className="flex-1">
          <ul>
            <Link href="/portal/instagram">
              <li className="p-4 hover:bg-[#b8b8b8] cursor-pointer text-[#000000]">
                Instagram
              </li>
            </Link>
            <Link href="/portal/facebook">
              <li className="p-4 hover:bg-[#b8b8b8] cursor-pointer text-[#000000]">
                Facebook
              </li>
            </Link>
            <Link href="/portal/linkedin">
              <li className="p-4 hover:bg-[#b8b8b8] cursor-pointer text-[#000000]">
                LinkedIn
              </li>
            </Link>
            <Link href="/portal/tiktok">
              <li className="p-4 hover:bg-[#b8b8b8] cursor-pointer text-[#000000]">
                TikTok
              </li>
            </Link>
          </ul>
        </nav>
        <div className="p-4">
          <h2 className="text-xl font-bold text-[#000000]">Pending Posts</h2>
        </div>
        <nav>
          <ul>
            <Link href="/portal/approvals">
              <li className="p-4 hover:bg-[#b8b8b8] cursor-pointer text-[#000000]">
                Approvals
              </li>
            </Link>
          </ul>
        </nav>
        {(user?.role === 'admin' || user?.role === 'superadmin') && (
          <>
            <div className="p-4">
              <h2 className="text-xl font-bold text-[#000000]">Settings</h2>
            </div>
            <nav>
              <ul>
                <Link href="/portal/users">
                  <li className="p-4 hover:bg-[#b8b8b8] cursor-pointer text-[#000000]">
                    User Management
                  </li>
                </Link>
                <Link href="/portal/profiles">
                  <li className="p-4 hover:bg-[#b8b8b8] cursor-pointer text-[#000000]">
                    Profiles
                  </li>
                </Link>
              </ul>
            </nav>
          </>
        )}
        <div className="p-4 mt-auto">
          <button
            onClick={handleLogout}
            className="bg-[#740403] hover:bg-[#d2232a] text-white font-bold py-2 px-4 rounded w-full"
          >
            Logout
          </button>
        </div>
      </div>
      <main className="flex-1 p-8 bg-[#b8b8b8]">
        {children}
      </main>
    </div>
  );
};

// Exported component that wraps PortalLayoutContent with CurrentUserProvider
const PortalLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <CurrentUserProvider>
      <PortalLayoutContent>{children}</PortalLayoutContent>
    </CurrentUserProvider>
  );
};

export default PortalLayout;

