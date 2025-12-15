// app/api/pharmacies/route.ts
// Get pharmacies from Prisma (EmCust from SQL Server)

import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const limit = parseInt(searchParams.get('limit') || '50');

    // Query EmCust from SQL Server - filter by pharmacy/clinic type
    const pharmacies = await prisma.emCust.findMany({
      where: {
        CustGroupID: { in: [1001] }, // 1001 = ร้านยาทั่วไป
        OR: search ? [
          { CustName: { contains: search } },
          { CustCode: { contains: search } },
          { ShortName: { contains: search } },
        ] : undefined,
      },
      select: {
        CustID: true,
        CustCode: true,
        CustName: true,
        ShortName: true,
        CreditAmnt: true,
        Province: true,
        Amphur: true,
        ContTel: true,
      },
      take: limit,
      orderBy: {
        CustName: 'asc',
      },
    });

    // Transform to frontend format
    const data = pharmacies.map((p) => ({
      id: p.CustID,
      custCode: p.CustCode,
      name: p.CustName || p.ShortName || p.CustCode,
      shortName: p.ShortName,
      creditAmount: p.CreditAmnt || 0,
      province: p.Province,
      amphur: p.Amphur,
      tel: p.ContTel,
    }));

    return NextResponse.json({
      success: true,
      data,
      total: data.length,
    });
  } catch (error) {
    console.error('Error fetching pharmacies:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch pharmacies' },
      { status: 500 }
    );
  }
}
