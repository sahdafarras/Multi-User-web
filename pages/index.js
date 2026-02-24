import Link from "next/link";
import { useSession } from "next-auth/react";

export default function Home() {
  const { data: session } = useSession();

  return (
    <div className="min-h-screen bg-gradient-to-r from-pink-100 to-purple-100">
      {/* Navbar */}
      <nav className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-pink-600">✨ Glimzy</h1>
            </div>
            <div className="flex items-center space-x-4">
              {session ? (
                <>
                  <Link href={session.user.role === "admin" ? "/dashboard/admin" : "/dashboard/user"} 
                        className="text-gray-700 hover:text-pink-600">
                    Dashboard
                  </Link>
                  <Link href="/api/auth/signout" className="text-pink-600 hover:text-pink-800">
                    Logout
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/login" className="text-gray-700 hover:text-pink-600">
                    Login
                  </Link>
                  <Link href="/register" className="bg-pink-600 text-white px-4 py-2 rounded-md hover:bg-pink-700">
                    Daftar
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-5xl font-extrabold text-gray-900 sm:text-6xl">
            <span className="block">✨ Perhiasan Lucu & Elegan ✨</span>
            <span className="block text-pink-600 text-3xl mt-3">untuk Momen Spesialmu</span>
          </h1>
          <p className="mt-3 max-w-md mx-auto text-base text-gray-500 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl">
            Temukan koleksi perhiasan terbaik kami, dari kalung, cincin, gelang, hingga anting 
            dengan desain yang lucu dan elegan.
          </p>
          <div className="mt-5 max-w-md mx-auto sm:flex sm:justify-center md:mt-8">
            <div className="rounded-md shadow">
              <Link href="/products" className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-pink-600 hover:bg-pink-700 md:py-4 md:text-lg md:px-10">
                Lihat Koleksi
              </Link>
            </div>
          </div>
        </div>

        {/* Featured Categories */}
        <div className="mt-20">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-10">Koleksi Terbaru</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {["Kalung", "Cincin", "Gelang", "Anting"].map((category) => (
              <div key={category} className="bg-white rounded-lg shadow-lg p-6 text-center hover:shadow-xl transition">
                <div className="text-4xl mb-4">
                  {category === "Kalung" && "📿"}
                  {category === "Cincin" && "💍"}
                  {category === "Gelang" && "⌚"}
                  {category === "Anting" && "💎"}
                </div>
                <h3 className="text-xl font-semibold text-gray-900">{category}</h3>
                <p className="text-pink-600 mt-2">Lihat Semua →</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
