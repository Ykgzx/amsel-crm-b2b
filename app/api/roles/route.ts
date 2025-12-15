import { NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";

export async function GET() {
  try {
    const rolesSnapshot = await adminDb.collection("roles").get();
    
    const roles = rolesSnapshot.docs.map((doc) => ({
      id: doc.id,
      name: doc.data().name,
      permissions: doc.data().permissions || [],
    }));

    return NextResponse.json(roles);
  } catch (error) {
    console.error("Error fetching roles:", error);
    return NextResponse.json(
      { error: "Failed to fetch roles" },
      { status: 500 }
    );
  }
}
