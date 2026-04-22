
"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';

import { useSession } from 'next-auth/react';

interface Post {
  id: number;
  caption: string;
  imageUrls: string[];
  date: string;
  profile: {
    username: string;
    profilePicUrl?: string | null;
    platform?: string;
  };
}

const ApprovalsPage = () => {
  const { data: session, status } = useSession();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const userRole = session?.user?.role;
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null);
  const [platforms, setPlatforms] = useState<string[]>([]);

  useEffect(() => {
    const fetchPlatforms = async () => {
      try {
        const response = await fetch('/api/platforms', { credentials: 'include' });
        if (!response.ok) {
          throw new Error('Failed to fetch platforms');
        }
        const data = await response.json();
        setPlatforms(data.platforms);
      } catch (err) {
        console.error(err);
      }
    };

    const fetchPosts = async () => {
      if (!session || (session.user.role !== 'approver' && session.user.role !== 'admin' && session.user.role !== 'superadmin')) {
        return;
      }

      let url = '/api/posts?status=pending_approval';
      if (session.user.role === 'approver') {
        url = `/api/posts?approverId=${session.user.id}&status=pending_approval`;
      } else if (session.user.role === 'admin' || session.user.role === 'superadmin') {
        url = `/api/posts?status=pending_approval`;
      }

      console.log('fetchPosts started');
      try {
        const response = await fetch(url, { credentials: 'include' });
        console.log('fetchPosts response:', response);
        if (!response.ok) {
          throw new Error('Failed to fetch posts');
        }
        const data = await response.json();
        console.log('fetchPosts data:', data);
        setPosts(data.posts);
      } catch (err) {
        console.error('Error in fetchPosts:', err);
        setError((err as Error).message);
      } finally {
        console.log('fetchPosts finished');
        setLoading(false);
      }
    };

    fetchPlatforms();
    if (status !== 'loading') {
      fetchPosts();
    }
  }, [status, session]);

  const handleApprove = async (postId: number) => {
    try {
      const response = await fetch(`/api/posts?id=${postId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: 'approved' }),
        credentials: 'include'
      });
      if (!response.ok) {
        throw new Error('Failed to approve post');
      }
      setPosts(posts.filter((post) => post.id !== postId));
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleReject = async (postId: number) => {
    if (window.confirm('Are you sure you want to reject this post?')) {
      try {
        const response = await fetch(`/api/posts?id=${postId}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ status: 'rejected' }),
          credentials: 'include'
        });
        if (!response.ok) {
          throw new Error('Failed to reject post');
        }
        setPosts(posts.filter((post) => post.id !== postId));
      } catch (err) {
        setError((err as Error).message);
      }
    }
  };

  const openPostModal = (platform: string) => {
    setSelectedPlatform(platform);
  };

  const closePostModal = () => {
    setSelectedPlatform(null);
  };

  const postsByPlatform = posts.reduce((acc, post) => {
    const platform = post.profile.platform || 'Unknown';
    if (!acc[platform]) {
      acc[platform] = [];
    }
    acc[platform].push(post);
    return acc;
  }, {} as Record<string, Post[]>);

  if (status === 'loading') {
    return <p>Loading session...</p>;
  }

  if (!session || (session.user.role !== 'approver' && session.user.role !== 'admin' && session.user.role !== 'superadmin')) {
    return <div className="text-center py-8 text-red-500">Access Denied: You must be an administrator, superadministrator or approver to view this page.</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold">Approvals</h1>
      </div>
      {loading && <p>Loading...</p>}
      {error && <p className="text-red-500">{error}</p>}
      {!loading && !error && platforms.length === 0 && (
        <p>No platforms found.</p>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {platforms.map((platform) => (
          <div
            key={platform}
            className="relative bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => openPostModal(platform)}
          >
            <div className="flex flex-col items-center justify-center h-48">
              <h2 className="text-2xl font-bold">{platform}</h2>
              {postsByPlatform[platform] && postsByPlatform[platform].length > 0 && (
                <div className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center">
                  {postsByPlatform[platform].length}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {selectedPlatform && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full">
            <div className="p-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold">{selectedPlatform} Approvals</h2>
              <button onClick={closePostModal} className="text-2xl font-bold">&times;</button>
            </div>
            <div className="space-y-4 p-4">
              {postsByPlatform[selectedPlatform] && [...postsByPlatform[selectedPlatform]].sort((a, b) => {
                if (a.profile.username < b.profile.username) return -1;
                if (a.profile.username > b.profile.username) return 1;
                return new Date(b.date).getTime() - new Date(a.date).getTime();
              }).map((post) => (
                <div key={post.id} className="relative bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-4">
                    {post.profile.profilePicUrl ? (
                      <Image src={post.profile.profilePicUrl} alt={post.profile.username} width={48} height={48} className="w-12 h-12 rounded-full" />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gray-300"></div>
                    )}
                    <div className="flex-grow">
                      <div className="flex justify-between items-center">
                        <p className="font-bold">{post.profile.username}</p>
                        <p className="text-lg text-gray-700">{new Date(post.date).toLocaleDateString()}</p>
                      </div>
                      <p className="truncate">{post.caption}</p>
                    </div>
                  </div>
                  <div className="absolute bottom-2 right-2 flex gap-2">
                    <button
                      onClick={() => handleApprove(post.id)}
                      className="bg-green-500 hover:bg-green-700 text-white font-bold py-1 px-2 rounded"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleReject(post.id)}
                      className="bg-red-500 hover:bg-red-700 text-white font-bold py-1 px-2 rounded"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApprovalsPage;
