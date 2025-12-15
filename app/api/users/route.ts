// app/api/users/route.ts
import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';

export async function GET() {
  try {
    const usersSnapshot = await adminDb.collection('users').orderBy('createdAt', 'desc').get();

    const users = usersSnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        lineUserId: data.lineUserId || null,
        fullName: `${data.firstName || ''} ${data.lastName || ''}`.trim(),
        company: data.company || null,
        phoneNumber: data.phoneNumber || null,
        email: data.email || null,
        tier: data.tier || null,
        registerCode: data.registerCode || null,
        createdAt: data.createdAt?.toDate?.() || data.createdAt || null,
        updatedAt: data.updatedAt?.toDate?.() || data.updatedAt || null,
        status: data.status || 'PENDING',
        roles: data.roles || [],
        companies: data.companies || [],
      };
    });

    return NextResponse.json(users);
  } catch (error: any) {
    console.error('API /users ERROR:', error);
    return NextResponse.json(
      {
        error: 'ไม่สามารถดึงข้อมูลผู้ใช้ได้',
        details: error.message,
      },
      { status: 500 }
    );
  }
}