import { useState } from "react";
import { useRouter } from "next/router";
import Image from "next/image";

export default function ProductForm({ initialData = null, isEditing = false }) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: initialData?.name || "",
    description: initialData?.description || "",
    price: initialData?.price || "",
    category: initialData?.category || "kalung",
    material: initialData?.material || "perak",
    stock: initialData?.stock || "",
    images: initialData?.images || [],
    isFeatured: initialData?.isFeatured || false,
  });
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [existingImages, setExistingImages] = useState(initialData?.images || []);

  const categories = [
    { value: "kalung", label: "Kalung", icon: "📿" },
    { value: "cincin", label: "Cincin", icon: "💍" },
    { value: "gelang", label: "Gelang", icon: "⌚" },
    { value: "anting", label: "Anting", icon: "💎" },
    { value: "liontin", label: "Liontin", icon: "✨" },
  ];

  const materials = [
    { value: "emas", label: "Emas" },
    { value: "perak", label: "Perak" },
    { value: "rose gold", label: "Rose Gold" },
    { value: "platinum", label: "Platinum" },
    { value: "titanium", label: "Titanium" },
    { value: "tali", label: "Tali" },
  ];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    
    // Batasi jumlah gambar (misal maksimal 5)
    if (imageFiles.length + files.length > 5) {
      alert("Maksimal 5 gambar");
      return;
    }

    // Buat preview URLs
    const newPreviews = files.map(file => URL.createObjectURL(file));
    setImagePreviews([...imagePreviews, ...newPreviews]);
    setImageFiles([...imageFiles, ...files]);
  };

  const removeImage = (index) => {
    // Hapus dari preview
    const newPreviews = [...imagePreviews];
    URL.revokeObjectURL(newPreviews[index]); // Bersihkan memory
    newPreviews.splice(index, 1);
    setImagePreviews(newPreviews);

    // Hapus dari files
    const newFiles = [...imageFiles];
    newFiles.splice(index, 1);
    setImageFiles(newFiles);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    // Validasi
    if (formData.price <= 0) {
      setError("Harga harus lebih dari 0");
      setIsLoading(false);
      return;
    }

    if (formData.stock < 0) {
      setError("Stok tidak boleh negatif");
      setIsLoading(false);
      return;
    }

    try {
      // Buat FormData untuk upload file
      const submitData = new FormData();
      submitData.append("name", formData.name);
      submitData.append("description", formData.description);
      submitData.append("price", formData.price);
      submitData.append("category", formData.category);
      submitData.append("material", formData.material);
      submitData.append("stock", formData.stock);
      submitData.append("isFeatured", formData.isFeatured);

      // Upload images baru
    imageFiles.forEach((file) => {
      submitData.append("images", file);
    });

    const url = isEditing 
      ? `/api/admin/products/${initialData.id}` 
      : "/api/admin/products";
    
    const method = isEditing ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      body: submitData,
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Gagal menyimpan produk");
    }

    alert(isEditing ? "Produk berhasil diupdate!" : "Produk berhasil ditambahkan!");
    router.push("/admin/products");
  } catch (error) {
    setError(error.message);
  } finally {
    setIsLoading(false);
  }
};


  return (
    <div className="max-w-4xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-6 bg-white shadow-lg rounded-lg p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          {isEditing ? "✏️ Edit Produk" : "✨ Tambah Produk Baru"}
        </h2>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-4">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* Nama Produk */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nama Produk <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="name"
            required
            value={formData.name}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            placeholder="Contoh: Kalung Mutiara Lucu"
          />
        </div>

        {/* Deskripsi */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Deskripsi <span className="text-red-500">*</span>
          </label>
          <textarea
            name="description"
            required
            rows="4"
            value={formData.description}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            placeholder="Jelaskan detail produk..."
          />
        </div>

        {/* Grid untuk Harga, Stok, Kategori, Material */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Harga */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Harga (Rp) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="price"
              required
              min="0"
              step="1000"
              value={formData.price}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              placeholder="299000"
            />
          </div>

          {/* Stok */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Stok <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="stock"
              required
              min="0"
              value={formData.stock}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              placeholder="10"
            />
          </div>

          {/* Kategori */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Kategori <span className="text-red-500">*</span>
            </label>
            <select
              name="category"
              required
              value={formData.category}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            >
              {categories.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.icon} {cat.label}
                </option>
              ))}
            </select>
          </div>

          {/* Material */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Material <span className="text-red-500">*</span>
            </label>
            <select
              name="material"
              required
              value={formData.material}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            >
              {materials.map((mat) => (
                <option key={mat.value} value={mat.value}>
                  {mat.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Featured Checkbox */}
        <div className="flex items-center">
          <input
            type="checkbox"
            name="isFeatured"
            checked={formData.isFeatured}
            onChange={handleChange}
            className="h-4 w-4 text-pink-600 focus:ring-pink-500 border-gray-300 rounded"
          />
          <label className="ml-2 block text-sm text-gray-900">
            Tandai sebagai produk unggulan (Featured)
          </label>
        </div>

        {/* Image Upload */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Gambar Produk
          </label>
          
          {/* Image Previews */}
          {imagePreviews.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              {imagePreviews.map((preview, index) => (
                <div key={index} className="relative group">
                  <img
                    src={preview}
                    alt={`Preview ${index + 1}`}
                    className="w-full h-32 object-cover rounded-lg border border-gray-300"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Upload Button */}
          <div className="flex items-center gap-4">
            <label className="cursor-pointer bg-pink-600 text-white px-4 py-2 rounded-lg hover:bg-pink-700 transition">
              <span>📁 Pilih Gambar</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
            <span className="text-sm text-gray-500">
              {imageFiles.length}/5 gambar (maksimal 5)
            </span>
          </div>
          <p className="mt-2 text-xs text-gray-500">
            *Format: JPG, PNG, GIF. Maksimal 5MB per gambar
          </p>
        </div>

        {/* Tombol Submit */}
        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            disabled={isLoading}
            className="flex-1 bg-pink-600 text-white py-3 px-4 rounded-lg hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2 disabled:opacity-50 transition"
          >
            {isLoading ? "Menyimpan..." : (isEditing ? "Update Produk" : "Tambah Produk")}
          </button>
          <button
            type="button"
            onClick={() => router.push("/admin/products")}
            className="flex-1 bg-gray-200 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition"
          >
            Batal
          </button>
        </div>
      </form>
    </div>
  );
}