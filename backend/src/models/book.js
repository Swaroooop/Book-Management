const { pool } = require('../config/db');

class Book {
  // Get all books with optional filtering
  static async findAll(filters = {}) {
    try {
      let query = 'SELECT * FROM books';
      const values = [];
      const conditions = [];

      // Add filters if provided
      if (filters.genre) {
        conditions.push(`genre ILIKE $${values.length + 1}`);
        values.push(`%${filters.genre}%`);
      }

      if (filters.author) {
        conditions.push(`author ILIKE $${values.length + 1}`);
        values.push(`%${filters.author}%`);
      }

      if (filters.publication_year) {
        conditions.push(`publication_year = $${values.length + 1}`);
        values.push(filters.publication_year);
      }

      if (filters.search) {
        conditions.push(`(title ILIKE $${values.length + 1} OR author ILIKE $${values.length + 1} OR description ILIKE $${values.length + 1})`);
        values.push(`%${filters.search}%`);
      }

      if (conditions.length > 0) {
        query += ' WHERE ' + conditions.join(' AND ');
      }

      query += ' ORDER BY created_at DESC';

      const result = await pool.query(query, values);
      return result.rows;
    } catch (error) {
      throw new Error(`Failed to fetch books: ${error.message}`);
    }
  }

  // Get book by ID
  static async findById(id) {
    try {
      const query = 'SELECT * FROM books WHERE id = $1';
      const result = await pool.query(query, [id]);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to fetch book: ${error.message}`);
    }
  }

  // Create new book
  static async create(bookData) {
    try {
      const {
        title,
        author,
        genre,
        publication_year,
        isbn,
        description
      } = bookData;

      const query = `
        INSERT INTO books (title, author, genre, publication_year, isbn, description)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
      `;

      const values = [title, author, genre, publication_year, isbn, description];
      const result = await pool.query(query, values);
      
      return result.rows[0];
    } catch (error) {
      if (error.code === '23505') { // Unique constraint violation
        throw new Error('A book with this ISBN already exists');
      }
      throw new Error(`Failed to create book: ${error.message}`);
    }
  }

  // Update book
  static async update(id, bookData) {
    try {
      const {
        title,
        author,
        genre,
        publication_year,
        isbn,
        description
      } = bookData;

      const query = `
        UPDATE books 
        SET title = $1, author = $2, genre = $3, publication_year = $4, isbn = $5, description = $6
        WHERE id = $7
        RETURNING *
      `;

      const values = [title, author, genre, publication_year, isbn, description, id];
      const result = await pool.query(query, values);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      return result.rows[0];
    } catch (error) {
      if (error.code === '23505') { // Unique constraint violation
        throw new Error('A book with this ISBN already exists');
      }
      throw new Error(`Failed to update book: ${error.message}`);
    }
  }

  // Delete book
  static async delete(id) {
    try {
      const query = 'DELETE FROM books WHERE id = $1 RETURNING *';
      const result = await pool.query(query, [id]);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to delete book: ${error.message}`);
    }
  }

  // Check if ISBN exists (for validation)
  static async isbnExists(isbn, excludeId = null) {
    try {
      let query = 'SELECT id FROM books WHERE isbn = $1';
      const values = [isbn];
      
      if (excludeId) {
        query += ' AND id != $2';
        values.push(excludeId);
      }
      
      const result = await pool.query(query, values);
      return result.rows.length > 0;
    } catch (error) {
      throw new Error(`Failed to check ISBN: ${error.message}`);
    }
  }
}

module.exports = Book;
