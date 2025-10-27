# Book Management API Documentation

This document provides comprehensive documentation for the Book Management API endpoints.

## Base URL

```
http://localhost:5000
```

## Authentication

Currently, no authentication is required. All endpoints are publicly accessible.

## Response Format

All API responses follow this format:

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional success message"
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "message": "Error description",
    "details": [ ... ] // Optional validation details
  }
}
```

## Endpoints

### Health Check

#### GET /health

Check if the server is running.

**Response:**
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

### Books

#### GET /api/books

Get all books with optional filtering.

**Query Parameters:**
- `search` (string, optional): Search in title, author, or description
- `genre` (string, optional): Filter by genre
- `author` (string, optional): Filter by author
- `publication_year` (integer, optional): Filter by publication year

**Example Request:**
```
GET /api/books?search=fiction&genre=Mystery&publication_year=2020
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "The Great Gatsby",
      "author": "F. Scott Fitzgerald",
      "genre": "Fiction",
      "publication_year": 1925,
      "isbn": "978-0-7432-7356-5",
      "description": "A story of the fabulously wealthy Jay Gatsby...",
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z"
    }
  ],
  "count": 1
}
```

---

#### GET /api/books/:id

Get a single book by ID.

**Path Parameters:**
- `id` (integer, required): Book ID

**Example Request:**
```
GET /api/books/1
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "The Great Gatsby",
    "author": "F. Scott Fitzgerald",
    "genre": "Fiction",
    "publication_year": 1925,
    "isbn": "978-0-7432-7356-5",
    "description": "A story of the fabulously wealthy Jay Gatsby...",
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
}
```

**Error Response (404):**
```json
{
  "success": false,
  "error": {
    "message": "Book not found"
  }
}
```

---

#### POST /api/books

Create a new book.

**Request Body:**
```json
{
  "title": "Book Title",
  "author": "Author Name",
  "genre": "Genre",
  "publication_year": 2023,
  "isbn": "978-0-123456-78-9",
  "description": "Book description"
}
```

**Field Validation:**
- `title` (string, required): 1-255 characters
- `author` (string, required): 1-255 characters
- `genre` (string, optional): Max 100 characters
- `publication_year` (integer, optional): 1000 to current year + 1
- `isbn` (string, optional): 10-13 characters, numbers and hyphens only
- `description` (string, optional): Max 2000 characters

**Example Request:**
```json
POST /api/books
Content-Type: application/json

{
  "title": "To Kill a Mockingbird",
  "author": "Harper Lee",
  "genre": "Fiction",
  "publication_year": 1960,
  "isbn": "978-0-06-112008-4",
  "description": "A gripping tale of racial injustice and childhood innocence in the American South."
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": 2,
    "title": "To Kill a Mockingbird",
    "author": "Harper Lee",
    "genre": "Fiction",
    "publication_year": 1960,
    "isbn": "978-0-06-112008-4",
    "description": "A gripping tale of racial injustice and childhood innocence in the American South.",
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  },
  "message": "Book created successfully"
}
```

**Error Response (400 - Validation Error):**
```json
{
  "success": false,
  "error": {
    "message": "Validation failed",
    "details": [
      {
        "msg": "Title is required",
        "param": "title",
        "location": "body"
      }
    ]
  }
}
```

**Error Response (409 - Duplicate ISBN):**
```json
{
  "success": false,
  "error": {
    "message": "A book with this ISBN already exists"
  }
}
```

---

#### PUT /api/books/:id

Update an existing book.

**Path Parameters:**
- `id` (integer, required): Book ID

**Request Body:**
Same as POST /api/books

**Example Request:**
```json
PUT /api/books/1
Content-Type: application/json

{
  "title": "The Great Gatsby (Updated)",
  "author": "F. Scott Fitzgerald",
  "genre": "Classic Fiction",
  "publication_year": 1925,
  "isbn": "978-0-7432-7356-5",
  "description": "Updated description..."
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "The Great Gatsby (Updated)",
    "author": "F. Scott Fitzgerald",
    "genre": "Classic Fiction",
    "publication_year": 1925,
    "isbn": "978-0-7432-7356-5",
    "description": "Updated description...",
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  },
  "message": "Book updated successfully"
}
```

**Error Responses:**
- 404: Book not found
- 400: Validation error
- 409: Duplicate ISBN

---

#### DELETE /api/books/:id

Delete a book.

**Path Parameters:**
- `id` (integer, required): Book ID

**Example Request:**
```
DELETE /api/books/1
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "The Great Gatsby",
    "author": "F. Scott Fitzgerald",
    "genre": "Fiction",
    "publication_year": 1925,
    "isbn": "978-0-7432-7356-5",
    "description": "A story of the fabulously wealthy Jay Gatsby...",
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  },
  "message": "Book deleted successfully"
}
```

**Error Response (404):**
```json
{
  "success": false,
  "error": {
    "message": "Book not found"
  }
}
```

---

## Error Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request (Validation Error) |
| 404 | Not Found |
| 409 | Conflict (Duplicate ISBN) |
| 500 | Internal Server Error |
| 503 | Service Unavailable (Database Error) |

## Rate Limiting

Currently, no rate limiting is implemented. In production, consider implementing rate limiting to prevent abuse.

## CORS

The API is configured to accept requests from:
- `http://localhost:3000` (development frontend)
- Configurable via `FRONTEND_URL` environment variable

## Database Schema

The API uses a PostgreSQL-compatible database (Yugabyte) with the following schema:

```sql
CREATE TABLE books (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  author VARCHAR(255) NOT NULL,
  genre VARCHAR(100),
  publication_year INTEGER,
  isbn VARCHAR(13) UNIQUE,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Example Usage

### Using curl

```bash
# Get all books
curl http://localhost:5000/api/books

# Search books
curl "http://localhost:5000/api/books?search=fiction"

# Get single book
curl http://localhost:5000/api/books/1

# Create book
curl -X POST http://localhost:5000/api/books \
  -H "Content-Type: application/json" \
  -d '{
    "title": "New Book",
    "author": "Author Name",
    "genre": "Fiction",
    "publication_year": 2023
  }'

# Update book
curl -X PUT http://localhost:5000/api/books/1 \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Book Title",
    "author": "Author Name"
  }'

# Delete book
curl -X DELETE http://localhost:5000/api/books/1
```

### Using JavaScript (fetch)

```javascript
// Get all books
const response = await fetch('http://localhost:5000/api/books');
const data = await response.json();

// Create book
const newBook = await fetch('http://localhost:5000/api/books', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    title: 'New Book',
    author: 'Author Name',
    genre: 'Fiction',
    publication_year: 2023
  })
});
```

## Testing

You can test the API using:
- **Postman**: Import the endpoints and test manually
- **curl**: Use the examples above
- **Frontend**: The Next.js application provides a complete UI for testing
- **Database**: Use the seed script to populate test data

## Support

For issues or questions:
1. Check the troubleshooting section in README.md
2. Verify your environment configuration
3. Check the server logs for detailed error messages
