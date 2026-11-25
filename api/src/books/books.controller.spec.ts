import { Test, TestingModule } from '@nestjs/testing';
import { BooksController } from './books.controller';
import { BooksService } from './books.service';

describe('BooksController', () => {
  let controller: BooksController;
  let service: BooksService;

  const mockBook = {
    id: 'book-uuid-1',
    title: '1984',
    author: 'George Orwell',
    isbn: '9780451524935',
    totalCopies: 6,
    availableCopies: 6,
    genreId: 'genre-uuid-1',
  };

  const mockBooksService = {
    findAll: jest
      .fn()
      .mockResolvedValue({ data: [mockBook], meta: { total: 1 } }),
    findOne: jest.fn().mockResolvedValue(mockBook),
    create: jest.fn().mockResolvedValue(mockBook),
    update: jest.fn().mockResolvedValue(mockBook),
    remove: jest
      .fn()
      .mockResolvedValue({ message: 'Deleted', id: 'book-uuid-1' }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BooksController],
      providers: [
        {
          provide: BooksService,
          useValue: mockBooksService,
        },
      ],
    }).compile();

    controller = module.get<BooksController>(BooksController);
    service = module.get<BooksService>(BooksService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should find all books with query parameters', async () => {
    const query = { page: 1, limit: 10, search: 'Orwell' };
    const result = await controller.findAll(query);
    expect(result.data).toEqual([mockBook]);
    expect(service.findAll).toHaveBeenCalledWith(query);
  });

  it('should find one book', async () => {
    expect(await controller.findOne('book-uuid-1')).toEqual(mockBook);
    expect(service.findOne).toHaveBeenCalledWith('book-uuid-1');
  });

  it('should create book', async () => {
    const dto = {
      title: '1984',
      author: 'George Orwell',
      isbn: '9780451524935',
      totalCopies: 6,
      genreId: 1,
    };
    expect(await controller.create(dto)).toEqual(mockBook);
    expect(service.create).toHaveBeenCalledWith(dto);
  });

  it('should update book', async () => {
    const dto = { availableCopies: 5 };
    expect(await controller.update('book-uuid-1', dto)).toEqual(mockBook);
    expect(service.update).toHaveBeenCalledWith('book-uuid-1', dto);
  });

  it('should delete book', async () => {
    expect(await controller.remove('book-uuid-1')).toEqual({
      message: 'Deleted',
      id: 'book-uuid-1',
    });
    expect(service.remove).toHaveBeenCalledWith('book-uuid-1');
  });
});
