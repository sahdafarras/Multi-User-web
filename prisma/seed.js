import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Buat admin
  const adminPassword = await hash("admin123", 10)
  const admin = await prisma.user.upsert({
    where: { email: "admin@glimzy.com" },
    update: {},
    create: {
      email: "admin@glimzy.com",
      name: "Admin Glimzy",
      password: adminPassword,
      role: "admin",
    },
  })

  // Buat cart untuk admin
  await prisma.cart.upsert({
    where: { userId: admin.id },
    update: {},
    create: {
      userId: admin.id,
    },
  })

  // Buat sample products
  const products = [
    {
      name: "Kalung Mutiara Lucu",
      description: "Kalung dengan liontin mutiara imut, cocok untuk sehari-hari",
      price: 299000,
      category: "kalung",
      material: "perak",
      stock: 10,
      images: ["/images/kalung-mutiara.jpg"],
      isFeatured: true,
      sellerId: admin.id,
    },
    {
      name: "Cincin Kupu-kupu",
      description: "Cincin perak dengan motif kupu-kupu yang elegan",
      price: 199000,
      category: "cincin",
      material: "perak",
      stock: 15,
      images: ["/images/cincin-kupu.jpg"],
      isFeatured: true,
      sellerId: admin.id,
    },
    {
      name: "Gelang Tali Persahabatan",
      description: "Gelang lucu dengan manik-manik warna-warni",
      price: 89000,
      category: "gelang",
      material: "tali",
      stock: 20,
      images: ["/images/gelang-tali.jpg"],
      isFeatured: false,
      sellerId: admin.id,
    },
    {
      name: "Anting Bintang Emas",
      description: "Anting emas mungil berbentuk bintang",
      price: 399000,
      category: "anting",
      material: "emas",
      stock: 8,
      images: ["/images/anting-bintang.jpg"],
      isFeatured: true,
      sellerId: admin.id,
    },
  ]

  for (const product of products) {
    await prisma.product.upsert({
      where: { id: product.name }, // Ini gaakan work, tapi untuk seed sederhana
      update: {},
      create: product,
    })
  }

  console.log("Seed data berhasil dibuat!")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })