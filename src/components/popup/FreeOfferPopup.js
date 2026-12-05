"use client";

import { useState } from "react";
import { Loader2, Download, X, Sparkles } from "lucide-react";

export default function FreeOfferPopup({ isOpen, setIsOpen }) {
  const [form, setForm] = useState({ name: "", email: "" });
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState("");
  const [alreadyClaimed, setAlreadyClaimed] = useState(false);
  const [error, setError] = useState("");

  const handleClose = () => {
    setIsOpen(false);
    try {
      sessionStorage.setItem("free_popup_dismissed", "true");
    } catch {
      // sessionStorage can be unavailable in private browsing.
    }
  };

  const handleChange = (field, value) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setProcessing(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: "N/A",
          product: "BlackDiamond_Free",
          price: 0,
          paymentMethod: "free",
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message || "Something went wrong.");

      setDownloadUrl(data.downloadLink || "");
      setAlreadyClaimed(Boolean(data.alreadyClaimed));
      setSuccess(true);

      try {
        localStorage.setItem("bd_free_claimed", "true");
      } catch {
        // localStorage can be unavailable in private browsing.
      }

      if (data.downloadLink) {
        window.open(data.downloadLink, "_blank", "noopener,noreferrer");
      }
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-5 bg-black/67 animate-in fade-in duration-200 font-sans">
      <div className="relative w-full max-w-[540px] bg-[radial-gradient(circle_at_50%_0%,#161c28_0%,#080a0f_100%)] border-[1.5px] border-[#d4af37]/45 rounded-[24px] shadow-[0_25px_60px_rgba(0,0,0,0.95),0_0_40px_rgba(212,175,55,0.2)] overflow-hidden">
        {/* Close Button */}
        <button
          onClick={handleClose}
          aria-label="Close free download popup"
          className="absolute top-[18px] right-[20px] bg-white/[0.08] border border-white/15 text-[#bbb] w-[38px] h-[38px] rounded-full text-[20px] cursor-pointer flex items-center justify-center z-10 transition-all duration-250 hover:bg-[#ff416c] hover:text-white hover:border-[#ff416c]"
        >
          <X size={18} />
        </button>

        {/* Media & Diamond Section */}
        <div className="w-full min-h-[250px] px-5 pt-[26px] pb-5 bg-[radial-gradient(circle_at_center,#1b2336_0%,#0a0e17_100%)] flex flex-col items-center justify-center relative border-b border-[#d4af37]/20">
          <div className="text-[80px] drop-shadow-[0_0_25px_rgba(0,208,255,0.85)] animate-zoom-pulse">
            💎
          </div>
          <div className="mt-3 font-serif text-center leading-[1.4]">
            <span className="block text-[14px] font-bold text-[#f7d070] tracking-[2px] drop-shadow-[0_0_10px_rgba(247,208,112,0.5)]">
              BLACK DIAMOND SPECIAL AI
            </span>
            <span className="block text-[13px] font-extrabold text-[#ffd700] tracking-[3px] mt-1">
              VERSION 9.5
            </span>
          </div>
        </div>

        {/* Content Area */}
        <div className="px-[36px] pt-[28px] pb-[34px] text-center">
          {success ? (
            /* ================= SUCCESS STATE ================= */
            <>
              <span className="inline-block bg-[linear-gradient(135deg,#10b981,#047857)] text-white text-[11px] font-extrabold px-[18px] py-[6px] rounded-full tracking-[1.5px] uppercase shadow-[0_0_15px_rgba(16,185,129,0.35)] mb-4">
                Download Ready
              </span>

              <h2 className="font-serif font-extrabold text-white leading-[1.3] mb-4">
                <span className="block text-[24px] bg-[linear-gradient(90deg,#ffe28a,#d4af37,#ff9900)] bg-clip-text text-transparent tracking-[1px]">
                  {alreadyClaimed ? "Already Claimed!" : "Your Free Copy Is Ready!"}
                </span>
                <span className="block text-[18px] text-[#f1f5f9] tracking-[1.5px] mt-1.5">
                  Download Software Package
                </span>
              </h2>

              <div className="bg-white/[0.03] border border-[#d4af37]/20 rounded-[12px] p-[14px_18px] mb-[22px] text-left">
                <p className="text-[12px] text-[#94a3b8] leading-[1.5]">
                  {alreadyClaimed
                    ? "This email has already claimed the free version. You can access your files below at any time."
                    : "Your details have been saved and your download link is ready."}
                </p>
              </div>

              {downloadUrl ? (
                <a
                  href={downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-3 w-full p-4 rounded-[12px] border border-[#ffd700]/40 bg-[linear-gradient(90deg,#d4af37_0%,#aa7c11_100%)] text-[#0b0e14] text-[16px] font-extrabold tracking-[0.5px] uppercase cursor-pointer no-underline shadow-[0_8px_25px_rgba(212,175,55,0.35)] transition-all duration-300 hover:bg-[linear-gradient(90deg,#ffe28a_0%,#c49219_100%)] hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(212,175,55,0.5)]"
                >
                  <Download className="w-5 h-5" />
                  <span>Open Download Link</span>
                </a>
              ) : (
                <p className="text-[13px] text-[#94a3b8]">
                  Contact support to receive your download link.
                </p>
              )}

              <div className="mt-4 text-[12px] text-[#64748b]">
                Instant Secure Access &bull; Installation Guide Included
              </div>
            </>
          ) : (
            /* ================= NAME + EMAIL FORM ================= */
            <>
              <span className="inline-block bg-[linear-gradient(135deg,#d4af37,#85581a)] text-[#000] text-[11px] font-extrabold px-[18px] py-[6px] rounded-full tracking-[1.5px] uppercase shadow-[0_0_15px_rgba(212,175,55,0.4)] mb-4">
                Exclusive VIP Invitation
              </span>

              <h2 className="font-serif font-extrabold text-white leading-[1.3] mb-[14px]">
                <span className="block text-[24px] bg-[linear-gradient(90deg,#ffe28a,#d4af37,#ff9900)] bg-clip-text text-transparent tracking-[1px]">
                  Unlock VIP Access
                </span>
                <span className="block text-[20px] text-[#f1f5f9] tracking-[1.5px] mt-1.5">
                  To Precision Signals
                </span>
              </h2>

              <p className="text-[14px] text-[#a0aec0] leading-[1.6] mb-[22px]">
                Enter your name and email to get instant access to our
                institutional-grade AI engine — completely free.
              </p>

              <form onSubmit={handleSubmit} className="space-y-3 text-left">
                <div>
                  <label
                    htmlFor="free-name"
                    className="mb-1.5 block text-[11px] font-bold uppercase tracking-[1.5px] text-[#f7d070]"
                  >
                    Full Name
                  </label>
                  <input
                    id="free-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    placeholder="John Doe"
                    className="w-full rounded-[12px] border border-[#d4af37]/30 bg-white/[0.04] px-4 py-3 text-[14px] text-white placeholder:text-[#64748b] outline-none transition focus:border-[#d4af37]/70 focus:ring-2 focus:ring-[#d4af37]/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="free-email"
                    className="mb-1.5 block text-[11px] font-bold uppercase tracking-[1.5px] text-[#f7d070]"
                  >
                    Email Address
                  </label>
                  <input
                    id="free-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    placeholder="john@example.com"
                    className="w-full rounded-[12px] border border-[#d4af37]/30 bg-white/[0.04] px-4 py-3 text-[14px] text-white placeholder:text-[#64748b] outline-none transition focus:border-[#d4af37]/70 focus:ring-2 focus:ring-[#d4af37]/20"
                  />
                </div>

                {error && (
                  <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-[12px] font-medium text-rose-300">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={processing}
                  className="flex w-full items-center justify-center gap-3 rounded-[12px] border border-[#ffd700]/40 bg-[linear-gradient(90deg,#d4af37_0%,#aa7c11_100%)] p-4 text-[16px] font-extrabold uppercase tracking-[1px] text-[#0b0e14] shadow-[0_8px_25px_rgba(212,175,55,0.35)] transition-all duration-300 hover:bg-[linear-gradient(90deg,#ffe28a_0%,#c49219_100%)] hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(212,175,55,0.5)] disabled:cursor-not-allowed disabled:opacity-75"
                >
                  {processing ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span>Preparing Download...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-5 w-5" />
                      <span>Get Free Download</span>
                    </>
                  )}
                </button>
              </form>

              <div className="mt-4 text-[12px] text-[#64748b]">
                No account needed &bull; Instant Secure Access
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
