import { useState, useEffect } from "react";
import { getSession } from "next-auth/react";
import Link from "next/link";

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/user/orders");
      const data = await res.json();
      setOrders(data);
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      pending: { color: "bg-yellow-100 text-yellow-800", label: "Menunggu Pembayaran" },
      paid: { color: "bg-blue-100 text-blue-800", label: "Sudah Dibayar" },
      processed: { color: "bg-purple-100 text-purple-800", label: "Diproses" },
      shipped: { color: "bg-indigo-100 text-indigo-800", label: "Dikirim" },
      delivered: { color: "bg-green-100 text-green-800", label: "Selesai" },
      cancelled: { color: "bg-red-100 text-red-800", label: "Dibatalkan" },
    };
    return statusMap[status] || { color: "bg-gray-100 text-gray-800", label: status };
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
            <h1 className="text-2xl font-bold text-gray-900">📦 Pesanan Saya</h1>
            <Link
              href="/dashboard/user"
              className="text-pink-600 hover:text-pink-700"
            >
              ← Kembali ke Dashboard
            </Link>
          </div>
        </div>
      </div>

      {/* Orders List */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {orders.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="text-6xl mb-4">📦</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Belum Ada Pesanan</h2>
            <p className="text-gray-600 mb-6">Yuk, mulai belanja perhiasan lucu!</p>
            <Link
              href="/products"
              className="inline-block bg-pink-600 text-white px-6 py-3 rounded-lg hover:bg-pink-700"
            >
              Lihat Koleksi
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const status = getStatusBadge(order.status);
              return (
                <div key={order.id} className="bg-white rounded-lg shadow overflow-hidden">
                  {/* Order Header */}
                  <div className="bg-gray-50 px-6 py-4 border-b flex flex-wrap justify-between items-center">
                    <div>
                      <p className="text-sm text-gray-600">Invoice: {order.invoiceNumber}</p>
                      <p className="text-sm text-gray-600">{formatDate(order.createdAt)}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${status.color}`}>
                        {status.label}
                      </span>
                      <button
                        onClick={() => setSelectedOrder(selectedOrder === order.id ? null : order.id)}
                        className="text-pink-600 hover:text-pink-700"
                      >
                        {selectedOrder === order.id ? "Sembunyikan" : "Detail"}
                      </button>
                    </div>
                  </div>

                  {/* Order Items */}
                  {selectedOrder === order.id && (
                    <div className="p-6">
                      <div className="space-y-4">
                        {order.items.map((item) => (
                          <div key={item.id} className="flex gap-4 border-b pb-4 last:border-0 last:pb-0">
                            <div className="w-16 h-16 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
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
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-900">{item.product.name}</h4>
                              <p className="text-sm text-gray-600">
                                {item.quantity} x {formatPrice(item.price)}
                              </p>
                            </div>
                            <div className="text-right font-semibold">
                              {formatPrice(item.price * item.quantity)}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Order Summary */}
                      <div className="mt-4 pt-4 border-t">
                        <div className="flex justify-between mb-2">
                          <span className="text-gray-600">Subtotal</span>
                          <span>{formatPrice(order.subtotal)}</span>
                        </div>
                        <div className="flex justify-between mb-2">
                          <span className="text-gray-600">Ongkos Kirim</span>
                          <span>{formatPrice(order.shippingCost || 0)}</span>
                        </div>
                        <div className="flex justify-between font-bold text-lg">
                          <span>Total</span>
                          <span className="text-pink-600">{formatPrice(order.totalAmount)}</span>
                        </div>
                      </div>

                      {/* Shipping Info */}
                      <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                        <h4 className="font-semibold text-gray-900 mb-2">Informasi Pengiriman</h4>
                        <p className="text-sm text-gray-600">Alamat: {order.shippingAddress}</p>
                        <p className="text-sm text-gray-600">No. HP: {order.phoneNumber}</p>
                        {order.notes && (
                          <p className="text-sm text-gray-600">Catatan: {order.notes}</p>
                        )}
                      </div>

                      {/* Payment Button for pending orders */}
                      {order.status === "pending" && (
                        <div className="mt-4">
                          <button
                            onClick={() => window.location.href = `/payment/${order.id}`}
                            className="w-full bg-pink-600 text-white py-2 rounded-lg hover:bg-pink-700"
                          >
                            Bayar Sekarang
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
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