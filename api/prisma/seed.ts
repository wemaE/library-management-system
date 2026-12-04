import { PrismaClient, Role } from '@prisma/client';

const prisma = new PrismaClient();

interface GenreSeed {
  name: string;
  slug: string;
  description: string;
}

interface BookSeed {
  title: string;
  isbn: string;
  author: string;
  description: string;
  summary: string;
  publishedYear: number;
  totalCopies: number;
  availableCopies: number;
  coverImage?: string;
  genreName: string;
}

interface UserSeed {
  email: string;
  name: string;
  password: string;
  role: Role;
}

interface ReviewSeed {
  userEmail: string;
  bookIsbn: string;
  rating: number;
  comment: string;
}

const genres: GenreSeed[] = [
  {
    name: 'Fiction & Classics',
    slug: 'fiction-classics',
    description: 'Literary fiction, timeless classics, and world literature.',
  },
  {
    name: 'Science Fiction & Fantasy',
    slug: 'science-fiction-fantasy',
    description:
      'Speculative fiction, futuristic worlds, space exploration, and epic fantasy.',
  },
  {
    name: 'Mystery & Thriller',
    slug: 'mystery-thriller',
    description:
      'Suspense, detective crime investigations, and psychological thrillers.',
  },
  {
    name: 'Technology & Computer Science',
    slug: 'technology-computer-science',
    description:
      'Software engineering, system architecture, database design, and best practices.',
  },
];

