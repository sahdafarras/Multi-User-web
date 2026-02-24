import prisma from "../../../../lib/prisma";
import { getSession } from "next-auth/react";
import { uploadMultiple, runMiddleware } from "../../../../lib/multer";
import fs from 'fs';
import path from 'path';

export const config = {
  api: {
    bodyParser: false, // Matikan bodyParser karena kita pakai multer
  },
};

export default async function handler(req, res) {
  console.log("=".repeat(50));
  console.log("📦 API /api/admin/products dipanggil");
  console.log("Method:", req.method);
  
  try {
    // Cek session
    const session = await getSession({ req });
    
    if (!session) {
      return res.status(401).json({ 
        message: "Unauthorized - Silakan login terlebih dahulu"
      });
    }

    if (session.user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden - Hanya admin yang bisa mengakses" });
    }

    // GET all products
    if (req.method === "GET") {
      const products = await prisma.product.findMany({
        orderBy: { createdAt: "desc" },
      });
      return res.status(200).json(products);
    }

    // POST new product with images
    if (req.method === "POST") {
      try {
        // Jalankan middleware multer untuk upload files
        await runMiddleware(req, res, uploadMultiple);
        
        console.log("📝 Files uploaded:", req.files?.length || 0);
        console.log("📝 Body fields:", req.body);

        // Data dari form (req.body masih string, perlu di-parse)
        const { name, description, price, category, material, stock, isFeatured } = req.body;
        
        // Validasi
        if (!name || !description || !price || !category || !material || !stock) {
          // Hapus file yang sudah terupload kalau validasi gagal
          if (req.files && req.files.length > 0) {
            req.files.forEach(file => {
              fs.unlinkSync(file.path);
            });
          }
          return res.status(400).json({ message: "Semua field wajib diisi" });
        }

        // Buat array URL gambar
        const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
        const imageUrls = req.files ? req.files.map(file => {
          return `${baseUrl}/uploads/products/${file.filename}`;
        }) : [];

        // Simpan ke database
        const product = await prisma.product.create({
          data: {
            name: String(name),
            description: String(description),
            price: parseFloat(price),
            category: String(category),
            material: String(material),
            stock: parseInt(stock),
            images: imageUrls,
            isFeatured: isFeatured === 'true' || isFeatured === true,
            sellerId: session.user.id,
          },
        });

        console.log("✅ Produk berhasil dibuat dengan ID:", product.id);
        return res.status(201).json({ 
          message: "Produk berhasil ditambahkan", 
          product 
        });

      } catch (error) {
        console.error("❌ Error uploading:", error);
        
        // Hapus file yang sudah terupload kalau ada error
        if (req.files && req.files.length > 0) {
          req.files.forEach(file => {
            try {
              fs.unlinkSync(file.path);
            } catch (e) {
              console.error("Gagal hapus file:", e);
            }
          });
        }
        
        return res.status(500).json({ 
          message: "Gagal upload gambar", 
          error: error.message 
        });
      }
    }

    return res.status(405).json({ message: "Method not allowed" });
  } catch (error) {
    console.error("❌ Error:", error);
    return res.status(500).json({ 
      message: "Internal server error", 
      error: error.message 
    });
  }
}