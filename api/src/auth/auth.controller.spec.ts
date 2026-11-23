import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { Role } from '@prisma/client';

describe('AuthController', () => {
  let controller: AuthController;
  let service: AuthService;

  const mockUserResponse = {
    id: 'user-uuid-1',
    email: 'test@example.com',
    name: 'Test User',
    role: Role.PATRON,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockLoginResponse = {
    access_token: 'mock.token',
    user: {
      id: 'user-uuid-1',
      email: 'test@example.com',
      name: 'Test User',
      role: Role.PATRON,
    },
  };

  const mockAuthService = {
    register: jest.fn().mockResolvedValue(mockUserResponse),
    login: jest.fn().mockResolvedValue(mockLoginResponse),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        ThrottlerModule.forRoot([
          {
            ttl: 60000,
            limit: 10,
          },
        ]),
      ],
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should register user', async () => {
    const dto = {
      email: 'test@example.com',
      name: 'Test User',
      password: 'password123',
    };
    expect(await controller.register(dto)).toEqual(mockUserResponse);
    expect(service.register).toHaveBeenCalledWith(dto);
  });

  it('should login user and return jwt token', async () => {
    const dto = {
      email: 'test@example.com',
      password: 'password123',
    };
    expect(await controller.login(dto)).toEqual(mockLoginResponse);
    expect(service.login).toHaveBeenCalledWith(dto);
  });
});

