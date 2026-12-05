import {
  getOrders,
  addOrder,
  hasClaimedFreeProduct,
} from "@/lib/googleSheet";

const FREE_PRODUCT = "BlackDiamond_Free";
const FREE_DOWNLOAD_LINK =
  "https://drive.google.com/drive/folders/1wiEiIECiBPi3W5K3TCf8OwbuAtgEao8P?usp=sharing";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get("email");

    const data = await getOrders();

    // If an email query parameter is passed, check if they already ordered "BlackDiamond_Free"
    if (email) {
      const hasDownloaded = await hasClaimedFreeProduct(email, data);

      return Response.json({
        success: true,
        hasDownloaded,
        ...(hasDownloaded ? { downloadLink: FREE_DOWNLOAD_LINK } : {}),
      });
    }

    // Otherwise, return all orders sorted by newest first
    if (Array.isArray(data)) {
      data.sort((a, b) => {
        const dateA = new Date(
          a["Created At"] || a.createdAt || a["CREATED AT"] || 0,
        );
        const dateB = new Date(
          b["Created At"] || b.createdAt || a["CREATED AT"] || 0,
        );
        return dateB - dateA;
      });
    }

    return Response.json({ success: true, data });
  } catch (error) {
    return Response.json(
      { success: false, message: error.message },
      { status: 500 },
    );
  }
}

export async function POST(req) {
  try {
    const { uid, name, email, phone, product, price, paymentMethod } =
      await req.json();

    const isFree = product === FREE_PRODUCT;
    const cleanName = String(name || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();

    if (!cleanName || !cleanEmail || !product) {
      return Response.json(
        { success: false, message: "Missing required fields." },
        { status: 400 },
      );
    }

    if (!EMAIL_PATTERN.test(cleanEmail)) {
      return Response.json(
        { success: false, message: "Please enter a valid email address." },
        { status: 400 },
      );
    }

    // Free downloads only need a name and email. Paid orders still need a phone.
    if (!isFree && !String(phone || "").trim()) {
      return Response.json(
        { success: false, message: "Missing required fields." },
        { status: 400 },
      );
    }

    // A free download is tied to the email address, not an account.
    if (isFree) {
      const alreadyClaimed = await hasClaimedFreeProduct(cleanEmail);

      if (alreadyClaimed) {
        return Response.json({
          success: true,
          alreadyClaimed: true,
          downloadLink: FREE_DOWNLOAD_LINK,
        });
      }
    }

    const orderId = await addOrder({
      uid: uid || "guest",
      name: cleanName,
      email: cleanEmail,
      phone: String(phone || "").trim() || "N/A",
      product,
      price: isFree ? 0 : (price ?? 0),
      paymentMethod: isFree ? "free" : paymentMethod || "card",
    });

    return Response.json({
      success: true,
      orderId,
      ...(isFree ? { downloadLink: FREE_DOWNLOAD_LINK } : {}),
    });
  } catch (error) {
    return Response.json(
      { success: false, message: error.message },
      { status: 500 },
    );
  }
}
