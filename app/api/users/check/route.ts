// app/api/users/check/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';

export async function GET(request: NextRequest) {
  try {
    // ------------------------------
    // 1) อ่าน LINE Access Token จาก Header
    // ------------------------------
    const authHeader = request.headers.get("authorization");

    if (!authHeader) {
      return NextResponse.json(
        { error: "กรุณาส่ง Authorization header: Bearer <accessToken>" },
        { status: 400 }
      );
    }

    const accessToken = authHeader.replace("Bearer ", "").trim();

    if (!accessToken) {
      return NextResponse.json(
        { error: "Access Token ไม่มีหรือรูปแบบไม่ถูกต้อง" },
        { status: 400 }
      );
    }

    // ------------------------------
    // 2) ใช้ Access Token ดึงข้อมูลจาก LINE API
    // ------------------------------
    const profileResponse = await fetch("https://api.line.me/v2/profile", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!profileResponse.ok) {
      return NextResponse.json(
        { error: "Access Token ไม่ถูกต้องหรือหมดอายุ" },
        { status: 401 }
      );
    }

    const profile = await profileResponse.json();
    const lineUserId = profile.userId; // ได้จาก LINE API

    // ------------------------------
    // 3) เช็คผู้ใช้ใน Firestore
    // ------------------------------
    const usersSnapshot = await adminDb
      .collection('users')
      .where('lineUserId', '==', lineUserId)
      .limit(1)
      .get();

    if (!usersSnapshot.empty) {
      const userDoc = usersSnapshot.docs[0];
      const data = userDoc.data();
      const user = {
        id: userDoc.id,
        lineUserId: data.lineUserId,
        firstName: data.firstName,
        lastName: data.lastName,
        company: data.company,
        phoneNumber: data.phoneNumber,
        email: data.email,
        tier: data.tier,
        registerCode: data.registerCode,
        createdAt: data.createdAt?.toDate?.() || data.createdAt,
        updatedAt: data.updatedAt?.toDate?.() || data.updatedAt,
      };

      return NextResponse.json({
        exists: true,
        user,
      });
    }

    // ------------------------------
    // 4) ยังไม่เคยสมัคร → ส่งข้อมูลกลับไปให้สมัคร
    // ------------------------------
    return NextResponse.json({
      exists: false,
      message: "ไม่พบผู้ใช้ในระบบ กรุณาสมัครสมาชิก",
      lineUserId,
    }, { status: 401 });

  } catch (error: any) {
    console.error("API /users/check ERROR:", error);

    const isDev = process.env.NODE_ENV === "development";
    return NextResponse.json(
      {
        error: "เกิดข้อผิดพลาดในการตรวจสอบผู้ใช้",
        ...(isDev ? { details: error.message } : {}),
      },
      { status: 500 }
    );
  }
}
