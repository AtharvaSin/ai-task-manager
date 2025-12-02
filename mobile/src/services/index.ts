// API client
export { api } from './api';

// Auth service
export { authService } from './authService';
export type { User, AuthResponse, LoginInput, RegisterInput } from './authService';

// Task service
export { taskService } from './taskService';
export type { Task, CreateTaskInput, UpdateTaskInput } from './taskService';

// Meeting service
export { meetingService } from './meetingService';
export type { Meeting, CreateMeetingInput, UpdateMeetingInput } from './meetingService';

// Dashboard service
export { dashboardService } from './dashboardService';
export type { DashboardData, DashboardStats, AIBriefing } from './dashboardService';