const books: BookSeed[] = [
  // Fiction & Classics
  {
    title: 'To Kill a Mockingbird',
    isbn: '9780061120084',
    author: 'Harper Lee',
    description:
      'A gripping, heart-wrenching story of racial injustice and the loss of innocence in the American South.',
    summary:
      'A gripping, heart-wrenching story of racial injustice and the loss of innocence in the American South.',
    publishedYear: 1960,
    totalCopies: 4,
    availableCopies: 4,
    genreName: 'Fiction & Classics',
  },
  {
    title: '1984',
    isbn: '9780451524935',
    author: 'George Orwell',
    description:
      'A dystopian social science fiction novel examining the dangers of totalitarianism, surveillance, and repression.',
    summary:
      'A dystopian social science fiction novel examining the dangers of totalitarianism, surveillance, and repression.',
    publishedYear: 1949,
    totalCopies: 6,
    availableCopies: 6,
    genreName: 'Fiction & Classics',
  },
  {
    title: 'The Great Gatsby',
    isbn: '9780743273565',
    author: 'F. Scott Fitzgerald',
    description:
      'A critique of the American Dream set in the prosperous Long Island of 1922.',
    summary:
      'A critique of the American Dream set in the prosperous Long Island of 1922.',
    publishedYear: 1925,
    totalCopies: 3,
    availableCopies: 3,
    genreName: 'Fiction & Classics',
  },
  {
    title: 'Pride and Prejudice',
    isbn: '9780141439518',
    author: 'Jane Austen',
    description:
      'A romantic novel of manners depicting character development, society, and relationships in early 19th-century England.',
    summary:
      'A romantic novel of manners depicting character development, society, and relationships in early 19th-century England.',
    publishedYear: 1813,
    totalCopies: 5,
    availableCopies: 5,
    genreName: 'Fiction & Classics',
  },

  // Science Fiction & Fantasy
  {
    title: 'Dune',
    isbn: '9780441172719',
    author: 'Frank Herbert',
    description:
      'The epic saga of Paul Atreides amidst politics, religion, ecology, and technology on the desert planet Arrakis.',
    summary:
      'The epic saga of Paul Atreides amidst politics, religion, ecology, and technology on the desert planet Arrakis.',
    publishedYear: 1965,
    totalCopies: 5,
    availableCopies: 5,
    genreName: 'Science Fiction & Fantasy',
  },
  {
    title: 'Foundation',
    isbn: '9780553293357',
    author: 'Isaac Asimov',
    description:
      'The story of psychohistorian Hari Seldon and his effort to preserve civilization through the Galactic Empire collapse.',
    summary:
      'The story of psychohistorian Hari Seldon and his effort to preserve civilization through the Galactic Empire collapse.',
    publishedYear: 1951,
    totalCopies: 3,
    availableCopies: 3,
    genreName: 'Science Fiction & Fantasy',
  },
  {
    title: 'Neuromancer',
    isbn: '9780441569595',
    author: 'William Gibson',
    description:
      'The seminal cyberpunk novel following washed-up computer hacker Case on an audacious virtual reality heist.',
    summary:
      'The seminal cyberpunk novel following washed-up computer hacker Case on an audacious virtual reality heist.',
    publishedYear: 1984,
    totalCopies: 4,
    availableCopies: 4,
    genreName: 'Science Fiction & Fantasy',
  },
  {
    title: 'The Hobbit',
    isbn: '9780547928227',
    author: 'J.R.R. Tolkien',
    description:
      'The adventurous journey of hobbit Bilbo Baggins to win a share of the treasure guarded by the dragon Smaug.',
    summary:
      'The adventurous journey of hobbit Bilbo Baggins to win a share of the treasure guarded by the dragon Smaug.',
    publishedYear: 1937,
    totalCopies: 7,
    availableCopies: 7,
    genreName: 'Science Fiction & Fantasy',
  },

  // Mystery & Thriller
  {
    title: 'The Hound of the Baskervilles',
    isbn: '9780140437867',
    author: 'Arthur Conan Doyle',
    description:
      'Sherlock Holmes and Dr. Watson investigate the legendary curse of a demonic hound haunting Dartmoor.',
    summary:
      'Sherlock Holmes and Dr. Watson investigate the legendary curse of a demonic hound haunting Dartmoor.',
    publishedYear: 1902,
    totalCopies: 3,
    availableCopies: 3,
    genreName: 'Mystery & Thriller',
  },
  {
    title: 'And Then There Were None',
    isbn: '9780062073488',
    author: 'Agatha Christie',
    description:
      'Ten strangers lured to an isolated island off the Devon coast are murdered one by one according to a nursery rhyme.',
    summary:
      'Ten strangers lured to an isolated island off the Devon coast are murdered one by one according to a nursery rhyme.',
    publishedYear: 1939,
    totalCopies: 5,
    availableCopies: 5,
    genreName: 'Mystery & Thriller',
  },
  {
    title: 'The Girl with the Dragon Tattoo',
    isbn: '9780307454546',
    author: 'Stieg Larsson',
    description:
      'Investigative journalist Mikael Blomkvist and hacker Lisbeth Salander uncover a dark family conspiracy.',
    summary:
      'Investigative journalist Mikael Blomkvist and hacker Lisbeth Salander uncover a dark family conspiracy.',
    publishedYear: 2005,
    totalCopies: 4,
    availableCopies: 4,
    genreName: 'Mystery & Thriller',
  },
  {
    title: 'Gone Girl',
    isbn: '9780307588371',
    author: 'Gillian Flynn',
    description:
      'A psychological thriller dissecting the dark secrets and media circus surrounding a woman sudden disappearance.',
    summary:
      'A psychological thriller dissecting the dark secrets and media circus surrounding a woman sudden disappearance.',
    publishedYear: 2012,
    totalCopies: 3,
    availableCopies: 3,
    genreName: 'Mystery & Thriller',
  },

  // Technology & Computer Science
  {
    title: 'Clean Code: A Handbook of Agile Software Craftsmanship',
    isbn: '9780132350884',
    author: 'Robert C. Martin',
    description:
      'A foundational handbook on writing clean, readable, maintainable, and refactorable software.',
    summary:
      'A foundational handbook on writing clean, readable, maintainable, and refactorable software.',
    publishedYear: 2008,
    totalCopies: 6,
    availableCopies: 6,
    genreName: 'Technology & Computer Science',
  },
  {
    title: 'Designing Data-Intensive Applications',
    isbn: '9781449373320',
    author: 'Martin Kleppmann',
    description:
      'Comprehensive guide to the principles, trade-offs, and architectures of reliable, scalable, and maintainable systems.',
    summary:
      'Comprehensive guide to the principles, trade-offs, and architectures of reliable, scalable, and maintainable systems.',
    publishedYear: 2017,
    totalCopies: 8,
    availableCopies: 8,
    genreName: 'Technology & Computer Science',
  },
  {
    title: 'Refactoring: Improving the Design of Existing Code',
    isbn: '9780134757599',
    author: 'Martin Fowler',
    description:
      'In-depth catalog of refactoring techniques to improve software architecture without changing observable behavior.',
    summary:
      'In-depth catalog of refactoring techniques to improve software architecture without changing observable behavior.',
    publishedYear: 2018,
    totalCopies: 4,
    availableCopies: 4,
    genreName: 'Technology & Computer Science',
  },
  {
    title: 'The Pragmatic Programmer: Your Journey To Mastery',
    isbn: '9780135957059',
    author: 'David Thomas, Andrew Hunt',
    description:
      'Classic practical advice on software craftsmanship, career development, and problem solving.',
    summary:
      'Classic practical advice on software craftsmanship, career development, and problem solving.',
    publishedYear: 2019,
    totalCopies: 5,
    availableCopies: 5,
    genreName: 'Technology & Computer Science',
  },
];

const users: UserSeed[] = [
  {
    email: 'sarah.librarian@library.org',
    name: 'Sarah Jenkins',
    password: '$2b$10$ep5w.placeholder.librarian.hash',
    role: Role.LIBRARIAN,
  },
  {
    email: 'alex.patron@example.com',
    name: 'Alex Chen',
    password: '$2b$10$ep5w.placeholder.patron.hash.alex',
    role: Role.PATRON,
  },
  {
    email: 'elena.patron@example.com',
    name: 'Elena Rostova',
    password: '$2b$10$ep5w.placeholder.patron.hash.elena',
    role: Role.PATRON,
  },
];

