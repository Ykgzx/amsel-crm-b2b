// app/api/admin/register/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';
import bcrypt from 'bcrypt';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password, firstName, lastName } = body;

    if (!email || !password || !firstName || !lastName) {
      return NextResponse.json(
        { message: 'Email, password, firstName และ lastName จำเป็นต้องกรอก' },
        { status: 400 }
      );
    }

    // ตรวจสอบว่ามี email นี้แล้วหรือไม่
    const existingAdmin = await adminDb
      .collection('admins')
      .where('email', '==', email)
      .limit(1)
      .get();

    if (!existingAdmin.empty) {
      return NextResponse.json(
        { message: 'อีเมลนี้มีผู้ใช้งานแล้ว' },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // สร้าง admin ใหม่
    const newAdminRef = adminDb.collection('admins').doc();
    const newAdminData = {
      email,
      password: hashedPassword,
      firstName,
      lastName,
      role: 'ADMIN', // กำหนด role เป็น ADMIN
      isActive: true,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    };

    await newAdminRef.set(newAdminData);

    return NextResponse.json(
      {
        message: 'ลงทะเบียนสำเร็จ',
        admin: {
          id: newAdminRef.id,
          email,
          firstName,
          lastName,
          role: 'ADMIN',
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json(
      { message: 'เกิดข้อผิดพลาดในการลงทะเบียน' },
      { status: 500 }
    );
  }
}
