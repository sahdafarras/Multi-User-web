import { useState, useEffect } from "react";
import Link from "next/link";
import ProductCard from "../../components/products/ProductCard";
import ProductFilter from "../../components/products/ProductFilter";

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 0,
  });
  const [filters, setFilters] = useState({
    category: "all",
    material: "all",
    minPrice: "",
    maxPrice: "",
    sort: "newest",
    search: "",
  });

  useEffect(() => {
    fetchProducts();
  }, [filters, pagination.page]);

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      // Build query string
      const queryParams = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
      });

      const res = await fetch(`/api/products?${queryParams}`);
      const data = await res.json();

      setProducts(data.products);
      setPagination(data.pagination);
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setPagination(prev => ({ ...prev, page: 1 })); // Reset ke halaman 1
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Featured categories for quick navigation
  const featuredCategories = [
    { name: "Kalung", icon: "📿", color: "bg-pink-100", slug: "kalung" },
    { name: "Cincin", icon: "💍", color: "bg-purple-100", slug: "cincin" },
    { name: "Gelang", icon: "⌚", color: "bg-blue-100", slug: "gelang" },
    { name: "Anting", icon: "💎", color: "bg-green-100", slug: "anting" },
    { name: "Liontin", icon: "✨", color: "bg-yellow-100", slug: "liontin" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      {/* Hero Section */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <h1 className="text-4xl font-extrabold text-gray-900 mb-4">
              ✨ Koleksi Perhiasan Glimzy ✨
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Temukan perhiasan lucu dan elegan untuk momen spesialmu. 
              Dari kalung, cincin, hingga anting dengan desain yang memikat hati.
            </p>
          </div>

          {/* Quick Category Navigation */}
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            {featuredCategories.map((cat) => (
              <button
                key={cat.slug}
                onClick={() => handleFilterChange({ ...filters, category: cat.slug, page: 1 })}
                className={`${cat.color} px-6 py-3 rounded-full hover:shadow-md transition transform hover:-translate-y-1`}
              >
                <span className="text-2xl mr-2">{cat.icon}</span>
                <span className="font-medium text-gray-700">{cat.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filter Component */}
        <ProductFilter onFilterChange={handleFilterChange} initialFilters={filters} />

        {/* Products Grid */}
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600"></div>
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">😢</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Produk Tidak Ditemukan</h2>
            <p className="text-gray-600 mb-6">
              Maaf, tidak ada produk yang sesuai dengan filter yang kamu pilih.
            </p>
            <button
              onClick={() => handleFilterChange({
                category: "all",
                material: "all",
                minPrice: "",
                maxPrice: "",
                sort: "newest",
                search: "",
              })}
              className="bg-pink-600 text-white px-6 py-3 rounded-lg hover:bg-pink-700"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <>
            {/* Result Info */}
            <div className="flex justify-between items-center mb-4 text-sm text-gray-600">
              <p>Menampilkan {products.length} dari {pagination.total} produk</p>
            </div>

            {/* Product Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="mt-8 flex justify-center gap-2">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ← Sebelumnya
                </button>
                
                {[...Array(pagination.totalPages)].map((_, i) => {
                  const pageNum = i + 1;
                  // Show limited page numbers
                  if (
                    pageNum === 1 ||
                    pageNum === pagination.totalPages ||
                    (pageNum >= pagination.page - 2 && pageNum <= pagination.page + 2)
                  ) {
                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`px-4 py-2 border rounded-lg hover:bg-gray-50 ${
                          pagination.page === pageNum
                            ? "bg-pink-600 text-white hover:bg-pink-700"
                            : ""
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  } else if (
                    pageNum === pagination.page - 3 ||
                    pageNum === pagination.page + 3
                  ) {
                    return <span key={pageNum} className="px-2 self-center">...</span>;
                  }
                  return null;
                })}

                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.totalPages}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Selanjutnya →
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Promo Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-gradient-to-r from-pink-500 to-purple-600 rounded-2xl p-8 text-white text-center">
          <h2 className="text-3xl font-bold mb-4">🎉 Spesial untuk Kamu! 🎉</h2>
          <p className="text-xl mb-6">Dapatkan diskon 10% untuk pembelian pertama</p>
          <Link
            href="/register"
            className="inline-block bg-white text-pink-600 px-8 py-3 rounded-full font-semibold hover:bg-pink-50 transition"
          >
            Daftar Sekarang
          </Link>
        </div>
      </div>
    </div>
  );
}