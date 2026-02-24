import prisma from "../../../../lib/prisma";
import { getSession } from "next-auth/react";

export default async function handler(req, res) {
  // Set header JSON
  res.setHeader('Content-Type', 'application/json');

  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    const session = await getSession({ req });

    if (!session) {
      return res.status(401).json({ message: "Silakan login terlebih dahulu" });
    }

    const { productId, quantity = 1 } = req.body;
    const userId = session.user.id;

    if (!productId) {
      return res.status(400).json({ message: "Product ID wajib diisi" });
    }

    // Cek apakah product ada
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return res.status(404).json({ message: "Produk tidak ditemukan" });
    }

    if (product.stock < quantity) {
      return res.status(400).json({ message: "Stok tidak mencukupi" });
    }

    // Cari atau buat cart
    let cart = await prisma.cart.findUnique({
      where: { userId },
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: { userId },
      });
    }

    // Cek apakah produk sudah ada di cart
    const existingItem = await prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId,
        },
      },
    });

    let cartItem;
    if (existingItem) {
      // Update quantity
      cartItem = await prisma.cartItem.update({
        where: {
          cartId_productId: {
            cartId: cart.id,
            productId,
          },
        },
        data: {
          quantity: existingItem.quantity + quantity,
        },
        include: {
          product: true,
        },
      });
    } else {
      // Tambah item baru
      cartItem = await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId,
          quantity,
        },
        include: {
          product: true,
        },
      });
    }

    return res.status(200).json({
      message: "Produk berhasil ditambahkan ke keranjang",
      item: cartItem,
    });
  } catch (error) {
    console.error("Error adding to cart:", error);
    return res.status(500).json({ message: "Gagal menambahkan ke keranjang" });
  }
}