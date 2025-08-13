// app/api/save-registration/route.ts
import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.NEON_DATABASE_URL!);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { aadhaar, pan, name, mobile, email } = body;

    if (!aadhaar || !pan || !name || !mobile || !email) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    await sql`
      CREATE TABLE IF NOT EXISTS registrations (
        id SERIAL PRIMARY KEY,
        aadhaar VARCHAR(12) NOT NULL,
        pan VARCHAR(10) NOT NULL,
        name VARCHAR(100) NOT NULL,
        mobile VARCHAR(10) NOT NULL,
        email VARCHAR(100) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    await sql`
      INSERT INTO registrations (aadhaar, pan, name, mobile, email)
      VALUES (${aadhaar}, ${pan}, ${name}, ${mobile}, ${email})
    `;

    return NextResponse.json({
      success: true,
      message: "Registration saved successfully",
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to save registration" },
      { status: 500 }
    );
  }
}
