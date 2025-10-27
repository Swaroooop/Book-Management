'use client';

import { useState } from 'react';
import Layout from '../components/Layout';
import BookList from '../components/BookList';
import AddBookForm from '../components/AddBookForm';
import EditBookForm from '../components/EditBookForm';

export default function HomePage() {
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [filters, setFilters] = useState({});
  const [successMessage, setSuccessMessage] = useState('');

  const handleAddBook = () => {
    setShowAddForm(true);
  };

  const handleAddSuccess = (newBook) => {
    setShowAddForm(false);
    setSuccessMessage(`Book "${newBook.title}" added successfully!`);
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleAddCancel = () => {
    setShowAddForm(false);
  };

  const handleEdit = (book) => {
    setEditingBook(book);
    setShowEditForm(true);
  };

  const handleEditSuccess = (updatedBook) => {
    setShowEditForm(false);
    setEditingBook(null);
    setSuccessMessage(`Book "${updatedBook.title}" updated successfully!`);
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleEditCancel = () => {
    setShowEditForm(false);
    setEditingBook(null);
  };

  const handleDelete = (bookId) => {
    setSuccessMessage('Book deleted successfully!');
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const searchTerm = formData.get('search');
    setFilters({ search: searchTerm });
  };

  const clearFilters = () => {
    setFilters({});
    // Reset the search input
    const searchInput = document.querySelector('input[name="search"]');
    if (searchInput) {
      searchInput.value = '';
    }
  };

  return (
    <Layout>
      <div className="mb-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">My Book Collection</h1>
            <p className="text-gray-600">Manage and organize your personal library</p>
          </div>
          <button
            onClick={handleAddBook}
            className="btn btn-primary"
          >
            + Add New Book
          </button>
        </div>

        {/* Search and Filters */}
        <div className="card mb-6">
          <div className="card-body">
            <form onSubmit={handleSearch} className="flex gap-4 items-end">
              <div className="flex-1">
                <label htmlFor="search" className="form-label">
                  Search Books
                </label>
                <input
                  type="text"
                  id="search"
                  name="search"
                  className="form-input"
                  placeholder="Search by title, author, or description..."
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Search
              </button>
              {Object.keys(filters).length > 0 && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="btn btn-secondary"
                >
                  Clear
                </button>
              )}
            </form>
          </div>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="alert alert-success mb-6">
            {successMessage}
          </div>
        )}

        {/* Book List */}
        <BookList
          onEdit={handleEdit}
          onDelete={handleDelete}
          filters={filters}
        />
      </div>

      {/* Add Book Modal */}
      {showAddForm && (
        <AddBookForm
          onSuccess={handleAddSuccess}
          onCancel={handleAddCancel}
        />
      )}

      {/* Edit Book Modal */}
      {showEditForm && editingBook && (
        <EditBookForm
          book={editingBook}
          onSuccess={handleEditSuccess}
          onCancel={handleEditCancel}
        />
      )}
    </Layout>
  );
}
