import { NextResponse } from "next/server";
import { currentUser } from "@clerk/nextjs/server";
import { Resend } from "resend";
import { getSupabaseAdmin } from "@/utils/supabaseAdmin";

const ADMIN_EMAILS = ["getsurefixedgames@gmail.com", "smootyefects@gmail.com"];

async function verifyAdmin() {
  const user = await currentUser();
  if (!user) return null;

  const email =
    user.primaryEmailAddress?.emailAddress ||
    user.emailAddresses?.[0]?.emailAddress ||
    "";

  if (!ADMIN_EMAILS.includes(email)) return null;
  return user;
}

export async function GET() {
  try {
    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const supabaseAdmin = getSupabaseAdmin();
    const { data, error } = await supabaseAdmin
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ orders: data || [] });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Server error" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { orderId, action } = await request.json();
    if (!orderId || !["approve", "revoke"].includes(action)) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const supabaseAdmin = getSupabaseAdmin();

    if (action === "approve") {
      const expiresAt = new Date();
      expiresAt.setMonth(expiresAt.getMonth() + 3);

      const { data: updatedOrder, error } = await supabaseAdmin
        .from("orders")
        .update({
          status: "completed",
          expires_at: expiresAt.toISOString(),
        })
        .eq("id", orderId)
        .select()
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      // Опционално праќање мејл преку Resend ако има клуч
      if (process.env.RESEND_API_KEY && updatedOrder) {
        try {
          const resend = new Resend(process.env.RESEND_API_KEY);
          const fromEmail =
            process.env.RESEND_FROM_EMAIL || "Evolution Body <onboarding@resend.dev>";

          const itemsArray =
            typeof updatedOrder.items === "string"
              ? JSON.parse(updatedOrder.items)
              : updatedOrder.items || [];
          const programNames = itemsArray.map((i: any) => i.name).join(", ");

          const startStr = new Date().toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          });
          const endStr = expiresAt.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          });

          await resend.emails.send({
            from: fromEmail,
            to: [updatedOrder.user_email],
            bcc: ["hristeski2@gmail.com"],
            subject: `✅ Payment Confirmed: ${programNames} Unlocked`,
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 28px; background: #fafaf9; border-radius: 16px; border: 1px solid #e7e5e4;">
                <h2 style="color: #059669; margin: 0 0 12px;">PAYMENT CONFIRMED &amp; UNLOCKED</h2>
                <p style="color: #1c1917; font-size: 14px;">Your payment has been verified and your plan is now active!</p>
                <div style="background: #ffffff; border: 1px solid #e7e5e4; border-radius: 12px; padding: 16px; margin: 16px 0;">
                  <p style="margin: 0 0 8px; font-size: 13px;"><strong>Program:</strong> ${programNames}</p>
                  <p style="margin: 0 0 8px; font-size: 13px;"><strong>Active Period:</strong> ${startStr} — ${endStr} (3 Months)</p>
                  <p style="margin: 0; font-size: 13px;"><strong>Amount Paid:</strong> $${updatedOrder.total_price}</p>
                </div>
                <a href="https://evolutionbody.fit/dashboard" style="display: inline-block; background: #1c1917; color: #ffffff; text-decoration: none; font-weight: bold; font-size: 12px; padding: 12px 22px; border-radius: 10px;">
                  START YOUR PROGRAM
                </a>
              </div>
            `,
          });
        } catch (emailErr) {
          console.error("Resend email warning:", emailErr);
        }
      }

      return NextResponse.json({ success: true, order: updatedOrder });
    }

    // Revoke
    const { data: revokedOrder, error } = await supabaseAdmin
      .from("orders")
      .update({
        status: "revoked",
        expires_at: null,
      })
      .eq("id", orderId)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, order: revokedOrder });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get("id");

    if (!orderId) {
      return NextResponse.json({ error: "Missing order id" }, { status: 400 });
    }

    const supabaseAdmin = getSupabaseAdmin();
    const { error } = await supabaseAdmin
      .from("orders")
      .delete()
      .eq("id", orderId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Server error" },
      { status: 500 }
    );
  }
}