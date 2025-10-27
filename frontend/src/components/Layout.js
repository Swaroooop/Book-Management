'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { healthCheck } from '../lib/api';
import { useRouter } from 'next/navigation';

export default function Layout({ children }) {
  const [isOnline, setIsOnline] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkHealth = async () => {
      try {
        await healthCheck();
        setIsOnline(true);
      } catch (error) {
        console.error('Health check failed:', error);
        setIsOnline(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkHealth();
    
    // Check health every 30 seconds
    const interval = setInterval(checkHealth, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
      setIsAuthenticated(!!token);
    } catch (e) {
      setIsAuthenticated(false);
    }
  }, []);

  const handleLogout = () => {
    try {
      localStorage.removeItem('auth_token');
    } catch (e) {}
    setIsAuthenticated(false);
  // After logout go to the app root
  router.push('/');
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/" className="text-2xl font-bold text-blue-600">
                📚 Book Manager
              </Link>
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span className="text-sm text-gray-600">
                  {isLoading ? 'Checking...' : isOnline ? 'Online' : 'Offline'}
                </span>
              </div>
            </div>
            
            <nav className="flex items-center gap-4">
              <Link 
                href="/" 
                className="text-gray-600 hover:text-blue-600 transition-colors"
              >
                All Books
              </Link>
              <Link 
                href="/books/new" 
                className="btn btn-primary btn-sm"
              >
                Add Book
              </Link>
              {!isAuthenticated ? (
                <>
                  <Link href="/login" className="text-gray-600 hover:text-blue-600">Login</Link>
                  <Link href="/register" className="text-gray-600 hover:text-blue-600">Register</Link>
                </>
              ) : (
                <button onClick={handleLogout} className="btn btn-secondary btn-sm">Logout</button>
              )}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <div className="container mx-auto px-4 py-6">
          {children}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-100 border-t">
        <div className="container mx-auto px-4 py-4">
          <div className="text-center text-gray-600">
            <p>&copy; 2024 Book Management App. Built with Next.js, Express, and Yugabyte.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
