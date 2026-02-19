"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { useCurrentUser } from '../../../contexts/CurrentUserContext'; // Import useCurrentUser

interface User {
  id: number;
  name: string;
}

interface SocialProfile {
  id: number;
  userId: number;
  clientId: number; // Added clientId
  platform: string;
  username: string;
  profilePicUrl: string | null;
  createdAt: string;
  userName?: string; // For display purposes
  clientName?: string; // For display purposes
}

interface Client {
  id: number;
  userId: number;
  name: string;
  company: string;
  industry: string | null;
  createdAt: string;
  userName?: string; // For display purposes
}

const ProfileManagementPage = () => {
  const { user: currentUser, loading: currentUserLoading } = useCurrentUser(); // Get current user
  const [profiles, setProfiles] = useState<SocialProfile[]>([]);
  const [clients, setClients] = useState<Client[]>([]); // State for fetched clients
  const [newProfile, setNewProfile] = useState({ platform: '', username: '' });
  const [newProfilePicFile, setNewProfilePicFile] = useState<File | null>(null); // State for the selected file
  const [newClient, setNewClient] = useState({ name: '', company: '', industry: '' }); // State for new client
  const [selectedClientId, setSelectedClientId] = useState(''); // State for selected client in profile form

  const [editingProfile, setEditingProfile] = useState<SocialProfile | null>(null); // State for the profile being edited
  const [isEditing, setIsEditing] = useState(false); // State to track if editing mode is active

  const [loadingProfiles, setLoadingProfiles] = useState(true);
  const [loadingClients, setLoadingClients] = useState(true);
  const [addingProfile, setAddingProfile] = useState(false);
  const [addingClient, setAddingClient] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch social media profiles
  const fetchProfiles = useCallback(async () => {
    setLoadingProfiles(true);
    setError(null);
    try {
      const response = await fetch('/api/profiles');
      if (!response.ok) {
        throw new Error('Failed to fetch social media profiles');
      }
      const data: SocialProfile[] = await response.json();
      
      const usersResponse = await fetch('/api/users');
      if (!usersResponse.ok) {
        throw new Error('Failed to fetch users for profiles');
      }
      const usersData: User[] = await usersResponse.json();

      const clientsResponse = await fetch('/api/clients');
      if (!clientsResponse.ok) {
        throw new Error('Failed to fetch clients for profiles');
      }
      const clientsData: Client[] = await clientsResponse.json();

      const profilesWithDetails = data.map(profile => ({
        ...profile,
        userName: usersData.find(user => user.id === profile.userId)?.name || 'Unknown User',
        clientName: clientsData.find(client => client.id === profile.clientId)?.name || 'Unknown Client' // Assuming clientId will be part of profile
      }));

      setProfiles(profilesWithDetails);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoadingProfiles(false);
    }
  }, []);

  // Fetch clients
  const fetchClients = useCallback(async () => {
    setLoadingClients(true);
    setError(null);
    try {
      const response = await fetch('/api/clients');
      if (!response.ok) {
        throw new Error('Failed to fetch clients');
      }
      const data: Client[] = await response.json();
      
      const usersResponse = await fetch('/api/users');
      if (!usersResponse.ok) {
        throw new Error('Failed to fetch users for clients');
      }
      const usersData: User[] = await usersResponse.json();

      const clientsWithUserNames = data.map(client => ({
        ...client,
        userName: usersData.find(user => user.id === client.userId)?.name || 'Unknown User'
      }));

      setClients(clientsWithUserNames);
      if (data.length > 0) {
        setSelectedClientId(String(data[0].id)); // Select first client by default
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoadingClients(false);
    }
  }, []);

  useEffect(() => {
    fetchProfiles();
    fetchClients();
  }, [fetchProfiles, fetchClients]);

  const handleAddProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newProfile.platform || !newProfile.username || !selectedClientId) { // ClientId now required
      setError('Client, Platform, and Username are required.');
      return;
    }

    if (!currentUser || !currentUser.id) {
      setError('User not authenticated.');
      return;
    }

    setAddingProfile(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('userId', currentUser.id.toString());
      formData.append('platform', newProfile.platform);
      formData.append('username', newProfile.username);
      formData.append('clientId', selectedClientId); // Send selected client ID
      if (newProfilePicFile) {
        formData.append('profilePic', newProfilePicFile);
      }

      const response = await fetch('/api/profiles', {
        method: 'POST',
        body: formData, // Send FormData
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to add profile');
      }

      await fetchProfiles(); // Re-fetch list to include new profile
      setNewProfile({ platform: '', username: '' }); // Clear form fields
      setNewProfilePicFile(null); // Clear selected file
      // setSelectedClientId(''); // Maybe reset to first client or empty
    } catch (err: any) {
      setError(err.message);
    } finally {
      setAddingProfile(false);
    }
  };

  const handleAddClient = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newClient.name || !newClient.company) {
      setError('Client Name and Company are required.');
      return;
    }

    if (!currentUser || !currentUser.id) {
      setError('User not authenticated.');
      return;
    }

    setAddingClient(true);
    setError(null);
    try {
      const response = await fetch('/api/clients', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: currentUser.id,
          name: newClient.name,
          company: newClient.company,
          industry: newClient.industry,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to add client');
      }

      await fetchClients(); // Re-fetch client list
      setNewClient({ name: '', company: '', industry: '' }); // Clear form fields
      // setSelectedClientId(''); // If new client is added, perhaps pre-select it in profile form
    } catch (err: any) {
      setError(err.message);
    } finally {
      setAddingClient(false);
    }
  };

  const handleDeleteProfile = async (profileId: number) => {
    if (window.confirm('Are you sure you want to delete this profile?')) {
      setError(null);
      try {
        const response = await fetch(`/api/profiles?id=${profileId}`, {
          method: 'DELETE',
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to delete profile');
        }

        await fetchProfiles(); // Re-fetch list to update UI
      } catch (err: any) {
        setError(err.message);
      }
    }
  };

  const [editedProfileDetails, setEditedProfileDetails] = useState<SocialProfile | null>(null);
  const [newEditedProfilePicFile, setNewEditedProfilePicFile] = useState<File | null>(null);

  const handleEditClick = (profile: SocialProfile) => {
    setEditingProfile(profile);
    setEditedProfileDetails({ ...profile }); // Initialize with current profile data
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setEditingProfile(null);
    setEditedProfileDetails(null);
    setNewEditedProfilePicFile(null);
    setIsEditing(false);
    setError(null); // Clear any errors
  };

  const handleEditProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editedProfileDetails || !editedProfileDetails.id || !currentUser || !currentUser.id) {
      setError('Invalid profile or user for editing.');
      return;
    }
    if (!editedProfileDetails.platform || !editedProfileDetails.username) {
      setError('Platform and Username are required.');
      return;
    }

    // Prepare form data for update
    const formData = new FormData();
    formData.append('platform', editedProfileDetails.platform);
    formData.append('username', editedProfileDetails.username);
    // Only append profile pic if a new one is selected
    if (newEditedProfilePicFile) {
      formData.append('profilePic', newEditedProfilePicFile);
    } else if (editedProfileDetails.profilePicUrl) {
      // If no new file, but there was an existing URL, keep it
      // This might not be strictly necessary if the API handles non-provided files as "no change"
      // But it's safer to explicitly send if the API expects it or we want to clear it if it was removed
      // For now, let's assume if new file not present, existing one is kept on backend.
      // If the goal was to explicitly *remove* a profile pic, a separate checkbox/action would be needed.
    }

    setAddingProfile(true); // Using addingProfile for general form submission loading
    setError(null);
    try {
      const response = await fetch(`/api/profiles?id=${editedProfileDetails.id}`, {
        method: 'PUT',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update profile');
      }

      await fetchProfiles(); // Re-fetch profiles to show updated data
      handleCancelEdit(); // Exit editing mode
    } catch (err: any) {
      setError(err.message);
    } finally {
      setAddingProfile(false);
    }
  };

  if (loadingProfiles || loadingClients || currentUserLoading) {
    return <div className="text-center py-8">Loading data...</div>;
  }

  // Access Control: Only admins and approvers can view this page
  if (!currentUser || (currentUser.role !== 'admin' && currentUser.role !== 'approver' && currentUser.role !== 'superadmin')) {
    return <div className="text-center py-8 text-red-500">Access Denied: You must be an administrator or approver to view this page.</div>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">Social Media Profile Management</h1>

      <div className="flex flex-col md:flex-row gap-8">
        {isEditing && editedProfileDetails && (
          <div className="flex-1 mb-8">
            <h2 className="text-xl font-bold mb-4">Edit Profile</h2>
            <form onSubmit={handleEditProfile} className="bg-white p-6 rounded-lg shadow-md">
              <div className="flex flex-col gap-4 mb-4">
                <div>
                  <label className="block text-[#000000] text-sm font-bold mb-2" htmlFor="editClientId">
                    Client
                  </label>
                  <select
                    id="editClientId"
                    value={editedProfileDetails.clientId}
                    onChange={(e) =>
                      setEditedProfileDetails({ ...editedProfileDetails, clientId: parseInt(e.target.value) })
                    }
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-dark leading-tight focus:outline-none focus:shadow-outline"
                    disabled // Cannot change client of an existing profile for now.
                  >
                    {clients.map((client) => (
                      <option key={client.id} value={client.id}>
                        {client.name} ({client.company})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[#000000] text-sm font-bold mb-2" htmlFor="editPlatform">
                    Platform
                  </label>
                  <select
                    id="editPlatform"
                    value={editedProfileDetails.platform}
                    onChange={(e) =>
                      setEditedProfileDetails({ ...editedProfileDetails, platform: e.target.value })
                    }
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-dark leading-tight focus:outline-none focus:shadow-outline"
                  >
                    <option value="">Select Platform</option>
                    <option value="instagram">Instagram</option>
                    <option value="facebook">Facebook</option>
                    <option value="linkedin">LinkedIn</option>
                    <option value="tiktok">TikTok</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#000000] text-sm font-bold mb-2" htmlFor="editUsername">
                    Username
                  </label>
                  <input
                    type="text"
                    id="editUsername"
                    placeholder="Username"
                    value={editedProfileDetails.username}
                    onChange={(e) =>
                      setEditedProfileDetails({ ...editedProfileDetails, username: e.target.value })
                    }
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-dark leading-tight focus:outline-none focus:shadow-outline placeholder-gray-500"
                  />
                </div>
                <div>
                  <label className="block text-[#000000] text-sm font-bold mb-2" htmlFor="editProfilePic">
                    Change Profile Picture (Optional)
                  </label>
                  <input
                    type="file"
                    id="editProfilePic"
                    accept="image/*"
                    onChange={(e) => setNewEditedProfilePicFile(e.target.files ? e.target.files[0] : null)}
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-dark leading-tight focus:outline-none focus:shadow-outline"
                  />
                  {editedProfileDetails.profilePicUrl && !newEditedProfilePicFile && (
                    <p className="text-sm text-gray-600 mt-1">Current: <a href={editedProfileDetails.profilePicUrl} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">View</a></p>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                    disabled={addingProfile}
                  >
                    {addingProfile ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                  >
                    Cancel
                  </button>
                </div>
              </div>
              {error && <p className="text-red-500 mb-4">{error}</p>}
            </form>
          </div>
        )}
        {/* Left Column: Add New Profile Form */}
        <div className="flex-1">
          <div className="mb-8">
            <h2 className="text-xl font-bold mb-4">Add New Profile</h2>
            <form onSubmit={handleAddProfile}>
              <div className="flex flex-col gap-4 mb-4">
                <div>
                  <label className="block text-[#000000] text-sm font-bold mb-2" htmlFor="clientId">
                    Client
                  </label>
                  <select
                    id="clientId"
                    value={selectedClientId}
                    onChange={(e) => setSelectedClientId(e.target.value)}
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-dark leading-tight focus:outline-none focus:shadow-outline"
                  >
                    <option value="" disabled>Select a client</option>
                    {clients.map((client) => (
                      <option key={client.id} value={client.id}>
                        {client.name} ({client.company})
                      </option>
                    ))}
                  </select>
                </div>
                <select
                  id="platform"
                  value={newProfile.platform}
                  onChange={(e) => setNewProfile({ ...newProfile, platform: e.target.value })}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-dark leading-tight focus:outline-none focus:shadow-outline"
                >
                  <option value="">Select Platform</option>
                  <option value="instagram">Instagram</option>
                  <option value="facebook">Facebook</option>
                  <option value="linkedin">LinkedIn</option>
                  <option value="tiktok">TikTok</option>
                </select>
                <input
                  type="text"
                  placeholder="Username"
                  value={newProfile.username}
                  onChange={(e) => setNewProfile({ ...newProfile, username: e.target.value })}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-dark leading-tight focus:outline-none focus:shadow-outline placeholder-gray-500"
                />
                <div>
                  <label className="block text-[#000000] text-sm font-bold mb-2" htmlFor="profilePic">
                    Profile Picture (Optional)
                  </label>
                  <input
                    type="file"
                    id="profilePic"
                    accept="image/*"
                    onChange={(e) => setNewProfilePicFile(e.target.files ? e.target.files[0] : null)}
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-dark leading-tight focus:outline-none focus:shadow-outline"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-primary hover:bg-secondary text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                  disabled={addingProfile || loadingClients || clients.length === 0}
                >
                  {addingProfile ? 'Adding...' : 'Add Profile'}
                </button>
              </div>
              {error && <p className="text-red-500 mb-4">{error}</p>}
            </form>
          </div>
        </div>

        {/* Right Column: Add Client Section */}
        <div className="flex-1">
          <h2 className="text-xl font-bold mb-4">Add New Client</h2>
          <form onSubmit={handleAddClient} className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex flex-col gap-4 mb-4">
              <input
                type="text"
                placeholder="Client Name"
                value={newClient.name}
                onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-dark leading-tight focus:outline-none focus:shadow-outline placeholder-gray-500"
              />
              <input
                type="text"
                placeholder="Company"
                value={newClient.company}
                onChange={(e) => setNewClient({ ...newClient, company: e.target.value })}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-dark leading-tight focus:outline-none focus:shadow-outline placeholder-gray-500"
              />
              <input
                type="text"
                placeholder="Industry (Optional)"
                value={newClient.industry}
                onChange={(e) => setNewClient({ ...newClient, industry: e.target.value })}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-dark leading-tight focus:outline-none focus:shadow-outline placeholder-gray-500"
              />
              <button
                type="submit"
                className="bg-primary hover:bg-secondary text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                disabled={addingClient}
              >
                {addingClient ? 'Adding...' : 'Add Client'}
              </button>
            </div>
            {error && <p className="text-red-500 mb-4">{error}</p>}
          </form>
        </div>
      </div>

      <h2 className="text-2xl font-bold mb-4 mt-8">Existing Social Media Profiles</h2>
      <table className="min-w-full bg-white table-fixed w-full">
        <thead>
          <tr>
            <th className="py-2 px-4 border-b text-left w-1/8">ID</th>
            <th className="py-2 px-4 border-b text-left w-1/8">User</th>
            <th className="py-2 px-4 border-b text-left w-1/8">Client</th> {/* Added Client column */}
            <th className="py-2 px-4 border-b text-left w-1/8">Platform</th>
            <th className="py-2 px-4 border-b text-left w-1/8">Username</th>
            <th className="py-2 px-4 border-b text-left w-1/8">Profile Pic</th>
            <th className="py-2 px-4 border-b text-left w-1/8">Created At</th>
            <th className="py-2 px-4 border-b text-left w-1/8">Actions</th>
          </tr>
        </thead>
        <tbody>
          {profiles.map((profile) => (
            <tr key={profile.id}>
              <td className="py-2 px-4 border-b w-1/8">{profile.id}</td>
              <td className="py-2 px-4 border-b w-1/8">{profile.userName}</td>
              {/* Find client name from clients array based on profile.clientId */}
              <td className="py-2 px-4 border-b w-1/8">{clients.find(c => c.id === profile.clientId)?.name || 'N/A'}</td>
              <td className="py-2 px-4 border-b w-1/8">{profile.platform}</td>
              <td className="py-2 px-4 border-b w-1/8">{profile.username}</td>
              <td className="py-2 px-4 border-b w-1/8">
                {profile.profilePicUrl ? (
                  <img src={profile.profilePicUrl} alt="Profile Pic" className="h-10 w-10 object-cover rounded-full" />
                ) : (
                  'N/A'
                )}
              </td>
              <td className="py-2 px-4 border-b w-1/8">{new Date(profile.createdAt).toLocaleDateString()}</td>
              <td className="py-2 px-4 border-b w-1/8">
                {(currentUser.role === 'admin' || currentUser.role === 'superadmin') && (
                  <>
                    <button
                      onClick={() => handleEditClick(profile)} // Assuming handleEditClick function will be created
                      className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-1 px-2 rounded-full text-xs mr-2"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteProfile(profile.id)}
                      className="bg-red-500 hover:bg-red-700 text-white font-bold py-1 px-2 rounded-full text-xs"
                    >
                      Delete
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ProfileManagementPage;
