import { apiFetch } from './client';
import type { UserDto, UserStatisticsDto, UserAchievementDto, LeaderboardEntryDto, ActivityDto, LeaderboardPeriod } from './types';

export function getMe(): Promise<UserDto> {
  return apiFetch<UserDto>('/api/auth/me');
}

export function getMyStatistics(): Promise<UserStatisticsDto> {
  return apiFetch<UserStatisticsDto>('/api/user/me/statistics');
}

export function getMyAchievements(): Promise<UserAchievementDto[]> {
  return apiFetch<UserAchievementDto[]>('/api/user/me/achievements');
}

export function getLeaderboard(limit = 50, period: LeaderboardPeriod = 'all'): Promise<LeaderboardEntryDto[]> {
  return apiFetch<LeaderboardEntryDto[]>(`/api/user/leaderboard?limit=${limit}&period=${period}`);
}

export function getMyActivity(days = 365): Promise<ActivityDto> {
  return apiFetch<ActivityDto>(`/api/user/me/activity?days=${days}`);
}
