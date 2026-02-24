import { getSession } from "next-auth/react";

export default async function handler(req, res) {
  console.log("🔍 DEBUG SESSION API DIPANGGIL");
  
  try {
    // Coba ambil session
    const session = await getSession({ req });
    
    console.log("Session result:", session ? "ADA" : "TIDAK ADA");
    
    // Kirim response lengkap
    res.status(200).json({
      success: true,
      hasSession: !!session,
      session: session,
      cookies: req.cookies,
      headers: req.headers,
      env: {
        hasSecret: !!process.env.NEXTAUTH_SECRET,
        hasUrl: !!process.env.NEXTAUTH_URL,
        nodeEnv: process.env.NODE_ENV
      }
    });
  } catch (error) {
    console.error("Error debugging session:", error);
    res.status(500).json({
      success: false,
      error: error.message,
      stack: error.stack
    });
  }
}