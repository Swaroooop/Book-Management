# ProMatre — Your simple Book Manager

Welcome — this repo is a small, practical book manager app. It has a helpful backend API (Express), a friendly Next.js frontend, and JWT-based authentication so people can sign up, log in, and manage books.

This README gives a short and friendly guide to get you up and running locally, plus a few troubleshooting tips.

## 🚀 Features

- **Complete CRUD Operations**: Create, read, update, and delete books
- **Modern UI**: Clean, responsive interface built with Next.js and CSS Modules
- **Real-time Database**: Yugabyte (PostgreSQL-compatible) for reliable data storage
- **Search & Filter**: Find books by title, author, genre, or description
- **Book Details**: Comprehensive book information pages
- **Form Validation**: Client and server-side validation
- **Error Handling**: Graceful error handling with user feedback
- **Responsive Design**: Works on desktop, tablet, and mobile devices

## Architecture

- **Backend**: Express.js API with RESTful endpoints and JWT authentication
- **Database**: Yugabyte (PostgreSQL-compatible) or a Postgres-compatible DB
- **Frontend**: Next.js (App Router)
- **Styling**: global CSS utilities (in `src/app/globals.css`)
- **API client**: Axios (`frontend/src/lib/api.js`) — sends Authorization: Bearer <token> when logged in

## What you need

- Node.js (v18+ recommended)
- Docker & Docker Compose (for the Yugabyte DB, optional if you use a local Postgres)
- Git (or just download the zip)

## 🛠️ Installation & Setup

Quick start (recommended)

1) Clone the repo:

```bash
git clone <repo-url> promatre
cd promatre
```

2) Start the DB (in a new terminal) — or skip if you already have Postgres/Yugabyte running:

```bash
cd backend
docker-compose up -d
# give the DB 30–60 seconds to become healthy
```

3) Backend: install, init DB, and run

```powershell
cd backend
npm install
copy env.example .env
# edit .env and set JWT_SECRET
npm run setup-db
npm run seed    # optional
npm run dev
```

4) Frontend: install and run

```powershell
cd frontend
npm install
# set NEXT_PUBLIC_API_URL in .env.local to your backend (e.g. http://localhost:5001)
npm run dev
```

If Next warns that port 3000 is in use it will show another port (for example http://localhost:3001) — open that exact address in your browser.

### Frontend setup

1. Install and start:

```powershell
cd frontend
npm install
# ensure .env.local contains NEXT_PUBLIC_API_URL pointing to backend (e.g. http://localhost:5001)
npm run dev
```

2. If port 3000 is busy, Next will try another port (the terminal prints the URL). Open the exact Local URL shown by Next (for example `http://localhost:3001`).

3. The frontend uses localStorage key `auth_token` for JWTs; login/register stores the token and subsequent API calls include it in Authorization header.

## What the app creates for you

When you start the backend it will create two simple tables for you if they don't exist:
- `users` — stores username, email (normalized), and password_hash
- `books` — stores title, author, ISBN, description, timestamps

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

## API (summary)

Auth:
- `POST /api/auth/register` — register new user (returns { user, token })
- `POST /api/auth/login` — login (returns { user, token })

Books:
- `GET /api/books` — public read
- `GET /api/books/:id` — public read
- `POST /api/books` — protected (requires bearer token)
- `PUT /api/books/:id` — protected
- `DELETE /api/books/:id` — protected

Health:
- `GET /health`

For detailed API documentation, see [API_DOCS.md](API_DOCS.md)

## How to use

From the UI you can:
- Browse books on the home page
- Click a book to view details
- Add, edit, or delete books (signed-in users only)

To create an account: go to /register, sign up, and you will be logged in automatically. The token is stored in localStorage and used for protected requests.

## Configuration

Backend `.env` (important entries):

```
DB_HOST=localhost
DB_PORT=5433
DB_NAME=book_management
DB_USER=yugabyte
DB_PASSWORD=yugabyte
PORT=5001
JWT_SECRET=your_jwt_secret_here
FRONTEND_URL=http://localhost:3000
```

Frontend `.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:5001
```

## 🧪 Testing

The application includes comprehensive manual testing scenarios:

### Backend Testing

1. **API Endpoints**: Test all CRUD operations
2. **Validation**: Test input validation and error handling
3. **Database**: Verify data persistence and relationships

### Frontend Testing

1. **User Interface**: Test all UI components and interactions
2. **Form Validation**: Test client-side validation
3. **Error Handling**: Test error states and user feedback
4. **Responsive Design**: Test on different screen sizes

## Trouble? Start here

- Styles missing / looks like plain HTML: Next dev may have moved from 3000 to another port (if 3000 was busy). Open whatever Local URL the terminal printed (e.g. http://localhost:3001).
- Can't reach backend / CORS errors: make sure `NEXT_PUBLIC_API_URL` (frontend) and `FRONTEND_URL` (backend) point to the correct origins and that the backend CORS middleware allows that origin.
- Port in use (EADDRINUSE): either stop the process using that port or change `PORT` in `backend/.env`.

If you want, I can add a tiny script to bring everything up automatically (PowerShell or a Makefile).

## 📁 Project Structure

```
book-management-app/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js           # Database connection
│   │   ├── models/
│   │   │   └── book.js         # Book data model
│   │   ├── routes/
│   │   │   └── books.js        # API routes
│   │   ├── middleware/
│   │   │   └── errorHandler.js # Error handling
│   │   └── server.js           # Express server
│   ├── scripts/
│   │   └── seed.js             # Database seeding
│   ├── docker-compose.yml      # Yugabyte setup
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.js         # Home page
│   │   │   ├── books/
│   │   │   │   └── [id]/
│   │   │   │       ├── page.js # Book detail
│   │   │   │       └── edit/
│   │   │   │           └── page.js # Edit book
│   │   │   ├── layout.js       # Root layout
│   │   │   └── globals.css     # Global styles
│   │   ├── components/
│   │   │   ├── Layout.js       # Main layout
│   │   │   ├── BookList.js     # Book list component
│   │   │   ├── BookCard.js     # Book card component
│   │   │   ├── AddBookForm.js  # Add book form
│   │   │   └── EditBookForm.js # Edit book form
│   │   └── lib/
│   │       └── api.js          # API client
│   └── package.json
└── README.md
```

## Deployment notes

Backend: use a process manager (PM2) or containerization. Set `JWT_SECRET` and secure DB credentials.

Frontend: build with `npm run build` and deploy to Vercel or static host; set production API URL.


## Contributing

If you'd like to improve this project: fork, make a small change, and open a PR. Small, focused PRs with tests are easiest to review.

License: MIT

Thanks to the open-source libraries used here — especially Express and Next.js.
