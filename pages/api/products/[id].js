import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import Link from "next/link";
import Image from "next/image";

export default function ProductDetailPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { id } = router.query;
  
  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [activeTab, setActiveTab] = useState("description");

  useEffect(() => {
    if (id) {
      fetchProduct();
    }
  }, [id]);

  const fetchProduct = async () => {
    try {
      const res = await fetch(`/api/products/${id}`);
      const data = await res.json();
      setProduct(data);
    } catch (error) {
      console.error("Error fetching product:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const addToCart = async () => {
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
          quantity,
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

  const buyNow = async () => {
    await addToCart();
    router.push("/cart");
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);
  };

  const renderStars = (rating) => {
    return [...Array(5)].map((_, i) => (
      <svg
        key={i}
        className={`h-5 w-5 ${i < Math.floor(rating) ? "text-yellow-400" : "text-gray-300"}`}
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-pink-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-pink-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Produk Tidak Ditemukan</h1>
          <Link href="/products" className="text-pink-600 hover:text-pink-700">
            ← Kembali ke Produk
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-pink-50">
      {/* Breadcrumb */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-2 text-sm">
            <Link href="/" className="text-gray-500 hover:text-pink-600">Home</Link>
            <span className="text-gray-400">/</span>
            <Link href="/products" className="text-gray-500 hover:text-pink-600">Products</Link>
            <span className="text-gray-400">/</span>
            <span className="text-gray-900">{product.name}</span>
          </div>
        </div>
      </div>

      {/* Product Detail */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8">
            {/* Image Gallery */}
            <div>
              <div className="aspect-square bg-gradient-to-br from-pink-50 to-purple-50 rounded-xl overflow-hidden mb-4">
                {product.images && product.images[selectedImage] ? (
                  <img
                    src={product.images[selectedImage]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-8xl text-pink-300">
                    {product.category === "kalung" && "📿"}
                    {product.category === "cincin" && "💍"}
                    {product.category === "gelang" && "⌚"}
                    {product.category === "anting" && "💎"}
                    {product.category === "liontin" && "✨"}
                  </div>
                )}
              </div>

              {/* Thumbnails */}
              {product.images && product.images.length > 1 && (
                <div className="grid grid-cols-5 gap-2">
                  {product.images.map((img, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`aspect-square rounded-lg overflow-hidden border-2 transition ${
                        selectedImage === index ? "border-pink-600" : "border-transparent"
                      }`}
                    >
                      <img
                        src={img}
                        alt={`${product.name} ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div>
              {/* Badges */}
              <div className="flex gap-2 mb-4">
                {product.isFeatured && (
                  <span className="bg-yellow-100 text-yellow-800 text-xs px-3 py-1 rounded-full">
                    ⭐ Featured
                  </span>
                )}
                <span className="bg-pink-100 text-pink-800 text-xs px-3 py-1 rounded-full">
                  {product.category}
                </span>
                <span className="bg-purple-100 text-purple-800 text-xs px-3 py-1 rounded-full">
                  {product.material}
                </span>
              </div>

              {/* Title */}
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>

              {/* Rating */}
              <div className="flex items-center gap-2 mb-4">
                <div className="flex">{renderStars(product.avgRating)}</div>
                <span className="text-sm text-gray-600">
                  ({product.totalReviews} ulasan)
                </span>
              </div>

              {/* Price */}
              <div className="mb-6">
                <span className="text-3xl font-bold text-pink-600">
                  {formatPrice(product.price)}
                </span>
                {product.stock > 0 ? (
                  <span className="ml-4 text-sm text-green-600">
                    Stok: {product.stock}
                  </span>
                ) : (
                  <span className="ml-4 text-sm text-red-600">Stok Habis</span>
                )}
              </div>

              {/* Quantity Selector */}
              {product.stock > 0 && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Jumlah
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-10 h-10 bg-gray-200 rounded-full hover:bg-gray-300"
                    >
                      -
                    </button>
                    <span className="w-16 text-center text-xl font-semibold">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                      className="w-10 h-10 bg-gray-200 rounded-full hover:bg-gray-300"
                      disabled={quantity >= product.stock}
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-4 mb-8">
                <button
                  onClick={addToCart}
                  disabled={isAdding || product.stock === 0}
                  className="flex-1 bg-pink-600 text-white py-3 rounded-lg hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  {isAdding ? "Menambahkan..." : "Tambah ke Keranjang"}
                </button>
                <button
                  onClick={buyNow}
                  disabled={product.stock === 0}
                  className="flex-1 bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  Beli Sekarang
                </button>
              </div>

              {/* Tabs */}
              <div className="border-t pt-6">
                <div className="flex gap-6 mb-4">
                  <button
                    onClick={() => setActiveTab("description")}
                    className={`pb-2 font-medium ${
                      activeTab === "description"
                        ? "text-pink-600 border-b-2 border-pink-600"
                        : "text-gray-500"
                    }`}
                  >
                    Deskripsi
                  </button>
                  <button
                    onClick={() => setActiveTab("details")}
                    className={`pb-2 font-medium ${
                      activeTab === "details"
                        ? "text-pink-600 border-b-2 border-pink-600"
                        : "text-gray-500"
                    }`}
                  >
                    Detail Produk
                  </button>
                  <button
                    onClick={() => setActiveTab("reviews")}
                    className={`pb-2 font-medium ${
                      activeTab === "reviews"
                        ? "text-pink-600 border-b-2 border-pink-600"
                        : "text-gray-500"
                    }`}
                  >
                    Ulasan ({product.totalReviews})
                  </button>
                </div>

                <div className="text-gray-700">
                  {activeTab === "description" && (
                    <p className="whitespace-pre-line">{product.description}</p>
                  )}

                  {activeTab === "details" && (
                    <div className="space-y-2">
                      <p><span className="font-semibold">Kategori:</span> {product.category}</p>
                      <p><span className="font-semibold">Material:</span> {product.material}</p>
                      <p><span className="font-semibold">Stok:</span> {product.stock}</p>
                      <p><span className="font-semibold">Terjual:</span> {product.sold || 0}</p>
                    </div>
                  )}

                  {activeTab === "reviews" && (
                    <div>
                      {product.reviews && product.reviews.length > 0 ? (
                        <div className="space-y-4">
                          {product.reviews.map((review) => (
                            <div key={review.id} className="border-b pb-4">
                              <div className="flex items-center gap-2 mb-2">
                                <div className="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center">
                                  {review.user?.name?.charAt(0) || "U"}
                                </div>
                                <div>
                                  <p className="font-semibold">{review.user?.name || "User"}</p>
                                  <div className="flex">{renderStars(review.rating)}</div>
                                </div>
                              </div>
                              <p className="text-gray-600">{review.comment}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-gray-500">Belum ada ulasan untuk produk ini.</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}