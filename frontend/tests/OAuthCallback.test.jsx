import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../src/contexts/AuthContext';
import OAuthCallback from '../src/pages/OAuthCallback';

describe('OAuthCallback Component Tests', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('displays processing state and stores token and customer user in localStorage', async () => {
    // Generate valid dummy JWT token (header.payload.signature)
    const payload = btoa(JSON.stringify({ userId: 42, role: 'customer', email: 'google.customer@example.com' }));
    const mockToken = `eyJhbGciOiJIUzI1NiJ9.${payload}.signature123`;

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={[`/auth/callback?token=${mockToken}&role=customer&name=Google%20User&email=google.customer@example.com`]}>
          <Routes>
            <Route path="/auth/callback" element={<OAuthCallback />} />
            <Route path="/dashboard" element={<div>Customer Dashboard Screen</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByText(/Authentication Verified/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(localStorage.getItem('orderwise_token')).toBe(mockToken);
    });

    const storedUser = JSON.parse(localStorage.getItem('orderwise_user'));
    expect(storedUser.role).toBe('customer');
    expect(storedUser.email).toBe('google.customer@example.com');
  });

  it('processes admin login and navigates towards admin portal', async () => {
    const payload = btoa(JSON.stringify({ userId: 1, role: 'admin', email: 'admin@orderwise.com' }));
    const mockToken = `eyJhbGciOiJIUzI1NiJ9.${payload}.signatureAdmin`;

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={[`/auth/callback?token=${mockToken}&role=admin&name=Admin%20User&email=admin@orderwise.com`]}>
          <Routes>
            <Route path="/auth/callback" element={<OAuthCallback />} />
            <Route path="/admin" element={<div>Admin Command Hub Screen</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(localStorage.getItem('orderwise_token')).toBe(mockToken);
    });

    const storedUser = JSON.parse(localStorage.getItem('orderwise_user'));
    expect(storedUser.role).toBe('admin');
  });

  it('displays error state when error parameter is present in URL', () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/auth/callback?error=access_denied&message=User%20denied%20access']}>
          <Routes>
            <Route path="/auth/callback" element={<OAuthCallback />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByText(/Google Sign-In Error/i)).toBeInTheDocument();
    expect(screen.getByText(/User denied access/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Return to Sign In/i })).toBeInTheDocument();
  });

  it('displays error when callback is reached without a token', () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/auth/callback']}>
          <Routes>
            <Route path="/auth/callback" element={<OAuthCallback />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByText(/No authentication token received from Google callback/i)).toBeInTheDocument();
  });
});
