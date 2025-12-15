// scripts/get-pharmacy-company.ts
import 'dotenv/config'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// CustGroupID จาก EMCustGroup:
// 1001 = ร้านยาทั่วไป
// 1004 = บริษัทจำกัด
// 1005 = บริษัทมหาชนจำกัด

async function getPharmacyAndCompanyCustomers() {
  try {
    console.log('🔄 กำลังดึงข้อมูลร้านขายยาและบริษัท...\n')

    // ดึงลูกค้าที่เป็นร้านขายยา (CustGroupID = 1001)
    const pharmacies = await prisma.emCust.findMany({
      where: {
        CustGroupID: 1001, // ร้านยาทั่วไป
      },
      select: {
        CustID: true,
        CustCode: true,
        CustName: true,
        ContTel: true,
        ContEMail: true,
        Province: true,
        custGroup: {
          select: {
            CustGroupName: true,
          },
        },
      },
      take: 20,
    })

    console.log('💊 ร้านขายยา:')
    console.log(`   พบ ${pharmacies.length} รายการ`)
    pharmacies.forEach((p, i) => {
      console.log(`   ${i + 1}. ${p.CustName} (${p.CustCode}) - ${p.custGroup?.CustGroupName || 'ไม่ระบุ'} - ${p.Province || 'ไม่ระบุ'}`)
    })

    // ดึงลูกค้าที่เป็นบริษัท (CustGroupID = 1004 หรือ 1005)
    const companies = await prisma.emCust.findMany({
      where: {
        CustGroupID: {
          in: [1004, 1005], // บริษัทจำกัด, บริษัทมหาชนจำกัด
        },
      },
      select: {
        CustID: true,
        CustCode: true,
        CustName: true,
        ContTel: true,
        ContEMail: true,
        Province: true,
        custGroup: {
          select: {
            CustGroupName: true,
          },
        },
      },
      take: 20,
    })

    console.log('\n🏢 บริษัท:')
    console.log(`   พบ ${companies.length} รายการ`)
    companies.forEach((c, i) => {
      console.log(`   ${i + 1}. ${c.CustName} (${c.CustCode}) - ${c.custGroup?.CustGroupName || 'ไม่ระบุ'}`)
    })

    // สรุป
    console.log('\n📊 สรุป:')
    console.log(`   ร้านขายยา: ${pharmacies.length} ราย`)
    console.log(`   บริษัท: ${companies.length} ราย`)

    return { pharmacies, companies }
  } catch (error) {
    console.error('❌ Error:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

// รัน
getPharmacyAndCompanyCustomers()
