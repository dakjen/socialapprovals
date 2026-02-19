
"use client";

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import PostPreview from '../components/PostPreview'; // Corrected import path for the wrapper PostPreview
import { useSession } from 'next-auth/react';

interface Post {
  id: number;
  caption: string;
  imageUrls: string[];
  postDate: string; // Changed from 'date' to 'postDate' to match schema
  status: 'draft' | 'pending' | 'approved' | 'changes_requested'; // Add status
  profile: {
    username: string;
    profilePicUrl?: string | null;
    platform: string; // Ensure platform is present
  };
}

const ApprovalsPage = () => {
  const { data: session, status: sessionStatus } = useSession();
  const userRole = session?.user?.role;
  const [error, setError] = useState<string | null>(null);
  const [posts, setPosts] = useState<Post[]>([]); // State for pending posts
  const [loading, setLoading] = useState(true); // Loading state
  const [selectedPost, setSelectedPost] = useState<Post | null>(null); // Post being reviewed
  const [isModalOpen, setIsModalOpen] = useState(false); // Modal visibility
  const [comment, setComment] = useState(''); // For change requests

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/posts?status=pending'); // Fetch only pending posts
      if (!response.ok) {
        throw new Error('Failed to fetch posts');
      }
      const data = await response.json();
      setPosts(data.posts); // No need for client-side filtering now
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (sessionStatus === 'authenticated') {
      fetchPosts();
    }
  }, [sessionStatus, fetchPosts]);

  const openPostReviewModal = (post: Post) => {
    setSelectedPost(post);
    setIsModalOpen(true);
  };

  const closePostReviewModal = () => {
    setSelectedPost(null);
    setIsModalOpen(false);
    setComment(''); // Clear comment
  };

  const handleApprove = async (postId: number) => {
    if (!session || !session.user || !session.user.id) {
      setError('User not authenticated.');
      return;
    }
    try {
      const response = await fetch(`/api/posts?id=${postId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: 'approved', approverId: session.user.id }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to approve post');
      }

      alert('Post approved successfully!');
      fetchPosts(); // Re-fetch posts
      closePostReviewModal();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleRequestChanges = async (postId: number) => {
    if (!comment.trim()) {
      setError('Comment is required to request changes.');
      return;
    }
    if (!session || !session.user || !session.user.id) {
      setError('User not authenticated.');
      return;
    }
    try {
      const response = await fetch(`/api/posts?id=${postId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: 'changes_requested', comments: [{ userId: session.user.id, text: comment, timestamp: new Date().toISOString() }] }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to request changes');
      }

      alert('Changes requested successfully!');
      fetchPosts(); // Re-fetch posts
      closePostReviewModal();
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (sessionStatus === 'loading') {
    return <p>Loading session...</p>;
  }

  if (!session || (userRole !== 'approver' && userRole !== 'admin' && userRole !== 'superadmin')) {
    return <div className="text-center py-8 text-red-500">Access Denied: You must be an administrator, superadministrator or approver to view this page.</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold">Pending Approvals</h1>
      </div>
      {loading && <p>Loading posts...</p>}
      {error && <p className="text-red-500">{error}</p>}
      {!loading && !error && posts.length === 0 && (
        <p>No pending posts found.</p>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {posts.map((post) => (
          <div key={post.id} className="bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow">
            <div className="flex items-center gap-4 mb-4">
              {post.profile.profilePicUrl ? (
                <img src={post.profile.profilePicUrl} alt={post.profile.username} className="w-12 h-12 rounded-full object-cover" />
              ) : (
                <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center text-gray-500">
                  {post.profile.username.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <p className="font-bold text-gray-900">{post.profile.username}</p>
                <p className="text-sm text-gray-600">{post.profile.platform} - {new Date(post.postDate).toLocaleDateString()}</p>
              </div>
            </div>
            <p className="text-gray-800 line-clamp-2 mb-4">{post.caption}</p>
            {post.imageUrls && post.imageUrls.length > 0 && (
              <img src={post.imageUrls[0]} alt="Post Thumbnail" className="w-full h-48 object-cover rounded-md mb-4" />
            )}
            <button
              onClick={() => openPostReviewModal(post)}
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded w-full"
            >
              Review Post
            </button>
          </div>
        ))}
      </div>

      {/* Post Review Modal */}
      {isModalOpen && selectedPost && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-4 flex justify-between items-center border-b">
              <h2 className="text-xl font-bold">Review Post - {selectedPost.profile.username} ({selectedPost.profile.platform})</h2>
              <button onClick={closePostReviewModal} className="text-2xl font-bold text-gray-600 hover:text-gray-900">&times;</button>
            </div>
            <div className="p-4">
              <PostPreview
                platform={selectedPost.profile.platform}
                images={selectedPost.imageUrls}
                caption={selectedPost.caption}
                username={selectedPost.profile.username}
                date={new Date(selectedPost.postDate).toLocaleString()}
                profilePicUrl={selectedPost.profile.profilePicUrl || '/default-profile-pic.png'}
              />

              <div className="mt-4">
                <h3 className="font-bold text-lg mb-2">Proposed Scheduled Date:</h3>
                <p>{new Date(selectedPost.postDate).toLocaleString()}</p>
              </div>

              <div className="mt-4">
                <h3 className="font-bold text-lg mb-2">Actions:</h3>
                <div className="flex flex-col gap-3">
                  <textarea
                    className="w-full p-2 border rounded-md"
                    rows={3}
                    placeholder="Add comments if requesting changes..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  ></textarea>
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleApprove(selectedPost.id)}
                      className="flex-1 bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
                    >
                      Approve Post
                    </button>
                    <button
                      onClick={() => handleRequestChanges(selectedPost.id)}
                      className="flex-1 bg-yellow-500 hover:bg-yellow-700 text-white font-bold py-2 px-4 rounded"
                    >
                      Request Changes
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApprovalsPage;
