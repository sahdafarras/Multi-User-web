import prisma from "../../../../lib/prisma";
import { getSession } from "next-auth/react";

export default async function handler(req, res) {
  // Set header untuk memastikan response JSON
  res.setHeader('Content-Type', 'application/json');
  
  try {
    const session = await getSession({ req });

    if (!session) {
      return res.status(401).json({ message: "Unauthorized - Silakan login" });
    }

    const userId = session.user.id;

    if (req.method === "GET") {
      try {
        let cart = await prisma.cart.findUnique({
          where: { userId },
          include: {
            items: {
              include: {
                product: true,
              },
            },
          },
        });

        if (!cart) {
          cart = await prisma.cart.create({
            data: { userId },
            include: {
              items: {
                include: {
                  product: true,
                },
              },
            },
          });
        }

        const subtotal = cart.items.reduce((sum, item) => {
          return sum + (item.product.price * item.quantity);
        }, 0);

        return res.status(200).json({
          ...cart,
          subtotal,
          totalItems: cart.items.reduce((sum, item) => sum + item.quantity, 0),
        });
      } catch (error) {
        console.error("Error fetching cart:", error);
        return res.status(500).json({ message: "Gagal mengambil keranjang" });
      }
    }

    if (req.method === "DELETE") {
      try {
        await prisma.cartItem.deleteMany({
          where: {
            cart: {
              userId,
            },
          },
        });

        return res.status(200).json({ message: "Keranjang berhasil dikosongkan" });
      } catch (error) {
        console.error("Error clearing cart:", error);
        return res.status(500).json({ message: "Gagal mengosongkan keranjang" });
      }
    }

    return res.status(405).json({ message: "Method not allowed" });
  } catch (error) {
    console.error("Server error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}