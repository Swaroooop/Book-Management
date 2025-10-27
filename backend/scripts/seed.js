const { testConnection, initSchema } = require('../src/config/db');
const Book = require('../src/models/book');

// Sample books data
const sampleBooks = [
  {
    title: "To Kill a Mockingbird",
    author: "Harper Lee",
    genre: "Fiction",
    publication_year: 1960,
    isbn: "978-0-06-112008-4",
    description: "A gripping tale of racial injustice and childhood innocence in the American South."
  },
  {
    title: "1984",
    author: "George Orwell",
    genre: "Dystopian Fiction",
    publication_year: 1949,
    isbn: "978-0-452-28423-4",
    description: "A dystopian social science fiction novel about totalitarian control and surveillance."
  },
  {
    title: "Pride and Prejudice",
    author: "Jane Austen",
    genre: "Romance",
    publication_year: 1813,
    isbn: "978-0-14-143951-8",
    description: "A romantic novel about Elizabeth Bennet and Mr. Darcy in Georgian England."
  },
  {
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    genre: "Fiction",
    publication_year: 1925,
    isbn: "978-0-7432-7356-5",
    description: "A story of the fabulously wealthy Jay Gatsby and his love for Daisy Buchanan."
  },
  {
    title: "The Catcher in the Rye",
    author: "J.D. Salinger",
    genre: "Coming-of-age",
    publication_year: 1951,
    isbn: "978-0-316-76948-0",
    description: "A coming-of-age story about teenager Holden Caulfield in New York City."
  },
  {
    title: "Lord of the Flies",
    author: "William Golding",
    genre: "Allegory",
    publication_year: 1954,
    isbn: "978-0-571-05686-5",
    description: "A story about British boys stranded on an uninhabited island and their disastrous attempt to govern themselves."
  },
  {
    title: "The Hobbit",
    author: "J.R.R. Tolkien",
    genre: "Fantasy",
    publication_year: 1937,
    isbn: "978-0-547-92822-7",
    description: "A fantasy novel about the adventures of Bilbo Baggins, a hobbit who goes on an unexpected journey."
  },
  {
    title: "Harry Potter and the Philosopher's Stone",
    author: "J.K. Rowling",
    genre: "Fantasy",
    publication_year: 1997,
    isbn: "978-0-7475-3269-9",
    description: "The first book in the Harry Potter series about a young wizard's adventures at Hogwarts."
  },
  {
    title: "The Chronicles of Narnia: The Lion, the Witch and the Wardrobe",
    author: "C.S. Lewis",
    genre: "Fantasy",
    publication_year: 1950,
    isbn: "978-0-06-447104-6",
    description: "A fantasy novel about four children who discover the magical world of Narnia."
  },
  {
    title: "The Da Vinci Code",
    author: "Dan Brown",
    genre: "Mystery Thriller",
    publication_year: 2003,
    isbn: "978-0-307-26520-2",
    description: "A mystery thriller novel about a symbologist who becomes involved in a conspiracy."
  },
  {
    title: "The Alchemist",
    author: "Paulo Coelho",
    genre: "Philosophical Fiction",
    publication_year: 1988,
    isbn: "978-0-06-112241-5",
    description: "A philosophical novel about a young Andalusian shepherd who travels from Spain to Egypt in search of treasure."
  },
  {
    title: "The Kite Runner",
    author: "Khaled Hosseini",
    genre: "Historical Fiction",
    publication_year: 2003,
    isbn: "978-1-59448-000-3",
    description: "A story about the friendship between two boys in Afghanistan and how their lives are affected by historical events."
  },
  {
    title: "The Book Thief",
    author: "Markus Zusak",
    genre: "Historical Fiction",
    publication_year: 2005,
    isbn: "978-0-375-84220-7",
    description: "A story about a young girl in Nazi Germany who steals books and shares them with others."
  },
  {
    title: "The Handmaid's Tale",
    author: "Margaret Atwood",
    genre: "Dystopian Fiction",
    publication_year: 1985,
    isbn: "978-0-385-49081-8",
    description: "A dystopian novel about a totalitarian society where women are subjugated and used for reproduction."
  },
  {
    title: "The Road",
    author: "Cormac McCarthy",
    genre: "Post-apocalyptic Fiction",
    publication_year: 2006,
    isbn: "978-0-307-26543-1",
    description: "A post-apocalyptic novel about a father and son's journey through a devastated landscape."
  },
  {
    title: "The Girl with the Dragon Tattoo",
    author: "Stieg Larsson",
    genre: "Crime Thriller",
    publication_year: 2005,
    isbn: "978-0-307-26975-0",
    description: "A crime thriller about a journalist and a hacker who investigate a decades-old disappearance."
  },
  {
    title: "The Hunger Games",
    author: "Suzanne Collins",
    genre: "Dystopian Fiction",
    publication_year: 2008,
    isbn: "978-0-439-02348-1",
    description: "A dystopian novel about a televised fight to the death in a post-apocalyptic world."
  },
  {
    title: "The Fault in Our Stars",
    author: "John Green",
    genre: "Young Adult Fiction",
    publication_year: 2012,
    isbn: "978-0-525-47881-2",
    description: "A young adult novel about two teenagers who meet in a cancer support group and fall in love."
  },
  {
    title: "Gone Girl",
    author: "Gillian Flynn",
    genre: "Psychological Thriller",
    publication_year: 2012,
    isbn: "978-0-307-58836-4",
    description: "A psychological thriller about a man whose wife disappears and the suspicion that falls on him."
  },
  {
    title: "The Martian",
    author: "Andy Weir",
    genre: "Science Fiction",
    publication_year: 2011,
    isbn: "978-0-8041-3902-1",
    description: "A science fiction novel about an astronaut who is stranded on Mars and must find a way to survive."
  }
];

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');
    
    // Test database connection (this will create the database if needed)
    const dbConnected = await testConnection();
    if (!dbConnected) {
      console.error('❌ Failed to connect to database');
      process.exit(1);
    }

    // Initialize schema
    await initSchema();

    // Check if books already exist
    const existingBooks = await Book.findAll();
    if (existingBooks.length > 0) {
      console.log(`📚 Database already contains ${existingBooks.length} books. Skipping seed.`);
      console.log('💡 To reseed, delete all books first or use a fresh database.');
      return;
    }

    // Insert sample books
    console.log(`📖 Inserting ${sampleBooks.length} sample books...`);
    
    for (const bookData of sampleBooks) {
      try {
        await Book.create(bookData);
        console.log(`✅ Added: ${bookData.title} by ${bookData.author}`);
      } catch (error) {
        console.error(`❌ Failed to add ${bookData.title}:`, error.message);
      }
    }

    // Verify insertion
    const finalCount = await Book.findAll();
    console.log(`🎉 Seeding completed! Database now contains ${finalCount.length} books.`);
    
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  }
};

// Run seeding if this file is executed directly
if (require.main === module) {
  seedDatabase().then(() => {
    console.log('✨ Seeding process finished');
    process.exit(0);
  });
}

module.exports = { seedDatabase, sampleBooks };
