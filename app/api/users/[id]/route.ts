// app/api/users/[id]/route.ts
import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const userId = params.id;

    if (!userId) {
      return NextResponse.json({ error: 'ID ผู้ใช้ไม่ถูกต้อง' }, { status: 400 });
    }

    const userDoc = await adminDb.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      return NextResponse.json({ error: 'ไม่พบผู้ใช้' }, { status: 404 });
    }

    const data = userDoc.data()!;
    const user = {
      id: userDoc.id,
      lineUserId: data.lineUserId || null,
      fullName: `${data.firstName || ''} ${data.lastName || ''}`.trim(),
      company: data.company || null,
      phoneNumber: data.phoneNumber || null,
      email: data.email || null,
      tier: data.tier || null,
      registerCode: data.registerCode || null,
      createdAt: data.createdAt?.toDate?.() || data.createdAt || null,
      updatedAt: data.updatedAt?.toDate?.() || data.updatedAt || null,
    };

    return NextResponse.json(user);
  } catch (error: any) {
    console.error('API /users/[id] ERROR:', error);
    return NextResponse.json(
      {
        error: 'เกิดข้อผิดพลาดในการดึงข้อมูลผู้ใช้',
        details: error.message,
      },
      { status: 500 }
    );
  }
}