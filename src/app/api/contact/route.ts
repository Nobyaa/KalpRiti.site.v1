import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const company = typeof body?.company === "string" ? body.company.trim() : "";

    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !company) {
      return NextResponse.json(
        { error: "Please provide your name, a valid work email, and company or product link." },
        { status: 400 }
      );
    }

    // Log the incoming lead metadata on the server console so inquiry receipt is traceable
    console.log("[KALPRITI NEW INQUIRY RECEIVED]:", {
      timestamp: new Date().toISOString(),
      engagement: body?.engagement || "",
      challenge: body?.challenge || "",
      preferredContact: body?.preferredContact || "Email",
      sourceIntent: body?.sourceIntent || "",
      hasAttribution: Boolean(body?.attribution),
    });

    const googleScriptUrl = process.env.GOOGLE_SCRIPT_URL;

    if (googleScriptUrl) {
      try {
        const response = await fetch(googleScriptUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...body,
            submittedAt: new Date().toISOString(),
          }),
          redirect: "follow",
        });

        if (!response.ok) {
          console.error(
            "[GOOGLE_SCRIPT_FORWARD_ERROR]: Status",
            response.status,
            await response.text().catch(() => "")
          );
          return NextResponse.json(
            { error: "Error forwarding to inquiry system" },
            { status: 502 }
          );
        }
      } catch (webhookErr: any) {
        console.error("[GOOGLE_SCRIPT_NETWORK_ERROR]:", webhookErr.message);
        return NextResponse.json(
          { error: "Failed to connect to inquiry service. Please try again or email hello@kalpriti.com directly." },
          { status: 502 }
        );
      }
    } else {
      console.warn("[WARNING]: GOOGLE_SCRIPT_URL is not configured in environment variables.");
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("[CONTACT_API_ERROR]:", err);
    return NextResponse.json(
      { error: err.message || "Internal server error" },
      { status: 500 }
    );
  }
}

