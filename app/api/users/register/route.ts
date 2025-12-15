// app/api/users/register/route.ts

import { NextRequest, NextResponse } from "next/server";
import { adminDb } from '@/lib/firebase-admin';
import { z } from "zod";
import { FieldValue } from 'firebase-admin/firestore';

// -------------------------------
// Validation Schema (รองรับ E.164 เท่านั้น)
// -------------------------------
const registerSchema = z.object({
  firstName: z
    .string()
    .min(1, "กรุณาระบุชื่อ")
    .trim()
    .transform((val) => val.trim()),

  lastName: z
    .string()
    .min(1, "กรุณาระบุนามสกุล")
    .trim()
    .transform((val) => val.trim()),

  email: z
    .string()
    .email("รูปแบบอีเมลไม่ถูกต้อง")
    .trim()
    .toLowerCase(),

  // ต้องเป็น +66 ตามด้วย 9 หลัก เริ่มต้นด้วย 6-9 (เบอร์มือถือไทย)
  phoneNumber: z
    .string()
    .regex(
      /^\+66[6-9]\d{8}$/,
      "เบอร์โทรศัพท์ไม่ถูกต้อง ต้องเป็นรูปแบบ +668xxxxxxxx"
    ),

  registerCode: z.literal("AMSEL", {
    message: "รหัสลงทะเบียนไม่ถูกต้อง",
  }),

  pharmacy: z
    .string()
    .min(1, "กรุณาระบุชื่อร้านขายยา")
    .trim()
    .optional(),
});

// -------------------------------
// GET: ดึงข้อมูลผู้ใช้ทั้งหมด (สำหรับ admin หรือ debug)
// -------------------------------
export async function GET() {
  try {
    const usersSnapshot = await adminDb
      .collection('users')
      .orderBy('createdAt', 'desc')
      .get();

    // Get all pharmacies for mapping
    const pharmaciesSnapshot = await adminDb.collection('pharmacies').get();
    const pharmaciesMap = new Map<string, string>();
    pharmaciesSnapshot.docs.forEach((doc) => {
      pharmaciesMap.set(doc.id, doc.data().name);
    });

    const users = usersSnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        lineUserId: data.lineUserId,
        firstName: data.firstName,
        lastName: data.lastName,
        pharmacyId: data.pharmacyId || null,
        pharmacy: data.pharmacyId ? pharmaciesMap.get(data.pharmacyId) || null : null,
        roles: data.roles || [],
        phoneNumber: data.phoneNumber,
        email: data.email,
        status: data.status,
        createdAt: data.createdAt?.toDate?.() || data.createdAt,
      };
    });

    return NextResponse.json(users, { status: 200 });
  } catch (error) {
    console.error("Fetch users error:", error);
    return NextResponse.json(
      { error: "ไม่สามารถดึงข้อมูลผู้ใช้ได้" },
      { status: 500 }
    );
  }
}

// -------------------------------
// POST: ลงทะเบียนผู้ใช้ใหม่ผ่าน LINE Login
// -------------------------------
export async function POST(req: NextRequest) {
  try {
    // 1. ดึง lineUserId ที่ middleware แนบมาให้แล้ว
    const lineUserId = req.headers.get("x-line-user-id");

    if (!lineUserId) {
      return NextResponse.json(
        { error: "ไม่พบข้อมูลผู้ใช้ LINE กรุณาเข้าสู่ระบบใหม่" },
        { status: 401 }
      );
    }

    // 2. รับและ validate body
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      const firstError = parsed.error.issues[0];
      return NextResponse.json(
        { error: firstError.message },
        { status: 400 }
      );
    }

    const { firstName, lastName, phoneNumber, email, pharmacy } = parsed.data;

    // 3. ตรวจสอบว่ามีผู้ใช้ซ้ำไหม (lineUserId, email, phoneNumber)
    const existingByLineId = await adminDb
      .collection('users')
      .where('lineUserId', '==', lineUserId)
      .limit(1)
      .get();

    if (!existingByLineId.empty) {
      return NextResponse.json(
        { error: "บัญชี LINE นี้ลงทะเบียนแล้ว" },
        { status: 409 }
      );
    }

    const existingByEmail = await adminDb
      .collection('users')
      .where('email', '==', email)
      .limit(1)
      .get();

    if (!existingByEmail.empty) {
      return NextResponse.json(
        { error: "อีเมลนี้ถูกใช้งานแล้ว" },
        { status: 409 }
      );
    }

    const existingByPhone = await adminDb
      .collection('users')
      .where('phoneNumber', '==', phoneNumber)
      .limit(1)
      .get();

    if (!existingByPhone.empty) {
      return NextResponse.json(
        { error: "เบอร์โทรศัพท์นี้ถูกใช้งานแล้ว" },
        { status: 409 }
      );
    }

    // 4. สร้างผู้ใช้ใหม่
    const newUserRef = adminDb.collection('users').doc();
    const newUserData = {
      lineUserId,
      firstName,
      lastName,
      phoneNumber, // เก็บแบบ +66... (E.164)
      email,
      pharmacy,
      pharmacyId: null, // จะถูก assign ตอน approve
      roles: [], // จะถูก assign ตอน approve
      registerCode: "AMSEL",
      status: "PENDING",
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    };

    await newUserRef.set(newUserData);

    return NextResponse.json(
      {
        success: true,
        message: "ลงทะเบียนสำเร็จ",
        user: {
          id: newUserRef.id,
          ...newUserData,
          pharmacy: null, // ยังไม่ถูก assign
          createdAt: new Date(),
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Register Error:", error);

    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในการลงทะเบียน กรุณาลองใหม่อีกครั้ง" },
      { status: 500 }
    );
  }
}