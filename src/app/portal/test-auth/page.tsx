"use client";

import React, { useState, useEffect } from 'react';

const TestAuthPage = () => {
  const [session, setSession] = useState<unknown>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const response = await fetch('/api/test-auth', { credentials: 'include' });
        if (!response.ok) {
          throw new Error('Failed to fetch session');
        }
        const data = await response.json();
        setSession(data.session);
      } catch (err) {
        setError((err as Error).message);
      }
    };

    fetchSession();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold">Test Auth Page</h1>
      {error && <p className="text-red-500">{error}</p>}
      {session != null && <pre>{JSON.stringify(session, null, 2)}</pre>}
    </div>
  );
};

export default TestAuthPage;
