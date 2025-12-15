// scripts/create-admin.ts
import prisma from '@/lib/prisma';
import bcrypt from 'bcrypt';



async function createAdmin() {
  const password = await bcrypt.hash('ams4520', 12);

  await prisma.admin.upsert({
    where: { email: 'admin@amsel.com' },
    update: { password }, // อัปเดตรหัสผ่านถ้ามีอยู่แล้ว
    create: {
      email: 'admin@amsel.com',
      password,
      firstName: 'Admin',
      lastName: 'Amsel',
      role: 'SUPER_ADMIN',
    },
  });

  console.log('✅ Admin upserted successfully');
  await prisma.$disconnect();
}

createAdmin();