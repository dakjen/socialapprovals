"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Define the User interface
interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  // Add other user properties as needed
}

// Define the context value type
interface CurrentUserContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  refetchUser: () => void; // Function to manually refetch user data
}

// Create the context
const CurrentUserContext = createContext<CurrentUserContextType | undefined>(undefined);

// Create a provider component
export const CurrentUserProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCurrentUser = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/me', { credentials: 'include' });
      if (!response.ok) {
        throw new Error('Failed to fetch user data');
      }
      const data: User = await response.json();
      setUser(data);
    } catch (err) {
      console.error('Error fetching current user:', err);
      setError((err as Error).message || 'An unknown error occurred while fetching user data.');
      setUser(null); // Clear user if fetching fails
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []); // Run once on mount

  const refetchUser = () => {
    fetchCurrentUser();
  };

  return (
    <CurrentUserContext.Provider value={{ user, loading, error, refetchUser }}>
      {children}
    </CurrentUserContext.Provider>
  );
};

// Custom hook to use the CurrentUserContext
export const useCurrentUser = () => {
  const context = useContext(CurrentUserContext);
  if (context === undefined) {
    throw new Error('useCurrentUser must be used within a CurrentUserProvider');
  }
  return context;
};
