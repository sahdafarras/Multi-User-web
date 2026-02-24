import Link from "next/link";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/router";

export default function ProductCard({ product }) {
  const { data: session } = useSession();
  const router = useRouter();
  const [isAdding, setIsAdding] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  const formatPrice = (price) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);
  };

  const addToCart = async (e) => {
    e.preventDefault(); // Prevent Link navigation
    e.stopPropagation();

    if (!session) {
      router.push("/login");
      return;
    }

    setIsAdding(true);
    try {
      const res = await fetch("/api/user/cart/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          quantity: 1,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Gagal menambahkan ke keranjang");
      }

      alert("✨ Produk ditambahkan ke keranjang!");
    } catch (error) {
      alert(error.message);
    } finally {
      setIsAdding(false);
    }
  };

  const toggleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!session) {
      router.push("/login");
      return;
    }

    // TODO: Implement favorite functionality
    setIsFavorite(!isFavorite);
  };

  const categoryIcons = {
    kalung: "📿",
    cincin: "💍",
    gelang: "⌚",
    anting: "💎",
    liontin: "✨",
  };

  return (
    <div className="group relative bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
      <Link href={`/products/${product.id}`}>
        {/* Product Image */}
        <div className="relative h-64 bg-gradient-to-br from-pink-50 to-purple-50 overflow-hidden">
          {product.images && product.images.length > 0 ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              onError={(e) => {
                e.target.src = "/images/default-product.jpg";
              }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-6xl text-pink-300">
              {categoryIcons[product.category] || "💎"}
            </div>
          )}

          {/* Badge Featured */}
          {product.isFeatured && (
            <div className="absolute top-2 left-2 bg-yellow-400 text-xs font-bold px-2 py-1 rounded-full shadow-lg">
              ⭐ Featured
            </div>
          )}

          {/* Badge Category */}
          <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm text-xs px-2 py-1 rounded-full shadow-lg">
            {categoryIcons[product.category] || "📦"} {product.category}
          </div>

          {/* Quick Action Buttons (appear on hover) */}
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
            <button
              onClick={addToCart}
              disabled={isAdding || product.stock === 0}
              className="bg-pink-600 text-white p-3 rounded-full hover:bg-pink-700 transform hover:scale-110 transition disabled:opacity-50 disabled:cursor-not-allowed"
              title="Tambah ke keranjang"
            >
              {isAdding ? (
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              ) : (
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              )}
            </button>
            <button
              onClick={toggleFavorite}
              className="bg-white text-pink-600 p-3 rounded-full hover:bg-pink-50 transform hover:scale-110 transition"
              title="Tambah ke wishlist"
            >
              <svg className={`h-5 w-5 ${isFavorite ? "fill-pink-600" : "fill-none"}`} stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </button>
          </div>

          {/* Stock Badge */}
          {product.stock === 0 && (
            <div className="absolute bottom-2 left-2 right-2 bg-red-500 text-white text-center text-sm py-1 rounded-full">
              Stok Habis
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="p-4">
          <h3 className="font-semibold text-gray-900 mb-1 line-clamp-1 group-hover:text-pink-600 transition">
            {product.name}
          </h3>
          
          <p className="text-sm text-gray-600 mb-2 line-clamp-2">
            {product.description}
          </p>

          <div className="flex items-center justify-between mb-2">
            <span className="text-pink-600 font-bold text-lg">
              {formatPrice(product.price)}
            </span>
            <span className="text-xs bg-gray-100 px-2 py-1 rounded-full">
              {product.material}
            </span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center text-gray-500">
              <svg className="h-4 w-4 text-yellow-400 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span>{product.avgRating?.toFixed(1) || "0.0"}</span>
              <span className="mx-1">•</span>
              <span>{product.totalReviews || 0} reviews</span>
            </div>
            {product.stock > 0 && product.stock <= 5 && (
              <span className="text-orange-500 text-xs">
                Sisa {product.stock}
              </span>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
}