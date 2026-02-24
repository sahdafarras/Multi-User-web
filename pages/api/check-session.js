import { getSession } from "next-auth/react";

export default async function handler(req, res) {
  try {
    const session = await getSession({ req });
    
    console.log("🔍 Check Session - Headers:", req.headers);
    console.log("🔍 Check Session - Cookies:", req.cookies);
    console.log("🔍 Check Session - Session:", session);

    if (!session) {
      return res.status(401).json({
        status: "unauthenticated",
        message: "Tidak ada session",
        cookies: req.cookies,
        headers: {
          cookie: req.headers.cookie,
          authorization: req.headers.authorization,
        }
      });
    }

    return res.status(200).json({
      status: "authenticated",
      session: {
        user: {
          id: session.user.id,
          email: session.user.email,
          role: session.user.role,
        },
        expires: session.expires
      }
    });
  } catch (error) {
    console.error("Error checking session:", error);
    return res.status(500).json({ error: error.message });
  }
}