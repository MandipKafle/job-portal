import { NextResponse } from 'next/server';

export interface ApiResponseOptions {
  success?: boolean;
  message?: string;
  data?: any;
  error?: string;
  details?: any;
  status?: number;
}

export function apiResponse({
  success = true,
  message,
  data,
  error,
  details,
  status = 200,
}: ApiResponseOptions) {
  const body: any = { success };
  if (message !== undefined) body.message = message;
  if (data !== undefined) body.data = data;
  if (error !== undefined) body.error = error;
  if (details !== undefined) body.details = details;

  return NextResponse.json(body, { status });
}

export function apiError(message: string, status: number = 500, details?: any) {
  return apiResponse({
    success: false,
    error: message,
    details,
    status,
  });
}
