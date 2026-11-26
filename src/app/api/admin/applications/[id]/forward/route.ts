import { NextRequest } from 'next/server';
import { dbConnect } from '@/lib/mongodb';
import { ApplicationService } from '@/services/application.service';
import { apiResponse, apiError } from '@/lib/api-response';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    await dbConnect();
    const { id } = await context.params;
    const application = await ApplicationService.forwardToRecruiter(id);

    return apiResponse({
      message: 'Application forwarded to recruiter successfully.',
      data: application,
    });
  } catch (error: unknown) {
    return apiError((error instanceof Error ? error.message : String(error)) || 'Failed to forward application.', 400);
  }
}
