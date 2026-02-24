import { useState, useEffect } from "react";
import { getSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/router";

export default function ProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      // Ambil produk dari API admin (sementara)
      const res = await fetch("/api/admin/products");
      
      if (!res.ok) {
        throw new Error("Gagal mengambil produk");
      }
      
      const data = await res.json();
      setProducts(data);
    } catch (error) {
      console.error("Error fetching products:", error);
      setError("Gagal memuat produk");
    } finally {
      setIsLoading(false);
    }
  };

  const addToCart = async (productId) => {
    // Cek login dulu
    const session = await getSession();
    if (!session) {
      router.push("/login");
      return;
    }

    setAddingToCart(productId);
    setError("");

    try {
      const res = await fetch("/api/user/cart/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity: 1 }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Gagal menambah ke keranjang");
      }

      alert("Produk ditambahkan ke keranjang!");
    } catch (error) {
      setError(error.message);
    } finally {
      setAddingToCart(null);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-pink-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-pink-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900">✨ Koleksi Glimzy</h1>
            <Link href="/cart" className="text-pink-600 hover:text-pink-700 relative">
              🛒 Keranjang
            </Link>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="bg-red-50 border-l-4 border-red-500 p-4">
            <p className="text-red-700">{error}</p>
          </div>
        </div>
      )}

      {/* Products Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {products.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-500">Belum ada produk</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <div key={product.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-lg transition">
                <div className="h-48 bg-gray-200">
                  {product.images && product.images[0] ? (
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      📸 No Image
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-1">{product.name}</h3>
                  <p className="text-sm text-gray-600 mb-2 line-clamp-2">{product.description}</p>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-pink-600 font-bold">{formatPrice(product.price)}</span>
                    <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                      Stok: {product.stock}
                    </span>
                  </div>
                  <button
                    onClick={() => addToCart(product.id)}
                    disabled={addingToCart === product.id || product.stock === 0}
                    className={`w-full py-2 rounded-lg transition ${
                      product.stock > 0
                        ? "bg-pink-600 text-white hover:bg-pink-700"
                        : "bg-gray-300 text-gray-500 cursor-not-allowed"
                    }`}
                  >
                    {addingToCart === product.id 
                      ? "Menambah..." 
                      : product.stock > 0 
                        ? "🛒 Tambah ke Keranjang" 
                        : "Stok Habis"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export async function getServerSideProps(context) {
  return {
    props: {},
  };
}