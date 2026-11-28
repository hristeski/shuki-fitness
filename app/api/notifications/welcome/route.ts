import { NextResponse } from "next/server";
import { currentUser } from "@clerk/nextjs/server";
import { Resend } from "resend";
import { SITE_CONFIG } from "@/utils/siteConfig";

export async function POST() {
  try {
    const user = await currentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const email =
      user.primaryEmailAddress?.emailAddress ||
      user.emailAddresses?.[0]?.emailAddress;

    if (!email || !process.env.RESEND_API_KEY) {
      return NextResponse.json({ sent: false });
    }

    const resend = new Resend(process.env.RESEND_API_KEY);
    const fromEmail =
      process.env.RESEND_FROM_EMAIL || "Evolution Body <onboarding@resend.dev>";

    await resend.emails.send({
      from: fromEmail,
      to: [email],
      subject: "Welcome to Evolution Body — Account Created!",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 28px; background: #fafaf9; border-radius: 16px; border: 1px solid #e7e5e4;">
          <h2 style="color: #991b1b; margin: 0 0 12px;">WELCOME TO EVOLUTION BODY</h2>
          <p style="color: #1c1917; font-size: 14px; line-height: 1.6;">
            Hi <strong>${user.firstName || "Athlete"}</strong>, your account (<strong>${email}</strong>) has been successfully created!
          </p>
          <p style="color: #57534e; font-size: 14px; line-height: 1.6;">
            You can now choose your Gym, Home, or Nutrition plan and track your daily progress inside <strong>My Profile</strong>.
          </p>
          <a href="${SITE_CONFIG.url}/dashboard" style="display: inline-block; margin-top: 16px; background: #991b1b; color: #ffffff; text-decoration: none; font-weight: bold; font-size: 12px; padding: 12px 22px; border-radius: 10px;">
            OPEN MY PROFILE
          </a>
        </div>
      `,
    });

    return NextResponse.json({ sent: true });
  } catch (err: any) {
    console.error("Welcome email warning:", err?.message || err);
    return NextResponse.json({ sent: false });
  }
}