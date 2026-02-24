import { useState, useEffect } from "react";
import { getSession, useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/router";

export default function CartPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [cart, setCart] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const res = await fetch("/api/user/cart");
      const data = await res.json();
      setCart(data);
    } catch (error) {
      console.error("Error fetching cart:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 0) return;
    
    setUpdating(itemId);
    try {
      const res = await fetch("/api/user/cart/update", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId, quantity: newQuantity }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message);
      }

      if (data.deleted) {
        // Item dihapus, refresh cart
        fetchCart();
      } else {
        // Update cart state
        setCart(prev => ({
          ...prev,
          items: prev.items.map(item => 
            item.id === itemId 
              ? { ...item, quantity: newQuantity }
              : item
          ),
        }));
      }
    } catch (error) {
      alert(error.message);
    } finally {
      setUpdating(null);
    }
  };

  const removeItem = async (itemId) => {
    if (!confirm("Hapus item dari keranjang?")) return;

    setUpdating(itemId);
    try {
      const res = await fetch(`/api/user/cart/remove?itemId=${itemId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message);
      }

      // Refresh cart
      fetchCart();
    } catch (error) {
      alert(error.message);
    } finally {
      setUpdating(null);
    }
  };

  const clearCart = async () => {
    if (!confirm("Kosongkan keranjang?")) return;

    try {
      const res = await fetch("/api/user/cart", {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message);
      }

      fetchCart();
    } catch (error) {
      alert(error.message);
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
            <h1 className="text-2xl font-bold text-gray-900">🛒 Keranjang Belanja</h1>
            <Link
              href="/products"
              className="text-pink-600 hover:text-pink-700"
            >
              ← Lanjut Belanja
            </Link>
          </div>
        </div>
      </div>

      {/* Cart Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!cart || cart.items.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="text-6xl mb-4">🛒</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Keranjang Kosong</h2>
            <p className="text-gray-600 mb-6">Yuk, tambahkan perhiasan lucu ke keranjang!</p>
            <Link
              href="/products"
              className="inline-block bg-pink-600 text-white px-6 py-3 rounded-lg hover:bg-pink-700"
            >
              Lihat Koleksi
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="p-4 bg-pink-600 text-white flex justify-between">
                  <span>Produk ({cart.totalItems} item)</span>
                  <button
                    onClick={clearCart}
                    className="text-sm bg-white text-pink-600 px-2 py-1 rounded hover:bg-pink-50"
                  >
                    Kosongkan
                  </button>
                </div>

                <div className="divide-y">
                  {cart.items.map((item) => (
                    <div key={item.id} className="p-4 flex gap-4">
                      {/* Product Image */}
                      <div className="w-24 h-24 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                        {item.product.images && item.product.images[0] ? (
                          <img
                            src={item.product.images[0]}
                            alt={item.product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400">
                            📸
                          </div>
                        )}
                      </div>

                      {/* Product Info */}
                      <div className="flex-1">
                        <Link href={`/products/${item.product.id}`}>
                          <h3 className="font-semibold text-gray-900 hover:text-pink-600">
                            {item.product.name}
                          </h3>
                        </Link>
                        <p className="text-sm text-gray-600 mt-1">
                          {item.product.material} | {item.product.category}
                        </p>
                        <p className="text-pink-600 font-bold mt-2">
                          {formatPrice(item.product.price)}
                        </p>
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex flex-col items-end gap-2">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            disabled={updating === item.id}
                            className="w-8 h-8 bg-gray-200 rounded-full hover:bg-gray-300 disabled:opacity-50"
                          >
                            -
                          </button>
                          <span className="w-8 text-center">{item.quantity}</span>
                          <button
                            onClick={() => {
                              if (item.quantity < item.product.stock) {
                                updateQuantity(item.id, item.quantity + 1);
                              } else {
                                alert(`Stok hanya tersedia ${item.product.stock}`);
                              }
                            }}
                            disabled={updating === item.id || item.quantity >= item.product.stock}
                            className="w-8 h-8 bg-gray-200 rounded-full hover:bg-gray-300 disabled:opacity-50"
                          >
                            +
                          </button>
                        </div>
                        <button
                          onClick={() => removeItem(item.id)}
                          disabled={updating === item.id}
                          className="text-sm text-red-500 hover:text-red-700"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Cart Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow p-6 sticky top-4">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Ringkasan Belanja</h2>
                
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal ({cart.totalItems} item)</span>
                    <span>{formatPrice(cart.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Ongkos Kirim</span>
                    <span>Akan dihitung nanti</span>
                  </div>
                  <div className="border-t pt-2 mt-2">
                    <div className="flex justify-between font-bold text-lg">
                      <span>Total</span>
                      <span className="text-pink-600">{formatPrice(cart.subtotal)}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => router.push("/checkout")}
                  className="w-full bg-pink-600 text-white py-3 rounded-lg hover:bg-pink-700 transition"
                >
                  Checkout
                </button>

                <p className="text-xs text-gray-500 text-center mt-4">
                  Dengan melanjutkan checkout, Anda menyetujui syarat & ketentuan yang berlaku.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export async function getServerSideProps(context) {
  const session = await getSession(context);

  if (!session) {
    return {
      redirect: {
        destination: "/login",
        permanent: false,
      },
    };
  }

  return {
    props: {},
  };
}