const reviews: ReviewSeed[] = [
  {
    userEmail: 'alex.patron@example.com',
    bookIsbn: '9780132350884', // Clean Code
    rating: 5,
    comment:
      'Essential principles for every practicing engineer. Greatly improved our code review standards.',
  },
  {
    userEmail: 'elena.patron@example.com',
    bookIsbn: '9780441172719', // Dune
    rating: 5,
    comment:
      'A magnificent masterpiece of world-building, ecological balance, and geopolitical intrigue.',
  },
  {
    userEmail: 'alex.patron@example.com',
    bookIsbn: '9780451524935', // 1984
    rating: 4,
    comment:
      'Deeply thought-provoking and eerily prescient. A classic that remains essential reading.',
  },
];

export async function main() {
  console.log('--- Starting idempotent database seed ---');

  // 1. Seed Genres (Upsert by unique name)
  const genreMap = new Map<string, string>();
  for (const genreData of genres) {
    const genre = await prisma.genre.upsert({
      where: { name: genreData.name },
      update: {
        slug: genreData.slug,
        description: genreData.description,
      },
      create: {
        name: genreData.name,
        slug: genreData.slug,
        description: genreData.description,
      },
    });
    genreMap.set(genre.name, genre.id);
    console.log(`[Genre] Upserted: "${genre.name}" (${genre.id})`);
  }

  // 2. Seed Books (Upsert by unique isbn)
  const bookMap = new Map<string, string>();
  for (const bookData of books) {
    const genreId = genreMap.get(bookData.genreName);
    if (!genreId) {
      throw new Error(
        `Genre not found for book: "${bookData.title}" (${bookData.genreName})`,
      );
    }

    const book = await prisma.book.upsert({
      where: { isbn: bookData.isbn },
      update: {
        title: bookData.title,
        author: bookData.author,
        description: bookData.description,
        summary: bookData.summary,
        publishedYear: bookData.publishedYear,
        totalCopies: bookData.totalCopies,
        availableCopies: bookData.availableCopies,
        coverImage: bookData.coverImage,
        genreId: genreId,
      },
      create: {
        title: bookData.title,
        isbn: bookData.isbn,
        author: bookData.author,
        description: bookData.description,
        summary: bookData.summary,
        publishedYear: bookData.publishedYear,
        totalCopies: bookData.totalCopies,
        availableCopies: bookData.availableCopies,
        coverImage: bookData.coverImage,
        genreId: genreId,
      },
    });
    bookMap.set(book.isbn, book.id);
    console.log(`[Book] Upserted: "${book.title}" (ISBN: ${book.isbn})`);
  }

  // 3. Seed Users (Upsert by unique email)
  const userMap = new Map<string, string>();
  for (const userData of users) {
    const user = await prisma.user.upsert({
      where: { email: userData.email },
      update: {
        name: userData.name,
        password: userData.password,
        role: userData.role,
      },
      create: {
        email: userData.email,
        name: userData.name,
        password: userData.password,
        role: userData.role,
      },
    });
    userMap.set(user.email, user.id);
    console.log(
      `[User] Upserted: "${user.name}" <${user.email}> (${user.role})`,
    );
  }

  // 4. Seed Reviews (Validate rating 1-5, Upsert by composite unique [bookId, userId])
  for (const reviewData of reviews) {
    if (reviewData.rating < 1 || reviewData.rating > 5) {
      throw new Error(
        `Invalid rating ${reviewData.rating} for review by ${reviewData.userEmail}. Must be between 1 and 5.`,
      );
    }

    const userId = userMap.get(reviewData.userEmail);
    const bookId = bookMap.get(reviewData.bookIsbn);

    if (!userId || !bookId) {
      throw new Error(
        `Missing user or book reference for review: ${reviewData.userEmail} -> ${reviewData.bookIsbn}`,
      );
    }

    const review = await prisma.review.upsert({
      where: {
        bookId_userId: {
          bookId,
          userId,
        },
      },
      update: {
        rating: reviewData.rating,
        comment: reviewData.comment,
      },
      create: {
        bookId,
        userId,
        rating: reviewData.rating,
        comment: reviewData.comment,
      },
    });
    console.log(
      `[Review] Upserted: User ${review.userId} on Book ${review.bookId} (Rating: ${review.rating}/5)`,
    );
  }

  // 5. Seed Study Spaces (Upsert by unique name)
  const studySpaces = [
    { name: 'Quiet Study Room A', capacity: 4, location: '2nd Floor East' },
    { name: 'Collaborative Pod B', capacity: 6, location: '1st Floor Commons' },
    { name: 'Media Lab C', capacity: 8, location: '3rd Floor North' },
    { name: 'Reading Lounge D', capacity: 12, location: 'Ground Floor West' },
  ];

  for (const spaceData of studySpaces) {
    const space = await prisma.space.upsert({
      where: { name: spaceData.name },
      update: {
        capacity: spaceData.capacity,
        location: spaceData.location,
      },
      create: spaceData,
    });
    console.log(`[Space] Upserted: "${space.name}" (Capacity: ${space.capacity})`);
  }

  console.log('--- Database seeding completed successfully ---');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
