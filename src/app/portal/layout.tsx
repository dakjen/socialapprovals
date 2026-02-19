
"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CurrentUserProvider, useCurrentUser } from '../../contexts/CurrentUserContext'; // Import context

const PortalLayoutContent = ({ children }: { children: React.ReactNode }) => { // Renamed for clarity
  const router = useRouter();
  const { user, loading: userLoading } = useCurrentUser(); // Use the context
  const [pendingApprovalsCount, setPendingApprovalsCount] = useState(0);

  const handleLogout = () => {
    router.push('/login');
  };

  useEffect(() => {
    if (!userLoading && user && (user.role === 'approver' || user.role === 'admin' || user.role === 'superadmin')) {
      const fetchPendingApprovalsCount = async () => {
        try {
          const response = await fetch('/api/posts/count?status=pending');
          if (!response.ok) {
            throw new Error('Failed to fetch pending approvals count');
          }
          const data = await response.json();
          setPendingApprovalsCount(data.count);
        } catch (err) {
          console.error('Error fetching pending approvals count:', err);
        }
      };

      fetchPendingApprovalsCount();
      // Optionally, set up an interval to refetch the count periodically
      const interval = setInterval(fetchPendingApprovalsCount, 60000); // Refetch every minute
      return () => clearInterval(interval);
    }
  }, [user, userLoading]);

  // Determine if sidebar should be greyed out
  // Grey out if user data is loaded and role is 'user'
  const isSidebarGreyedOut = !userLoading && user?.role === 'user';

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
              <li className="p-4 hover:bg-[#b8b8b8] cursor-pointer text-[#000000] flex justify-between items-center">
                Approvals
                {pendingApprovalsCount > 0 && (
                  <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                    {pendingApprovalsCount}
                  </span>
                )}
              </li>
            </Link>
          </ul>
        </nav>
        {(user?.role === 'admin' || user?.role === 'superadmin') && (
          <>
            <div className="p-4">
              <h2 className="text-xl font-bold text-[#000000]">Posts</h2>
            </div>
            <nav>
              <ul>
                <Link href="/portal/posts/create">
                  <li className="p-4 hover:bg-[#b8b8b8] cursor-pointer text-[#000000]">
                    Create New Post
                  </li>
                </Link>
              </ul>
            </nav>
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

