'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Layout from '../../../../components/Layout';
import { booksAPI } from '../../../../lib/api';

export default function EditBookPage() {
  const params = useParams();
  const router = useRouter();
  const [book, setBook] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    genre: '',
    publication_year: '',
    isbn: '',
    description: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBook = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await booksAPI.getById(params.id);
        const bookData = response.data;
        setBook(bookData);
        setFormData({
          title: bookData.title || '',
          author: bookData.author || '',
          genre: bookData.genre || '',
          publication_year: bookData.publication_year ? bookData.publication_year.toString() : '',
          isbn: bookData.isbn || '',
          description: bookData.description || ''
        });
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const submitData = {
        ...formData,
        publication_year: formData.publication_year ? parseInt(formData.publication_year) : null
      };

      const response = await booksAPI.update(params.id, submitData);
      router.push(`/books/${params.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const currentYear = new Date().getFullYear();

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

  if (error || !book) {
    return (
      <Layout>
        <div className="text-center py-12">
          <div className="alert alert-error max-w-md mx-auto">
            <h3 className="font-semibold mb-2">Book not found</h3>
            <p className="text-sm mb-4">{error || 'The book you\'re trying to edit doesn\'t exist.'}</p>
            <Link href="/" className="btn btn-primary btn-sm">
              Back to Books
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        {/* Breadcrumb */}
        <nav className="mb-6">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Link href="/" className="hover:text-blue-600">
              All Books
            </Link>
            <span>›</span>
            <Link href={`/books/${book.id}`} className="hover:text-blue-600">
              {book.title}
            </Link>
            <span>›</span>
            <span className="text-gray-800 font-medium">Edit</span>
          </div>
        </nav>

        <div className="card">
          <div className="card-header">
            <h1 className="text-2xl font-bold text-gray-800">Edit Book</h1>
            <p className="text-gray-600">Update the book information below</p>
          </div>

          <div className="card-body">
            {error && (
              <div className="alert alert-error mb-6">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="form-group">
                <label htmlFor="title" className="form-label">
                  Title *
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Enter book title"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="author" className="form-label">
                  Author *
                </label>
                <input
                  type="text"
                  id="author"
                  name="author"
                  value={formData.author}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Enter author name"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="form-group">
                  <label htmlFor="genre" className="form-label">
                    Genre
                  </label>
                  <input
                    type="text"
                    id="genre"
                    name="genre"
                    value={formData.genre}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="e.g., Fiction, Mystery"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="publication_year" className="form-label">
                    Publication Year
                  </label>
                  <input
                    type="number"
                    id="publication_year"
                    name="publication_year"
                    value={formData.publication_year}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="e.g., 2023"
                    min="1000"
                    max={currentYear + 1}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="isbn" className="form-label">
                  ISBN
                </label>
                <input
                  type="text"
                  id="isbn"
                  name="isbn"
                  value={formData.isbn}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="e.g., 978-0-123456-78-9"
                  pattern="[0-9-]+"
                  title="ISBN should contain only numbers and hyphens"
                />
              </div>

              <div className="form-group">
                <label htmlFor="description" className="form-label">
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className="form-input form-textarea"
                  placeholder="Enter book description"
                  rows="6"
                />
              </div>

              <div className="flex justify-between items-center pt-6 border-t">
                <Link
                  href={`/books/${book.id}`}
                  className="btn btn-secondary"
                  disabled={saving}
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <span className="spinner mr-2"></span>
                      Updating...
                    </>
                  ) : (
                    'Update Book'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
}
