'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Layout from '../../../components/Layout';
import { booksAPI } from '../../../lib/api';

export default function BookDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
  const fetchBook = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await booksAPI.getById(params.id);
    // booksAPI.getById already returns the book object (response.data), so use it directly
    setBook(response);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchBook();
    }
  }, [params.id]);

  const handleDelete = async () => {
    if (!book) return;
    
    if (!confirm(`Are you sure you want to delete "${book.title}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await booksAPI.delete(book.id);
      router.push('/');
    } catch (err) {
      alert('Failed to delete book: ' + err.message);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center py-12">
          <div className="text-center">
            <div className="spinner mx-auto mb-4"></div>
            <p className="text-gray-600">Loading book details...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="text-center py-12">
          <div className="alert alert-error max-w-md mx-auto">
            <h3 className="font-semibold mb-2">Book not found</h3>
            <p className="text-sm mb-4">{error}</p>
            <Link href="/" className="btn btn-primary btn-sm">
              Back to Books
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  if (!book) {
    return (
      <Layout>
        <div className="text-center py-12">
          <div className="alert alert-error max-w-md mx-auto">
            <h3 className="font-semibold mb-2">Book not found</h3>
            <p className="text-sm mb-4">The book you're looking for doesn't exist.</p>
            <Link href="/" className="btn btn-primary btn-sm">
              Back to Books
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        {/* Breadcrumb */}
        <nav className="mb-6">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Link href="/" className="hover:text-blue-600">
              All Books
            </Link>
            <span>›</span>
            <span className="text-gray-800 font-medium">{book.title}</span>
          </div>
        </nav>

        {/* Book Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <div className="card">
              <div className="card-body">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h1 className="text-3xl font-bold text-gray-800 mb-2">
                      {book.title}
                    </h1>
                    <p className="text-xl text-gray-600 mb-4">
                      by {book.author}
                    </p>
                    {book.genre && (
                      <span className="inline-block bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-full">
                        {book.genre}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex gap-2">
                    <Link
                      href={`/books/${book.id}/edit`}
                      className="btn btn-secondary btn-sm"
                    >
                      ✏️ Edit
                    </Link>
                    <button
                      onClick={handleDelete}
                      className="btn btn-danger btn-sm"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>

                {book.description && (
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">
                      Description
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      {book.description}
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-1">
                      Publication Year
                    </h4>
                    <p className="text-gray-600">
                      {book.publication_year || 'Not specified'}
                    </p>
                  </div>
                  
                  {book.isbn && (
                    <div>
                      <h4 className="font-semibold text-gray-800 mb-1">
                        ISBN
                      </h4>
                      <p className="text-gray-600 font-mono text-sm">
                        {book.isbn}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="card">
              <div className="card-header">
                <h3 className="text-lg font-semibold text-gray-800">
                  Book Information
                </h3>
              </div>
              <div className="card-body">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-gray-700 mb-1">
                      Added to Library
                    </h4>
                    <p className="text-sm text-gray-600">
                      {formatDate(book.created_at)}
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-700 mb-1">
                      Last Updated
                    </h4>
                    <p className="text-sm text-gray-600">
                      {formatDate(book.updated_at)}
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-700 mb-1">
                      Book ID
                    </h4>
                    <p className="text-sm text-gray-600 font-mono">
                      #{book.id}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="card mt-4">
              <div className="card-body">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  Actions
                </h3>
                <div className="space-y-2">
                  <Link
                    href={`/books/${book.id}/edit`}
                    className="btn btn-primary w-full"
                  >
                    ✏️ Edit Book
                  </Link>
                  <button
                    onClick={handleDelete}
                    className="btn btn-danger w-full"
                  >
                    🗑️ Delete Book
                  </button>
                  <Link
                    href="/"
                    className="btn btn-secondary w-full"
                  >
                    ← Back to All Books
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
