import prisma from "../../../lib/prisma";
import { compare } from "bcryptjs";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const { email, password } = req.body;

  try {
    // Cari user berdasarkan email
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      return res.status(401).json({ message: "Email atau password salah" });
    }

    // Verifikasi password
    const isPasswordValid = await compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: "Email atau password salah" });
    }

    // Hapus password dari response
    const { password: _, ...userWithoutPassword } = user;

    res.status(200).json({ 
      message: "Login berhasil", 
      user: userWithoutPassword 
    });
  } catch (error) {
    console.error("Error logging in:", error);
    res.status(500).json({ message: "Terjadi kesalahan pada server" });
  }
}