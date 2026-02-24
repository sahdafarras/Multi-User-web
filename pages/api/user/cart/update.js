import prisma from "../../../../lib/prisma";
import { getSession } from "next-auth/react";

export default async function handler(req, res) {
  if (req.method !== "PUT") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const session = await getSession({ req });

  if (!session) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const { itemId, quantity } = req.body;
  const userId = session.user.id;

  if (!itemId || quantity === undefined) {
    return res.status(400).json({ message: "Item ID dan quantity wajib diisi" });
  }

  if (quantity < 0) {
    return res.status(400).json({ message: "Quantity tidak boleh negatif" });
  }

  try {
    // Cek apakah item ada di cart user
    const cartItem = await prisma.cartItem.findFirst({
      where: {
        id: itemId,
        cart: {
          userId,
        },
      },
      include: {
        product: true,
      },
    });

    if (!cartItem) {
      return res.status(404).json({ message: "Item tidak ditemukan di keranjang" });
    }

    // Jika quantity = 0, hapus item
    if (quantity === 0) {
      await prisma.cartItem.delete({
        where: { id: itemId },
      });

      return res.status(200).json({
        message: "Item dihapus dari keranjang",
        deleted: true,
      });
    }

    // Cek stok produk
    if (cartItem.product.stock < quantity) {
      return res.status(400).json({ message: "Stok tidak mencukupi" });
    }

    // Update quantity
    const updatedItem = await prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity },
      include: {
        product: true,
      },
    });

    return res.status(200).json({
      message: "Keranjang berhasil diupdate",
      item: updatedItem,
    });
  } catch (error) {
    console.error("Error updating cart:", error);
    return res.status(500).json({ message: "Gagal mengupdate keranjang" });
  }
}