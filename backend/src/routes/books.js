const express = require('express');
const { body, param, query, validationResult } = require('express-validator');
const Book = require('../models/book');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Validation middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Validation failed',
        details: errors.array()
      }
    });
  }
  next();
};

// Validation rules
const bookValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 1, max: 255 })
    .withMessage('Title must be between 1 and 255 characters'),
  
  body('author')
    .trim()
    .notEmpty()
    .withMessage('Author is required')
    .isLength({ min: 1, max: 255 })
    .withMessage('Author must be between 1 and 255 characters'),
  
  body('genre')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Genre must not exceed 100 characters'),
  
  body('publication_year')
    .optional()
    .isInt({ min: 1000, max: new Date().getFullYear() + 1 })
    .withMessage('Publication year must be a valid year'),
  
  body('isbn')
    .optional()
    .trim()
    .isLength({ min: 10, max: 20 })
    .withMessage('ISBN must be between 10 and 20 characters')
    .matches(/^[0-9-]+$/)
    .withMessage('ISBN must contain only numbers and hyphens'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description must not exceed 2000 characters')
];

const idValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Invalid book ID')
];

// GET /api/books - Get all books with optional filtering
router.get('/', [
  query('genre').optional().trim(),
  query('author').optional().trim(),
  query('publication_year').optional().isInt(),
  query('search').optional().trim(),
  handleValidationErrors
], async (req, res, next) => {
  try {
    const filters = {};
    
    if (req.query.genre) filters.genre = req.query.genre;
    if (req.query.author) filters.author = req.query.author;
    if (req.query.publication_year) filters.publication_year = parseInt(req.query.publication_year);
    if (req.query.search) filters.search = req.query.search;

    const books = await Book.findAll(filters);
    
    res.json({
      success: true,
      data: books,
      count: books.length
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/books/:id - Get single book
router.get('/:id', [
  ...idValidation,
  handleValidationErrors
], async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    
    if (!book) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Book not found'
        }
      });
    }
    
    res.json({
      success: true,
      data: book
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/books - Create new book (protected)
router.post('/', [
  authenticateToken,
  ...bookValidation,
  handleValidationErrors
], async (req, res, next) => {
  try {
    // Check if ISBN already exists
    if (req.body.isbn) {
      const isbnExists = await Book.isbnExists(req.body.isbn);
      if (isbnExists) {
        return res.status(409).json({
          success: false,
          error: {
            message: 'A book with this ISBN already exists'
          }
        });
      }
    }

    const book = await Book.create(req.body);
    
    res.status(201).json({
      success: true,
      data: book,
      message: 'Book created successfully'
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/books/:id - Update book (protected)
router.put('/:id', [
  authenticateToken,
  ...idValidation,
  ...bookValidation,
  handleValidationErrors
], async (req, res, next) => {
  try {
    // Check if book exists
    const existingBook = await Book.findById(req.params.id);
    if (!existingBook) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Book not found'
        }
      });
    }

    // Check if ISBN already exists (excluding current book)
    if (req.body.isbn) {
      const isbnExists = await Book.isbnExists(req.body.isbn, req.params.id);
      if (isbnExists) {
        return res.status(409).json({
          success: false,
          error: {
            message: 'A book with this ISBN already exists'
          }
        });
      }
    }

    const book = await Book.update(req.params.id, req.body);
    
    res.json({
      success: true,
      data: book,
      message: 'Book updated successfully'
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/books/:id - Delete book (protected)
router.delete('/:id', [
  authenticateToken,
  ...idValidation,
  handleValidationErrors
], async (req, res, next) => {
  try {
    const book = await Book.delete(req.params.id);
    
    if (!book) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Book not found'
        }
      });
    }
    
    res.json({
      success: true,
      data: book,
      message: 'Book deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
