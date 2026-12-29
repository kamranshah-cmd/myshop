import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET() {
  try {
    const conn = await pool.getConnection();
    await conn.ping();
    conn.release();
    return NextResponse.json({ ok: true, message: "MySQL connected" });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "connection failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
