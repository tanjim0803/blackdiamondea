"use client";

import { useEffect, useState } from "react";
import FreeOfferPopup from "./FreeOfferPopup";

/**
 * Shows the free-download popup automatically after a short delay.
 * It stays quiet once the visitor has claimed the download or dismissed it
 * during the current browser session.
 */
export default function FreeOfferPopupGlobal() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem("bd_free_claimed") === "true") return;
      if (sessionStorage.getItem("free_popup_dismissed") === "true") return;
    } catch {
      // Storage can be unavailable in private browsing.
    }

    const timer = setTimeout(() => setIsOpen(true), 7000);
    return () => clearTimeout(timer);
  }, []);

  return <FreeOfferPopup isOpen={isOpen} setIsOpen={setIsOpen} />;
}
