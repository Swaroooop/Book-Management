'use client';

import { useState, useEffect } from 'react';
import { booksAPI } from '../lib/api';
import BookCard from './BookCard';

export default function BookList({ onEdit, onDelete, filters = {} }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchBooks = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await booksAPI.getAll(filters);
      setBooks(response.data || []);
    } catch (err) {
      setError(err.message);
      console.error('Failed to fetch books:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, [filters]);

  const handleDelete = async (bookId) => {
    try {
      await booksAPI.delete(bookId);
      setBooks(books.filter(book => book.id !== bookId));
      if (onDelete) {
        onDelete(bookId);
      }
    } catch (err) {
      throw err; // Re-throw to let BookCard handle the error
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-center">
          <div className="spinner mx-auto mb-4"></div>
          <p className="text-gray-600">Loading books...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="alert alert-error max-w-md mx-auto">
          <h3 className="font-semibold mb-2">Failed to load books</h3>
          <p className="text-sm mb-4">{error}</p>
          <button
            onClick={fetchBooks}
            className="btn btn-primary btn-sm"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (books.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-500">
          <div className="text-6xl mb-4">📚</div>
          <h3 className="text-xl font-semibold mb-2">No books found</h3>
          <p className="mb-4">
            {Object.keys(filters).length > 0 
              ? 'Try adjusting your search filters'
              : 'Get started by adding your first book'
            }
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {books.map((book) => (
        <BookCard
          key={book.id}
          book={book}
          onEdit={onEdit}
          onDelete={handleDelete}
        />
      ))}
    </div>
  );
}
