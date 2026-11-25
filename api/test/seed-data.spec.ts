import { readFileSync } from 'fs';
import * as path from 'path';

describe('Seed Data & Catalog Verification', () => {
  const seedFilePath = path.join(__dirname, '../prisma/seed.ts');
  const seedFileContent = readFileSync(seedFilePath, 'utf-8');

  it('should include at least 4 genres', () => {
    const genreMatches =
      seedFileContent.match(/name:\s*['"]([^'"]+)['"]/g) || [];
    expect(genreMatches.length).toBeGreaterThanOrEqual(4);
  });

  it('should include at least 15 books with valid ISBN-13 format', () => {
    const isbnMatches = [
      ...seedFileContent.matchAll(/isbn:\s*['"](\d{13})['"]/g),
    ];
    expect(isbnMatches.length).toBeGreaterThanOrEqual(15);

    // Verify all ISBN-13s are unique
    const isbns = isbnMatches.map((m) => m[1]);
    const uniqueIsbns = new Set(isbns);
    expect(uniqueIsbns.size).toBe(isbns.length);
  });

  it('should enforce rating bounds between 1 and 5 in seed logic', () => {
    expect(seedFileContent).toContain(
      'reviewData.rating < 1 || reviewData.rating > 5',
    );
  });

  it('should use idempotent upserts for Genre, Book, User, and Review', () => {
    expect(seedFileContent).toContain('prisma.genre.upsert');
    expect(seedFileContent).toContain('prisma.book.upsert');
    expect(seedFileContent).toContain('prisma.user.upsert');
    expect(seedFileContent).toContain('prisma.review.upsert');
  });

  it('should populate required schema fields including slug, password, description, and totalCopies', () => {
    expect(seedFileContent).toContain('slug:');
    expect(seedFileContent).toContain('password:');
    expect(seedFileContent).toContain('description:');
    expect(seedFileContent).toContain('totalCopies:');
  });
});
