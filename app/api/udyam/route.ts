import { NextResponse } from "next/server";
import * as cheerio from "cheerio";
import { Agent } from "undici";

export async function GET() {
  try {
    // const targetUrl = "https://udyamregistration.gov.in/UdyamRegistration.aspx";
    const targetUrl =
      "https://openbiz-assignment-backend-production.up.railway.app/";

    const res = await fetch(targetUrl, {
      method: "GET",

      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `Failed to fetch: ${res.status} ${res.statusText}` },
        { status: res.status }
      );
    }

    const html = await res.text();
    // console.log("Fetched HTML length:", html.length);

    const $ = cheerio.load(html);
    // console.log("Page Title:", $("title").text());

    return new NextResponse(html, {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  } catch (error: any) {
    console.error("Error fetching HTML:", error);
    return NextResponse.json(
      { error: "Internal Server Error", details: error.message },
      { status: 500 }
    );
  }
}
