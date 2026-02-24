import prisma from "../../../../lib/prisma";
import { getSession } from "next-auth/react";
import { hash, compare } from "bcryptjs";

export default async function handler(req, res) {
  const session = await getSession({ req });

  // Cek authentication
  if (!session) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const userId = session.user.id;

  // GET user profile
  if (req.method === "GET") {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          image: true,
          createdAt: true,
          // Jangan sertakan password
        },
      });

      if (!user) {
        return res.status(404).json({ message: "User tidak ditemukan" });
      }

      // Hitung statistik user
      const cartCount = await prisma.cartItem.count({
        where: {
          cart: {
            userId: userId
          }
        }
      });

      const ordersCount = await prisma.transaction.count({
        where: { userId }
      });

      const favoriteCount = await prisma.favorite.count({
        where: { userId }
      });

      return res.status(200).json({
        ...user,
        stats: {
          cartCount,
          ordersCount,
          favoriteCount
        }
      });
    } catch (error) {
      console.error("Error fetching profile:", error);
      return res.status(500).json({ message: "Gagal mengambil data profil" });
    }
  }

  // PUT update profile
  if (req.method === "PUT") {
    const { name, currentPassword, newPassword } = req.body;

    try {
      const updateData = {};

      // Update name jika ada
      if (name) {
        updateData.name = name;
      }

      // Update password jika ada
      if (currentPassword && newPassword) {
        // Ambil user dengan password
        const user = await prisma.user.findUnique({
          where: { id: userId }
        });

        // Verifikasi password lama
        const isValid = await compare(currentPassword, user.password);
        if (!isValid) {
          return res.status(400).json({ message: "Password saat ini salah" });
        }

        // Hash password baru
        updateData.password = await hash(newPassword, 10);
      }

      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: updateData,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          image: true,
        },
      });

      return res.status(200).json({
        message: "Profil berhasil diupdate",
        user: updatedUser,
      });
    } catch (error) {
      console.error("Error updating profile:", error);
      return res.status(500).json({ message: "Gagal mengupdate profil" });
    }
  }

  return res.status(405).json({ message: "Method not allowed" });
}