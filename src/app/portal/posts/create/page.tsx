"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { useCurrentUser } from '../../../../contexts/CurrentUserContext';
import { useRouter } from 'next/navigation';
import PostPreview from '../../components/PostPreview'; // Import the new PostPreview wrapper

interface SocialProfile {
  id: number;
  username: string;
  platform: string;
  profilePicUrl: string | null;
}

const PostCreationPage = () => {
  const { user, loading: userLoading } = useCurrentUser();
  const router = useRouter();

  const [caption, setCaption] = useState('');
  const [selectedProfileId, setSelectedProfileId] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [profiles, setProfiles] = useState<SocialProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  // State to hold the selected profile object for preview
  const [currentProfile, setCurrentProfile] = useState<SocialProfile | null>(null);

  useEffect(() => {
    if (!userLoading && (!user || (user.role !== 'admin' && user.role !== 'superadmin'))) {
      router.push('/login'); // Redirect non-admins/superadmins
    }
  }, [user, userLoading, router]);

  const fetchProfiles = useCallback(async () => {
    try {
      const response = await fetch('/api/profiles');
      if (!response.ok) {
        throw new Error('Failed to fetch profiles');
      }
      const data: SocialProfile[] = await response.json();
      setProfiles(data);
      if (data.length > 0) {
        setSelectedProfileId(data[0].id.toString());
        setCurrentProfile(data[0]); // Set the first profile as current for initial preview
      }
    } catch (err: any) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    fetchProfiles();
  }, [fetchProfiles]);

  useEffect(() => {
    // Update currentProfile when selectedProfileId changes
    const profile = profiles.find(p => p.id.toString() === selectedProfileId);
    setCurrentProfile(profile || null);
  }, [selectedProfileId, profiles]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setSelectedImages((prevImages) => [...prevImages, ...filesArray]);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const filesArray = Array.from(e.dataTransfer.files);
      setSelectedImages((prevImages) => [...prevImages, ...filesArray]);
      e.dataTransfer.clearData();
    }
  };

  const handleRemoveImage = (index: number) => {
    setSelectedImages((prevImages) => prevImages.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.id) {
      setError('User not authenticated.');
      return;
    }
    if (!selectedProfileId || !caption || !scheduledDate || selectedImages.length === 0) {
      setError('All fields and at least one image are required.');
      return;
    }

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('profileId', selectedProfileId);
    formData.append('caption', caption);
    formData.append('postDate', new Date(scheduledDate).toISOString()); // Ensure ISO format for backend

    selectedImages.forEach((image, index) => {
      formData.append(`images`, image); // Append each image with the same field name
    });

    try {
      const response = await fetch('/api/posts', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create post');
      }

      alert('Post created successfully!');
      setCaption('');
      setSelectedProfileId(profiles.length > 0 ? profiles[0].id.toString() : '');
      setScheduledDate('');
      setSelectedImages([]);
      router.push('/portal'); // Redirect to portal dashboard or posts list
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (userLoading) {
    return <div className="text-center py-8">Loading user data...</div>;
  }

  return (
    <div className="container mx-auto p-4 flex gap-8">
      <div className="flex-1">
        <h1 className="text-2xl font-bold mb-6">Create New Post</h1>
        
        {error && <p className="text-red-500 mb-4">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="profile" className="block text-sm font-medium text-gray-700">
              Select Profile
            </label>
            <select
              id="profile"
              value={selectedProfileId}
              onChange={(e) => setSelectedProfileId(e.target.value)}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
            >
              <option value="">-- Select a Profile --</option>
              {profiles.map((profile) => (
                <option key={profile.id} value={profile.id}>
                  {profile.username} ({profile.platform})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="caption" className="block text-sm font-medium text-gray-700">
              Caption
            </label>
            <textarea
              id="caption"
              rows={4}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
              placeholder="Write your caption here..."
            ></textarea>
          </div>

          <div>
            <label htmlFor="scheduledDate" className="block text-sm font-medium text-gray-700">
              Scheduled Date & Time
            </label>
            <input
              type="datetime-local"
              id="scheduledDate"
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Images (Drag & Drop or Click to Upload)
            </label>
            <div
              className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-md
                ${dragActive ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300'}`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <div className="space-y-1 text-center">
                <svg
                  className="mx-auto h-12 w-12 text-gray-400"
                  stroke="currentColor"
                  fill="none"
                  viewBox="0 0 48 48"
                  aria-hidden="true"
                >
                  <path
                    d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-4V24m-4 4h4m-4 4h-4"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <div className="flex text-sm text-gray-600">
                  <label
                    htmlFor="file-upload"
                    className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500"
                  >
                    <span>Upload a file</span>
                    <input id="file-upload" name="file-upload" type="file" multiple className="sr-only" onChange={handleImageChange} />
                  </label>
                  <p className="pl-1">or drag and drop</p>
                </div>
                <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {selectedImages.map((image, index) => (
                <div key={index} className="relative aspect-w-1 aspect-h-1">
                  <img
                    src={URL.createObjectURL(image)}
                    alt={`Preview ${index}`}
                    className="object-cover w-full h-full rounded-md"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(index)}
                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 text-xs"
                  >
                    X
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end space-x-3">
            <button
              type="submit"
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              disabled={loading}
            >
              {loading ? 'Submitting...' : 'Submit for Approval'}
            </button>
          </div>
        </form>
      </div>
      <div className="flex-1">
        <h2 className="text-2xl font-bold mb-6">Live Preview</h2>
        {currentProfile && selectedImages.length > 0 ? (
          <PostPreview
            platform={currentProfile.platform}
            images={selectedImages.map(file => URL.createObjectURL(file))}
            caption={caption}
            username={currentProfile.username}
            date={scheduledDate ? new Date(scheduledDate).toLocaleString() : 'Not set'}
            profilePicUrl={currentProfile.profilePicUrl || '/default-profile-pic.png'} // Use default if null
          />
        ) : (
          <div className="p-4 bg-white rounded-lg shadow-xl text-center text-gray-500">
            Select a profile and upload images to see a preview.
          </div>
        )}
      </div>
    </div>
  );
};

export default PostCreationPage;
