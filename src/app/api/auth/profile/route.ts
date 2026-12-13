import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { ensureDatabaseTables } from "@/db/init";

export async function PUT(req: NextRequest) {
  try {
    const { userId, username, displayName } = await req.json();

    if (!displayName || !displayName.trim()) {
      return NextResponse.json({ error: "Le nom d'affichage ne peut pas être vide" }, { status: 400 });
    }

    try {
      await ensureDatabaseTables();
    } catch {}

    const cleanName = displayName.trim();

    if (userId) {
      await db
        .update(users)
        .set({ displayName: cleanName })
        .where(eq(users.id, Number(userId)));
    } else if (username) {
      await db
        .update(users)
        .set({ displayName: cleanName })
        .where(eq(users.username, String(username).trim()));
    }

    return NextResponse.json({
      success: true,
      displayName: cleanName,
      message: "Nom d'affichage mis à jour avec succès !",
    });
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json({ error: "Erreur lors de la mise à jour du profil" }, { status: 500 });
  }
}
