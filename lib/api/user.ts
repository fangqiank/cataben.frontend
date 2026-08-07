import { apiFetch } from './client';
import type { UserDto } from './types';

export function getMe(): Promise<UserDto> {
  return apiFetch<UserDto>('/api/auth/me');
}
