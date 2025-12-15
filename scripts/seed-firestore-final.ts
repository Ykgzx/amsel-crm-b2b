/**
 * Seed Firestore - Auto-generated IDs
 * 
 * Structure:
 * - Doc ID = auto-generated
 * - users.roles[] = names (not IDs)
 * - users.pharmacyId = single pharmacy ID (1 user = 1 pharmacy)
 */

import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore, Firestore, Timestamp } from 'firebase-admin/firestore';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
if (!serviceAccountJson) throw new Error('FIREBASE_SERVICE_ACCOUNT_KEY is not set');

if (getApps().length === 0) {
  initializeApp({
    credential: cert(JSON.parse(serviceAccountJson)),
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  });
}

const db: Firestore = getFirestore();

// ============================================================================
// SEED DATA
// ============================================================================

const rolesData = [
  {
    name: 'Customer.Viewer',
    permissions: {
      ViewPO: true,
      CreatePO: false,
      EditPO: false,
      ApprovePO: false,
      EditSubmittedPO: false,
      ApproveEditPO: false,
      AddUser: false,
      EditUser: false,
    },
  },
  {
    name: 'Customer.Maker',
    permissions: {
      ViewPO: true,
      CreatePO: true,
      EditPO: true,
      ApprovePO: false,
      EditSubmittedPO: false,
      ApproveEditPO: false,
      AddUser: false,
      EditUser: false,
    },
  },
  {
    name: 'Customer.Approver',
    permissions: {
      ViewPO: true,
      CreatePO: false,
      EditPO: false,
      ApprovePO: true,
      EditSubmittedPO: false,
      ApproveEditPO: false,
      AddUser: false,
      EditUser: false,
    },
  },
  {
    name: 'Amsel.Viewer',
    permissions: {
      ViewPO: true,
      CreatePO: false,
      EditPO: false,
      ApprovePO: false,
      EditSubmittedPO: false,
      ApproveEditPO: false,
      AddUser: false,
      EditUser: false,
    },
  },
  {
    name: 'Amsel.Editor',
    permissions: {
      ViewPO: true,
      CreatePO: false,
      EditPO: false,
      ApprovePO: false,
      EditSubmittedPO: true,
      ApproveEditPO: false,
      AddUser: false,
      EditUser: false,
    },
  },
  {
    name: 'Amsel.Approver',
    permissions: {
      ViewPO: true,
      CreatePO: false,
      EditPO: false,
      ApprovePO: false,
      EditSubmittedPO: false,
      ApproveEditPO: true,
      AddUser: false,
      EditUser: false,
    },
  },
  {
    name: 'BackOffice.Admin',
    permissions: {
      ViewPO: true,
      CreatePO: true,
      EditPO: true,
      ApprovePO: true,
      EditSubmittedPO: true,
      ApproveEditPO: true,
      AddUser: false,
      EditUser: false,
    },
  },
  {
    name: 'IT.Admin',
    permissions: {
      ViewPO: false,
      CreatePO: false,
      EditPO: false,
      ApprovePO: false,
      EditSubmittedPO: false,
      ApproveEditPO: false,
      AddUser: true,
      EditUser: true,
    },
  },
];

const pharmaciesData = [
  { pharmacyName: 'ร้านยา สุขภาพดี', creditAmount: 50000.00, custId: 1001 },
  { pharmacyName: 'คลินิกหมอวิชัย', creditAmount: 100000.00, custId: 1002 },
  { pharmacyName: 'โรงพยาบาลเอกชน ABC', creditAmount: 500000.00, custId: 1003 },
];

const productsData = [
  {
    sku: 'IRON-65',
    name: 'Iron 65mg',
    description: 'Iron supplement for energy and blood health',
    category: 'Minerals',
    price: 320,
    unit: 'bottle',
    stockStatus: 'in_stock',
    imageUrl: 'https://placehold.co/300x300/red/white?text=Iron',
  },
  {
    sku: 'VIT-C-1000',
    name: 'Vitamin C 1000mg',
    description: 'High potency vitamin C for immune support',
    category: 'Vitamins',
    price: 450,
    unit: 'bottle',
    stockStatus: 'in_stock',
    imageUrl: 'https://placehold.co/300x300/orange/white?text=VitC',
  },
  {
    sku: 'OMEGA-3',
    name: 'Omega-3 Fish Oil',
    description: 'Essential fatty acids for heart and brain health',
    category: 'Supplements',
    price: 890,
    unit: 'bottle',
    stockStatus: 'in_stock',
    imageUrl: 'https://placehold.co/300x300/blue/white?text=Omega3',
  },
  {
    sku: 'CALC-600',
    name: 'Calcium 600mg + D3',
    description: 'Calcium with Vitamin D3 for bone health',
    category: 'Minerals',
    price: 380,
    unit: 'bottle',
    stockStatus: 'low_stock',
    imageUrl: 'https://placehold.co/300x300/white/black?text=Calcium',
  },
  {
    sku: 'PROBIO-10',
    name: 'Probiotic 10 Billion CFU',
    description: 'Digestive health probiotic supplement',
    category: 'Probiotics',
    price: 750,
    unit: 'box',
    stockStatus: 'in_stock',
    imageUrl: 'https://placehold.co/300x300/green/white?text=Probio',
  },
];

const auditLogsData = [
  {
    action: 'PDPA_CONSENT_ACCEPTED',
    userId: 'admin@amsel.com',
    metadata: { ip: '192.168.1.1', version: '1.0' },
  },
  {
    action: 'USER_LOGIN',
    userId: 'admin@amsel.com',
    metadata: { ip: '192.168.1.1', browser: 'Chrome', version: '1.0' },
  },
  {
    action: 'USER_REGISTERED',
    userId: 'somchai@example.com',
    metadata: { ip: '10.0.0.5', source: 'LINE', version: '1.0' },
  },
];

