/**
 * This file contains API endpoints and URL patterns for the application.
 */

// Base API endpoint from environment variable or fallback
export const API_END_POINT = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api/v1";

// Resource-specific endpoints
export const USER_API_END_POINT = `${API_END_POINT}/user`;
export const JOB_API_END_POINT = `${API_END_POINT}/job`;
export const APPLICATION_API_END_POINT = `${API_END_POINT}/application`;
export const COMPANY_API_END_POINT = `${API_END_POINT}/company`;
export const BOOKMARK_API_END_POINT = `${API_END_POINT}/bookmark`;

// Django API endpoint for direct access (when needed)
export const DJANGO_API_END_POINT = "http://localhost:5000/api";