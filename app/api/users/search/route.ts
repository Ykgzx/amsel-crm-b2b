// app/api/users/search/route.ts
import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const query = searchParams.get('q')?.trim().toLowerCase() || '';
    const statusFilter = searchParams.get('status') || '';
    const page = Number(searchParams.get('page') || 1);
    const limit = Number(searchParams.get('limit') || 10);

    // ดึงข้อมูลทั้งหมดแล้ว filter ฝั่ง server (หลีกเลี่ยง composite index)
    const snapshot = await adminDb.collection('users').get();
    
    let users = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        lineUserId: data.lineUserId || null,
        firstName: data.firstName || '',
        lastName: data.lastName || '',
        fullName: `${data.firstName || ''} ${data.lastName || ''}`.trim(),
        pharmacy: data.pharmacy || null,
        pharmacyId: data.pharmacyId || null,
        phoneNumber: data.phoneNumber || null,
        email: data.email || null,
        tier: data.tier || null,
        registerCode: data.registerCode || null,
        createdAt: data.createdAt?.toDate?.() || data.createdAt || null,
        updatedAt: data.updatedAt?.toDate?.() || data.updatedAt || null,
        status: data.status || 'PENDING',
        roles: data.roles || [],
      };
    });

    // Filter by status (ฝั่ง server)
    if (statusFilter && statusFilter !== 'All') {
      users = users.filter((user) => user.status === statusFilter.toUpperCase());
    }

    // Sort by createdAt desc
    users.sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });

    // Filter by search query
    if (query) {
      users = users.filter((user) => {
        const searchFields = [
          user.firstName,
          user.lastName,
          user.email,
          user.phoneNumber,
          user.registerCode,
          user.lineUserId,
          user.pharmacy,
        ].filter(Boolean).map(f => f?.toLowerCase());
        
        return searchFields.some(field => field?.includes(query));
      });
    }

    const total = users.length;
    const skip = (page - 1) * limit;
    const paginatedUsers = users.slice(skip, skip + limit);

    return NextResponse.json({
      data: paginatedUsers,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error('API /users/search ERROR:', error);
    return NextResponse.json(
      { error: 'ไม่สามารถค้นหาผู้ใช้ได้', details: error.message },
      { status: 500 }
    );
  }
}