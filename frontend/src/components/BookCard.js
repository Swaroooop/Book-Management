'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function BookCard({ book, onDelete, onEdit }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleDelete = async () => {
    if (!showDeleteConfirm) {
      setShowDeleteConfirm(true);
      return;
    }

    setIsDeleting(true);
    try {
      await onDelete(book.id);
    } catch (error) {
      console.error('Delete failed:', error);
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const formatYear = (year) => {
    return year ? year.toString() : 'N/A';
  };

  const truncateText = (text, maxLength = 100) => {
    if (!text) return 'No description available';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  return (
    <div className="card">
      <div className="card-body">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-semibold text-gray-800 line-clamp-2">
            {book.title}
          </h3>
          <div className="flex gap-1 ml-2">
            <button
              onClick={() => onEdit(book)}
              className="btn btn-secondary btn-sm"
              title="Edit book"
            >
              ✏️
            </button>
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className={`btn btn-sm ${showDeleteConfirm ? 'btn-danger' : 'btn-secondary'}`}
              title={showDeleteConfirm ? 'Click again to confirm' : 'Delete book'}
            >
              {isDeleting ? (
                <span className="spinner"></span>
              ) : showDeleteConfirm ? (
                '🗑️'
              ) : (
                '🗑️'
              )}
            </button>
          </div>
        </div>

        <div className="mb-3">
          <p className="text-gray-600 font-medium">
            by {book.author}
          </p>
          {book.genre && (
            <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full mt-1">
              {book.genre}
            </span>
          )}
        </div>

        <div className="text-sm text-gray-500 mb-3">
          <p>Published: {formatYear(book.publication_year)}</p>
          {book.isbn && (
            <p>ISBN: {book.isbn}</p>
          )}
        </div>

        <p className="text-sm text-gray-600 mb-4">
          {truncateText(book.description)}
        </p>

        <div className="flex justify-between items-center">
          <Link
            href={`/books/${book.id}`}
            className="btn btn-primary btn-sm"
          >
            View Details
          </Link>
          
          <div className="text-xs text-gray-400">
            Added {new Date(book.created_at).toLocaleDateString()}
          </div>
        </div>
      </div>
    </div>
  );
}