const usersData = [
  // LINE Users - Customer roles
  {
    lineUserId: 'U1234567890abcdef',
    firstName: 'สมชาย',
    lastName: 'ใจดี',
    phoneNumber: '0812345678',
    email: 'somchai@example.com',
    tier: 'GOLD',
    status: 'PENDING',
    registerCode: 'REG001',
    roles: [],
    pharmacyName: null,
    password: null,
    isBackoffice: false,
    isActive: true,
  },
  // Backoffice Users
  {
    lineUserId: null,
    firstName: 'Admin',
    lastName: 'System',
    phoneNumber: '0800000001',
    email: 'admin@amsel.com',
    tier: 'PLATINUM',
    status: 'APPROVED',
    registerCode: null,
    roles: ['IT.Admin', 'BackOffice.Admin'],
    pharmacyName: null,
    password: 'admin123',
    isBackoffice: true,
    isActive: true,
  },
  {
    lineUserId: null,
    firstName: 'Support',
    lastName: 'Team',
    phoneNumber: '0800000002',
    email: 'support@amsel.com',
    tier: 'GOLD',
    status: 'APPROVED',
    registerCode: null,
    roles: ['Amsel.Viewer'],
    pharmacyName: null,
    password: 'support123',
    isBackoffice: true,
    isActive: true,
  },
];

// ============================================================================
// HELPER
// ============================================================================

async function clearCollection(name: string) {
  const snapshot = await db.collection(name).get();
  const batch = db.batch();
  snapshot.docs.forEach((doc) => batch.delete(doc.ref));
  await batch.commit();
  console.log(`🗑️  Cleared: ${name} (${snapshot.size} docs)`);
}

// ============================================================================
// MAIN
// ============================================================================

async function seed() {
  console.log('🚀 Seeding Firestore (Auto IDs + Names in arrays)...\n');

  const now = Timestamp.now();

  // Clear
  console.log('📦 Clearing...');
  await clearCollection('users');
  await clearCollection('roles');
  await clearCollection('pharmacies');
  await clearCollection('products');
  await clearCollection('audit_logs');
  console.log('');

  // Roles (auto ID)
  console.log('👥 Roles:');
  for (const role of rolesData) {
    const docRef = await db.collection('roles').add({
      ...role,
      createdAt: now,
      updatedAt: now,
    });
    console.log(`   ✅ ${role.name} -> ${docRef.id}`);
  }
  console.log('');

  // Pharmacies (auto ID) - build map for user reference
  console.log('💊 Pharmacies:');
  const pharmacyIdMap = new Map<string, string>();
  for (const pharmacy of pharmaciesData) {
    const docRef = await db.collection('pharmacies').add({
      ...pharmacy,
      createdAt: now,
      updatedAt: now,
    });
    pharmacyIdMap.set(pharmacy.pharmacyName, docRef.id);
    console.log(`   ✅ ${pharmacy.pharmacyName} -> ${docRef.id}`);
  }
  console.log('');

  // Products (auto ID)
  console.log('📦 Products:');
  for (const product of productsData) {
    const docRef = await db.collection('products').add({
      ...product,
      createdAt: now,
      updatedAt: now,
    });
    console.log(`   ✅ ${product.sku} - ${product.name} -> ${docRef.id}`);
  }
  console.log('');

  // Audit Logs (auto ID)
  console.log('📝 Audit Logs:');
  for (const log of auditLogsData) {
    const docRef = await db.collection('audit_logs').add({
      ...log,
      timestamp: now,
    });
    console.log(`   ✅ ${log.action} (${log.userId}) -> ${docRef.id}`);
  }
  console.log('');

  // Users (auto ID)
  console.log('👤 Users:');
  for (const userData of usersData) {
    const { password, pharmacyName, ...rest } = userData;
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const doc: any = {
      ...rest,
      // Convert pharmacyName to pharmacyId
      pharmacyId: pharmacyName ? pharmacyIdMap.get(pharmacyName) || null : null,
      createdAt: now,
      updatedAt: now,
    };

    // Hash password for backoffice
    if (password) {
      doc.password = await bcrypt.hash(password, 10);
    }

    const docRef = await db.collection('users').add(doc);
    const type = userData.isBackoffice ? '🔐' : '📱';
    console.log(`   ✅ ${type} ${userData.firstName} ${userData.lastName} -> ${docRef.id}`);
    console.log(`      email: ${userData.email}`);
    console.log(`      roles: ${JSON.stringify(userData.roles)}`);
    console.log(`      pharmacyId: ${doc.pharmacyId || '(none)'}`);
  }
  console.log('');

  // Summary
  console.log('=' .repeat(60));
  console.log('📊 SUMMARY');
  console.log('=' .repeat(60));
  console.log(`   Roles:      ${rolesData.length}`);
  console.log(`   Pharmacies: ${pharmaciesData.length}`);
  console.log(`   Products:   ${productsData.length}`);
  console.log(`   Users:      ${usersData.length}`);
  console.log(`   AuditLogs:  ${auditLogsData.length}`);
  console.log('');
  console.log('🎯 Structure:');
  console.log('   users.roles[]     = ["OWNER", "SALES"] (names)');
  console.log('   users.pharmacyId  = "abc123" (single ID, 1 user = 1 pharmacy)');
  console.log('   products.sku      = unique identifier');
  console.log('   audit_logs.action = event type');
  console.log('');
  console.log('✅ Done!');
}

seed()
  .then(() => process.exit(0))
  .catch((e) => { console.error(e); process.exit(1); });
