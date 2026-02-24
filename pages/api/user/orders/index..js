import prisma from "../../../../lib/prisma";
import { getSession } from "next-auth/react";

export default async function handler(req, res) {
  const session = await getSession({ req });

  if (!session) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const userId = session.user.id;

  // GET user's orders
  if (req.method === "GET") {
    try {
      const orders = await prisma.transaction.findMany({
        where: { userId },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      return res.status(200).json(orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      return res.status(500).json({ message: "Gagal mengambil data pesanan" });
    }
  }

  // POST create new order (checkout)
  if (req.method === "POST") {
    const { shippingAddress, phoneNumber, notes } = req.body;

    if (!shippingAddress || !phoneNumber) {
      return res.status(400).json({ message: "Alamat dan nomor telepon wajib diisi" });
    }

    try {
      // Ambil cart user
      const cart = await prisma.cart.findUnique({
        where: { userId },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });

      if (!cart || cart.items.length === 0) {
        return res.status(400).json({ message: "Keranjang belanja kosong" });
      }

      // Hitung total
      const subtotal = cart.items.reduce((sum, item) => {
        return sum + (item.product.price * item.quantity);
      }, 0);

      // Generate invoice number
      const invoiceNumber = `INV/${new Date().getFullYear()}/${String(new Date().getMonth() + 1).padStart(2, '0')}/${String(new Date().getDate()).padStart(2, '0')}/${Math.random().toString(36).substring(2, 10).toUpperCase()}`;

      // Buat transaction
      const transaction = await prisma.transaction.create({
        data: {
          invoiceNumber,
          userId,
          subtotal,
          totalAmount: subtotal, // Sementara belum termasuk ongkir
          status: "pending",
          shippingAddress,
          phoneNumber,
          notes,
          items: {
            create: cart.items.map(item => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.product.price,
            })),
          },
        },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });

      // Kurangi stok produk
      for (const item of cart.items) {
        await prisma.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });
      }

      // Kosongkan cart
      await prisma.cartItem.deleteMany({
        where: { cartId: cart.id },
      });

      return res.status(201).json({
        message: "Pesanan berhasil dibuat",
        order: transaction,
      });
    } catch (error) {
      console.error("Error creating order:", error);
      return res.status(500).json({ message: "Gagal membuat pesanan" });
    }
  }

  return res.status(405).json({ message: "Method not allowed" });
}