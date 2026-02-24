import prisma from "../../../../lib/prisma";
import { getSession } from "next-auth/react";

export default async function handler(req, res) {
  const session = await getSession({ req });

  if (!session) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const { id } = req.query;
  const userId = session.user.id;

  // GET single order
  if (req.method === "GET") {
    try {
      const order = await prisma.transaction.findFirst({
        where: {
          id,
          userId, // Pastikan order milik user ini
        },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });

      if (!order) {
        return res.status(404).json({ message: "Pesanan tidak ditemukan" });
      }

      return res.status(200).json(order);
    } catch (error) {
      console.error("Error fetching order:", error);
      return res.status(500).json({ message: "Gagal mengambil data pesanan" });
    }
  }

  return res.status(405).json({ message: "Method not allowed" });
}