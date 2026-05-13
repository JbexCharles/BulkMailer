import { NextRequest } from "next/server";
import nodemailer from "nodemailer";

const delay = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    const subject = formData.get("subject") as string;
    const message = formData.get("message") as string;
    const file = formData.get("file") as File;

    if (!file) {
      return Response.json(
        { success: false, error: "No file uploaded" },
        { status: 400 }
      );
    }

    const text = await file.text();

    const emails = text
      .split(/[\n,]+/)
      .map((e) => e.trim())
      .filter(Boolean);

    const validEmails = emails.filter((email) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    );

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    let successCount = 0;
    let failedCount = 0;

    for (let i = 0; i < validEmails.length; i++) {
      const email = validEmails[i];

      try {
        await transporter.sendMail({
          from: process.env.SMTP_USER,
          to: email,
          subject,
          html: message,
        });

        successCount++;
      } catch (error) {
        failedCount++;
      }

      await delay(2000);
    }

    return Response.json({
      success: true,
      successCount,
      failedCount,
    });
  } catch (error) {
    return Response.json(
      { success: false, error: "Server error" },
      { status: 500 }
    );
  }
}