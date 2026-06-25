import { prisma } from "@/lib/db";
import type { NotificationChannel } from "@prisma/client";

/**
 * Notification helper. Always writes an in-app notification record, and
 * additionally sends via email (Resend) and/or WhatsApp Cloud API when those
 * integrations are configured. Sending degrades gracefully when keys are unset
 * so the app works out of the box.
 */

interface NotifyInput {
  userId: string;
  type: string;
  title: string;
  body: string;
  email?: string | null;
  phone?: string | null;
  channels?: NotificationChannel[];
}

export async function notify(input: NotifyInput): Promise<void> {
  const channels = input.channels ?? ["IN_APP"];

  await prisma.notification.create({
    data: {
      userId: input.userId,
      type: input.type,
      title: input.title,
      body: input.body,
      channel: channels.includes("WHATSAPP")
        ? "WHATSAPP"
        : channels.includes("EMAIL")
          ? "EMAIL"
          : "IN_APP",
    },
  });

  const tasks: Promise<unknown>[] = [];
  if (channels.includes("EMAIL") && input.email) {
    tasks.push(sendEmail(input.email, input.title, input.body));
  }
  if (channels.includes("WHATSAPP") && input.phone) {
    tasks.push(sendWhatsApp(input.phone, `${input.title}\n\n${input.body}`));
  }
  await Promise.allSettled(tasks);
}

async function sendEmail(to: string, subject: string, text: string) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;
  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM ?? "StokvelHub <noreply@stokvelhub.co.za>",
        to,
        subject,
        text,
      }),
    });
  } catch (err) {
    console.error("Email send failed", err);
  }
}

async function sendWhatsApp(phone: string, message: string) {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneId) return;

  // Normalise SA numbers to international format without "+".
  let to = phone.replace(/\D/g, "");
  if (to.startsWith("0")) to = `27${to.slice(1)}`;

  try {
    await fetch(`https://graph.facebook.com/v20.0/${phoneId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { body: message },
      }),
    });
  } catch (err) {
    console.error("WhatsApp send failed", err);
  }
}
