"use client";

import { useState } from "react";
import { UploadCloud } from "lucide-react";
import { toast } from "sonner";

export default function HomePage() {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState("");
  const [summary, setSummary] = useState("");

  const sendEmails = async () => {
    if (!subject || !message || !file) {
      toast.error("All fields are required");
      return;
    }

    setLoading(true);
    setSummary("");
    setProgress("Uploading...");

    const formData = new FormData();
    formData.append("subject", subject);
    formData.append("message", message);
    formData.append("file", file);

    const res = await fetch("/api/send-bulk-email", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();

    if (data?.success) {
      toast.success("Bulk email sending completed");

      setProgress("Completed Successfully");

      setSummary(
        `Success: ${data.successCount} | Failed: ${data.failedCount}`
      );
    } else {
      toast.error(data?.error || "Sending failed");
    }

    if (data?.success) {
      toast.success("Bulk email sending completed");
      setSummary(
        `Success: ${data.successCount} | Failed: ${data.failedCount}`
      );
    } else {
      toast.error("Sending failed");
    }

    setLoading(false);
  };

  return (
    <main className="min-h-screen bg-zinc-950 p-6">
      <div className="max-w-5xl mx-auto">
        <div className="grid md:grid-cols-[250px_1fr] gap-6">
          <aside className="bg-zinc-900 rounded-2xl p-5 border border-zinc-800">
            <h2 className="text-xl font-bold mb-6">MailLite</h2>

            <div className="space-y-3">
              <div className="bg-zinc-800 p-3 rounded-xl">Campaign</div>
              <div className="bg-zinc-900 p-3 rounded-xl border border-zinc-800">
                Settings
              </div>
            </div>
          </aside>

          <section className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800">
            <h1 className="text-3xl font-bold mb-6">
              Bulk Email Campaign
            </h1>

            <div className="space-y-5">
              <input
                className="w-full bg-zinc-800 p-4 rounded-xl"
                placeholder="Email Subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />

              <textarea
                className="w-full bg-zinc-800 p-4 rounded-xl h-40"
                placeholder="Write your HTML email message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />

              <label className="border-2 border-dashed border-zinc-700 rounded-2xl p-10 flex flex-col items-center justify-center cursor-pointer hover:border-zinc-500 transition">
                <UploadCloud className="w-10 h-10 mb-4" />
                <span>Upload CSV or TXT email list</span>

                <input
                  type="file"
                  className="hidden"
                  accept=".csv,.txt"
                  onChange={(e) =>
                    setFile(e.target.files?.[0] || null)
                  }
                />
              </label>

              {file && (
                <div className="text-sm text-zinc-400">
                  Selected: {file.name}
                </div>
              )}

              <button
                onClick={sendEmails}
                disabled={loading}
                className="bg-white text-black px-6 py-3 rounded-xl font-semibold hover:opacity-90 transition"
              >
                {loading ? "Sending..." : "Send Bulk Emails"}
              </button>

              {progress && (
                <div className="bg-zinc-800 p-4 rounded-xl text-sm">
                  {progress}
                </div>
              )}

              {summary && (
                <div className="bg-green-900/30 border border-green-700 p-4 rounded-xl">
                  {summary}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}