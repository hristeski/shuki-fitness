import { NextRequest, NextResponse } from "next/server";
import { auth, currentUser, clerkClient } from "@clerk/nextjs/server";
import { getSupabaseAdmin } from "@/utils/supabaseAdmin";
import { SITE_CONFIG } from "@/utils/siteConfig";
import { Resend } from "resend";

const ADMIN_EMAILS = ["getsurefixedgames@gmail.com", "smootyefects@gmail.com"];

async function verifyAdmin() {
  const { userId } = await auth();
  if (!userId) return null;

  const user = await currentUser();
  const email =
    user?.primaryEmailAddress?.emailAddress ||
    user?.emailAddresses?.[0]?.emailAddress ||
    "";

  if (!ADMIN_EMAILS.includes(email)) return null;
  return { userId, email };
}

export async function GET() {
  try {
    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const supabase = getSupabaseAdmin();
    const { data: orders, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    // Збогати ги нарачките со име и слика на клиентот од Clerk
    const userMap: Record<
      string,
      { fullName: string; imageUrl: string; lastSignInAt: number | null }
    > = {};

    try {
      const client = await clerkClient();
      const clerkUsers = await client.users.getUserList({ limit: 500 });
      for (const u of clerkUsers.data) {
        const fullName =
          [u.firstName, u.lastName].filter(Boolean).join(" ") ||
          u.username ||
          "";
        userMap[u.id] = {
          fullName,
          imageUrl: u.imageUrl,
          lastSignInAt: u.lastSignInAt,
        };
      }
    } catch (clerkErr) {
      console.error("Clerk user enrichment warning:", clerkErr);
    }

    const enrichedOrders = (orders || []).map((order: any) => {
      const clerkInfo = order.user_id ? userMap[order.user_id] : null;
      const parsedItems =
        typeof order.items === "string"
          ? JSON.parse(order.items)
          : order.items || [];

      return {
        ...order,
        items: parsedItems,
        client_name: clerkInfo?.fullName || order.user_name || "Registered Client",
        client_avatar: clerkInfo?.imageUrl || null,
        client_last_seen: clerkInfo?.lastSignInAt || null,
      };
    });

    return NextResponse.json({ orders: enrichedOrders });
  } catch (err: any) {
    console.error("API GET /api/admin/orders error:", err?.message || err);
    return NextResponse.json(
      { error: err?.message || "Failed to load orders" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { orderId, status, action, durationMonths, extendDays } = body;

    if (!orderId) {
      return NextResponse.json({ error: "Missing orderId" }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();

    // Земи ја тековната нарачка за пресметки (продолжување / е-пошта)
    const { data: existingOrder, error: fetchErr } = await supabase
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .single();

    if (fetchErr || !existingOrder) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const resolvedAction =
      action || (status === "completed" ? "approve" : status === "rejected" ? "reject" : "approve");

    const now = new Date();
    let updatePayload: Record<string, any> = {};
    let shouldSendApprovalEmail = false;
    let newExpiresAt: Date | null = null;

    if (resolvedAction === "approve") {
      const months = Number(durationMonths) > 0 ? Number(durationMonths) : 3;
      newExpiresAt = new Date(now);
      newExpiresAt.setMonth(newExpiresAt.getMonth() + months);

      updatePayload = {
        status: "completed",
        expires_at: newExpiresAt.toISOString(),
      };
      shouldSendApprovalEmail = true;
    } else if (resolvedAction === "extend") {
      const days = Number(extendDays) > 0 ? Number(extendDays) : 30;
      const baseDate =
        existingOrder.expires_at && new Date(existingOrder.expires_at) > now
          ? new Date(existingOrder.expires_at)
          : new Date(now);
      baseDate.setDate(baseDate.getDate() + days);
      newExpiresAt = baseDate;

      updatePayload = {
        status: "completed",
        expires_at: newExpiresAt.toISOString(),
      };
    } else if (resolvedAction === "reject" || resolvedAction === "revoke") {
      updatePayload = {
        status: "rejected",
      };
    } else if (resolvedAction === "pending") {
      updatePayload = {
        status: "pending_bank",
      };
    }

    const { data: updatedOrder, error: updateErr } = await supabase
      .from("orders")
      .update(updatePayload)
      .eq("id", orderId)
      .select("*")
      .single();

    if (updateErr) throw updateErr;

    // Прати автоматски мејл при одобрување (ако има RESEND_API_KEY)
    if (shouldSendApprovalEmail && process.env.RESEND_API_KEY && updatedOrder && newExpiresAt) {
      try {
        const resend = new Resend(process.env.RESEND_API_KEY);
        const fromEmail =
          process.env.RESEND_FROM_EMAIL || "Evolution Body <onboarding@resend.dev>";

        const itemsArray =
          typeof updatedOrder.items === "string"
            ? JSON.parse(updatedOrder.items)
            : updatedOrder.items || [];
        const programNames = itemsArray.map((i: any) => i.name).join(", ");

        const startStr = now.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
        const endStr = newExpiresAt.toLocaleDateString("en-GB", {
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
                <p style="margin: 0 0 8px; font-size: 13px;"><strong>Active Period:</strong> ${startStr} — ${endStr}</p>
                <p style="margin: 0; font-size: 13px;"><strong>Amount Paid:</strong> $${updatedOrder.total_price}</p>
              </div>
              <a href="${SITE_CONFIG.url}/dashboard" style="display: inline-block; background: #1c1917; color: #ffffff; text-decoration: none; font-weight: bold; font-size: 12px; padding: 12px 22px; border-radius: 10px;">
                START YOUR PROGRAM
              </a>
            </div>
          `,
        });
      } catch (emailErr) {
        console.error("Resend email warning:", emailErr);
      }
    }

    return NextResponse.json({ order: updatedOrder });
  } catch (err: any) {
    console.error("API PATCH /api/admin/orders error:", err?.message || err);
    return NextResponse.json(
      { error: err?.message || "Failed to update order" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const orderId = searchParams.get("id");

    if (!orderId) {
      return NextResponse.json({ error: "Missing order id" }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from("orders").delete().eq("id", orderId);
    if (error) throw error;

    return NextResponse.json({ deleted: true });
  } catch (err: any) {
    console.error("API DELETE /api/admin/orders error:", err?.message || err);
    return NextResponse.json(
      { error: err?.message || "Failed to delete order" },
      { status: 500 }
    );
  }
}