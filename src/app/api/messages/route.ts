import { NextResponse } from 'next/server';
import { dbConnect } from '@/lib/mongodb';

const mockMessages = [
  {
    _id: 'msg1',
    senderId: 'user-rec-1', // Recruiter
    receiverId: 'user-cand-1', // Candidate
    content: 'Hi Jane, we would love to schedule a technical screening next week.',
    read: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
  },
  {
    _id: 'msg2',
    senderId: 'user-cand-1',
    receiverId: 'user-rec-1',
    content: 'Hi! That sounds great. I am free on Tuesday and Thursday afternoons.',
    read: false,
    createdAt: new Date().toISOString(),
  },
];

export async function GET() {
  try {
    await dbConnect();
    return NextResponse.json({ success: true, messages: mockMessages });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: 'Failed to retrieve messages thread.', details: (error instanceof Error ? error.message : String(error)) },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    const { receiverId, content } = body;

    if (!receiverId || !content) {
      return NextResponse.json(
        { error: 'Recipient ID and message content are required.' },
        { status: 400 }
      );
    }

    const newMessage = {
      _id: `msg-${Date.now()}`,
      senderId: 'user-cand-1', // Mock sender context
      receiverId,
      content,
      read: false,
      createdAt: new Date().toISOString(),
    };

    return NextResponse.json(
      { success: true, message: 'Message sent successfully.', data: newMessage },
      { status: 201 }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      { error: 'Failed to send message.', details: (error instanceof Error ? error.message : String(error)) },
      { status: 500 }
    );
  }
}
