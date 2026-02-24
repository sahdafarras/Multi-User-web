import prisma from "../../../lib/prisma";
import { hash } from "bcryptjs";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const { name, email, password, role = "user" } = req.body;

  // Validasi input
  if (!email || !password) {
    return res.status(400).json({ message: "Email dan password wajib diisi" });
  }

  try {
    // Cek apakah email sudah terdaftar
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({ message: "Email sudah terdaftar" });
    }

    // Hash password
    const hashedPassword = await hash(password, 10);

    // Buat user baru
    const newUser = await prisma.user.create({
      data: {
        name: name || "",
        email,
        password: hashedPassword,
        role,
      },
    });

    // Buat cart otomatis untuk user
    await prisma.cart.create({
      data: {
        userId: newUser.id
      }
    });

    // Hapus password dari response
    const { password: _, ...userWithoutPassword } = newUser;

    res.status(201).json({ 
      message: "User berhasil dibuat", 
      user: userWithoutPassword 
    });
  } catch (error) {
    console.error("Error creating user:", error);
    res.status(500).json({ message: "Terjadi kesalahan pada server" });
  }
}