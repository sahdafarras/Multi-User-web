import prisma from "../../../../lib/prisma";
import { getSession } from "next-auth/react";
import { uploadMultiple, runMiddleware } from "../../../../lib/multer";
import fs from 'fs';
import path from 'path';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  const session = await getSession({ req });
  const { id } = req.query;

  if (!session) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  if (session.user.role !== "admin") {
    return res.status(403).json({ message: "Forbidden" });
  }

  // GET single product
  if (req.method === "GET") {
    try {
      const product = await prisma.product.findUnique({
        where: { id },
      });

      if (!product) {
        return res.status(404).json({ message: "Produk tidak ditemukan" });
      }

      return res.status(200).json(product);
    } catch (error) {
      return res.status(500).json({ message: "Gagal mengambil data produk" });
    }
  }

  // PUT update product with images
  if (req.method === "PUT") {
    try {
      // Cek apakah produk ada
      const existingProduct = await prisma.product.findUnique({
        where: { id },
      });

      if (!existingProduct) {
        return res.status(404).json({ message: "Produk tidak ditemukan" });
      }

      // Jalankan middleware multer
      await runMiddleware(req, res, uploadMultiple);

      const { name, description, price, category, material, stock, isFeatured, existingImages } = req.body;
      
      // Parse existingImages (kalau dikirim sebagai string JSON)
      let parsedExistingImages = [];
      if (existingImages) {
        try {
          parsedExistingImages = JSON.parse(existingImages);
        } catch {
          parsedExistingImages = [];
        }
      }

      // Buat URL untuk gambar baru
      const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
      const newImageUrls = req.files ? req.files.map(file => {
        return `${baseUrl}/uploads/products/${file.filename}`;
      }) : [];

      // Gabungkan gambar lama dan baru
      const allImages = [...parsedExistingImages, ...newImageUrls];

      // Update produk
      const product = await prisma.product.update({
        where: { id },
        data: {
          name: String(name),
          description: String(description),
          price: parseFloat(price),
          category: String(category),
          material: String(material),
          stock: parseInt(stock),
          images: allImages,
          isFeatured: isFeatured === 'true' || isFeatured === true,
        },
      });

      // Hapus gambar lama yang tidak dipakai lagi (opsional)
      // Bisa diimplementasikan kalau mau

      return res.status(200).json({ 
        message: "Produk berhasil diupdate", 
        product 
      });

    } catch (error) {
      console.error("Error updating product:", error);
      
      // Hapus file baru kalau error
      if (req.files && req.files.length > 0) {
        req.files.forEach(file => {
          try {
            fs.unlinkSync(file.path);
          } catch (e) {}
        });
      }
      
      return res.status(500).json({ message: "Gagal mengupdate produk" });
    }
  }

  // DELETE product
  if (req.method === "DELETE") {
    try {
      const product = await prisma.product.findUnique({
        where: { id },
      });

      if (!product) {
        return res.status(404).json({ message: "Produk tidak ditemukan" });
      }

      // Hapus gambar-gambar dari filesystem
      if (product.images && product.images.length > 0) {
        product.images.forEach(imageUrl => {
          // Extract filename dari URL
          const filename = imageUrl.split('/').pop();
          const filePath = path.join(process.cwd(), 'public', 'uploads', 'products', filename);
          try {
            if (fs.existsSync(filePath)) {
              fs.unlinkSync(filePath);
            }
          } catch (e) {
            console.error("Gagal hapus file:", e);
          }
        });
      }

      // Hapus dari database
      await prisma.product.delete({
        where: { id },
      });

      return res.status(200).json({ message: "Produk berhasil dihapus" });
    } catch (error) {
      console.error("Error deleting product:", error);
      return res.status(500).json({ message: "Gagal menghapus produk" });
    }
  }

  return res.status(405).json({ message: "Method not allowed" });
}