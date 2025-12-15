import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

// Helper function to check user permission
async function checkPermission(userRoles: string[], permission: string): Promise<boolean> {
  if (!userRoles || userRoles.length === 0) return false;
  
  // Get all roles from Firestore
  const rolesSnapshot = await adminDb.collection("roles").get();
  const rolesMap = new Map<string, Record<string, boolean>>();
  
  rolesSnapshot.docs.forEach((doc) => {
    const data = doc.data();
    rolesMap.set(data.name, data.permissions || {});
  });
  
  // Check if any of the user's roles has the required permission
  for (const roleName of userRoles) {
    const permissions = rolesMap.get(roleName);
    if (permissions && permissions[permission] === true) {
      return true;
    }
  }
  
  return false;
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Get current user's roles from Firestore
    const currentUserDoc = await adminDb.collection("users").doc(session.user.id).get();
    if (!currentUserDoc.exists) {
      return NextResponse.json(
        { error: "Current user not found" },
        { status: 401 }
      );
    }
    
    const currentUserData = currentUserDoc.data();
    const currentUserRoles = currentUserData?.roles || [];

    // Check if current user has EditUser permission
    const hasPermission = await checkPermission(currentUserRoles, "EditUser");
    if (!hasPermission) {
      return NextResponse.json(
        { error: "You don't have permission to approve users" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const { pharmacyId, roles } = body;

    if (!pharmacyId) {
      return NextResponse.json(
        { error: "Pharmacy is required" },
        { status: 400 }
      );
    }

    if (!roles || !Array.isArray(roles) || roles.length === 0) {
      return NextResponse.json(
        { error: "At least one role is required" },
        { status: 400 }
      );
    }

    // Validate that only Customer.* roles are allowed
    const invalidRoles = roles.filter((role: string) => !role.startsWith('Customer.'));
    if (invalidRoles.length > 0) {
      return NextResponse.json(
        { error: `Invalid roles: ${invalidRoles.join(', ')}. Only Customer.* roles are allowed.` },
        { status: 400 }
      );
    }

    // Check if user exists
    const userDoc = await adminDb.collection("users").doc(id).get();
    
    if (!userDoc.exists) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Check if user is already active
    const userData = userDoc.data();
    if (userData?.status === "ACTIVE") {
      return NextResponse.json(
        { error: "User is already active" },
        { status: 400 }
      );
    }

    // Get pharmacy from Prisma (EmCust)
    const emCust = await prisma.emCust.findFirst({
      where: { CustID: parseInt(pharmacyId) },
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
    });

    if (!emCust) {
      return NextResponse.json(
        { error: "Pharmacy not found in EmCust" },
        { status: 404 }
      );
    }

    const pharmacyName = emCust.CustName || emCust.ShortName || emCust.CustCode || "";

    // Check if pharmacy already exists in Firestore
    const pharmacyDocRef = adminDb.collection("pharmacies").doc(pharmacyId.toString());
    const pharmacyDoc = await pharmacyDocRef.get();

    if (!pharmacyDoc.exists) {
      // Add new pharmacy to Firestore
      await pharmacyDocRef.set({
        custId: emCust.CustID,
        custCode: emCust.CustCode,
        name: pharmacyName,
        shortName: emCust.ShortName,
        creditAmount: emCust.CreditAmnt || 0,
        province: emCust.Province,
        amphur: emCust.Amphur,
        tel: emCust.ContTel,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    } else {
      // Update existing pharmacy
      await pharmacyDocRef.update({
        custCode: emCust.CustCode,
        name: pharmacyName,
        shortName: emCust.ShortName,
        creditAmount: emCust.CreditAmnt || 0,
        province: emCust.Province,
        amphur: emCust.Amphur,
        tel: emCust.ContTel,
        updatedAt: new Date(),
      });
    }

    // Update user with pharmacy, roles, and status
    await adminDb.collection("users").doc(id).update({
      pharmacyId: pharmacyId.toString(),
      pharmacy: pharmacyName,
      roles: roles,
      status: "ACTIVE",
      updatedAt: new Date(),
    });

    // Add audit log
    await adminDb.collection("audit_logs").add({
      action: "USER_APPROVED",
      userId: id,
      details: {
        pharmacyId,
        roles,
        previousStatus: userDoc.data()?.status,
      },
      timestamp: new Date(),
    });

    return NextResponse.json({
      success: true,
      message: "User approved successfully",
    });
  } catch (error) {
    console.error("Error approving user:", error);
    return NextResponse.json(
      { error: "Failed to approve user" },
      { status: 500 }
    );
  }
}
