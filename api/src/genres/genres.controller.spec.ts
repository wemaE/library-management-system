import { Test, TestingModule } from '@nestjs/testing';
import { GenresController } from './genres.controller';
import { GenresService } from './genres.service';

describe('GenresController', () => {
  let controller: GenresController;
  let service: GenresService;

  const mockGenre = {
    id: 'genre-uuid-1',
    name: 'Classics',
    slug: 'classics',
    description: 'Timeless literature',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockGenresService = {
    create: jest.fn().mockResolvedValue(mockGenre),
    findAll: jest.fn().mockResolvedValue([mockGenre]),
    findOne: jest.fn().mockResolvedValue(mockGenre),
    update: jest.fn().mockResolvedValue(mockGenre),
    remove: jest.fn().mockResolvedValue(mockGenre),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [GenresController],
      providers: [
        {
          provide: GenresService,
          useValue: mockGenresService,
        },
      ],
    }).compile();

    controller = module.get<GenresController>(GenresController);
    service = module.get<GenresService>(GenresService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should create genre', async () => {
    const dto = { name: 'Classics', description: 'Timeless' };
    expect(await controller.create(dto)).toEqual(mockGenre);
    expect(service.create).toHaveBeenCalledWith(dto);
  });

  it('should return all genres', async () => {
    expect(await controller.findAll()).toEqual([mockGenre]);
    expect(service.findAll).toHaveBeenCalled();
  });

  it('should return one genre', async () => {
    expect(await controller.findOne('genre-uuid-1')).toEqual(mockGenre);
    expect(service.findOne).toHaveBeenCalledWith('genre-uuid-1');
  });

  it('should update genre', async () => {
    const dto = { name: 'Classics 2' };
    expect(await controller.update('genre-uuid-1', dto)).toEqual(mockGenre);
    expect(service.update).toHaveBeenCalledWith('genre-uuid-1', dto);
  });

  it('should remove genre', async () => {
    expect(await controller.remove('genre-uuid-1')).toEqual(mockGenre);
    expect(service.remove).toHaveBeenCalledWith('genre-uuid-1');
  });
});

