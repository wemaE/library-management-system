import { UnauthorizedException } from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard';

describe('JwtAuthGuard', () => {
  let guard: JwtAuthGuard;

  beforeEach(() => {
    guard = new JwtAuthGuard();
  });

  it('should return user if authentication succeeded', () => {
    const user = { id: 'user-1', email: 'test@example.com', role: 'PATRON' };
    const result = guard.handleRequest(null, user, null);
    expect(result).toEqual(user);
  });

  it('should throw UnauthorizedException if user is not present', () => {
    expect(() => guard.handleRequest(null, null, null)).toThrow(
      UnauthorizedException,
    );
  });

  it('should throw error if error occurred during auth', () => {
    const customError = new Error('Token expired');
    expect(() => guard.handleRequest(customError, null, null)).toThrow(
      customError,
    );
  });
});

