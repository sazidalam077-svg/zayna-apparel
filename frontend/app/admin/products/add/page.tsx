"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { uploadProductImage } from "@/lib/storageService";
import { addProduct } from "@/lib/products";
import { toast } from "sonner";
export default function AddProductPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [category, setCategory] = useState("T-Shirts");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [image, setImage] = useState<string>("");
  const [status, setStatus] = useState("Active");
  const [sizes, setSizes] = useState<string[]>([]);

const [colors, setColors] = useState<string[]>([]);

const handleImageUpload = async (
  e: React.ChangeEvent<HTMLInputElement>
) => {
  const file = e.target.files?.[0];

  if (!file) return;

  try {
    const imageUrl = await uploadProductImage(file);
    setImage(imageUrl);
  } catch (error) {
    console.error(error);
    toast.error("Image upload failed. Please try again.");
  }
};
  const toggleSize = (size: string) => {
  if (sizes.includes(size)) {
    setSizes(sizes.filter((s) => s !== size));
  } else {
    setSizes([...sizes, size]);
  }
};

const toggleColor = (color: string) => {
  if (colors.includes(color)) {
    setColors(colors.filter((c) => c !== color));
  } else {
    setColors([...colors, color]);
  }
};

  const saveProduct = async () => {
  if (!name || !price || !stock || !image) {
   toast.error("Please fill in all required fields.");
    return;
  }

  try {
    await addProduct({
      name,
      category,
      image,
      description: `${name} - Premium quality product`,
      price: Number(price),
      stock: Number(stock),
      status,
      sizes,
      colors,
    });

    toast.success("Product added successfully!");

    router.push("/admin/products");
  } catch (error: any) {
  console.error("Save Product Error:", error);

  toast.error(
    error?.message ||
    JSON.stringify(error, null, 2) ||
    "Unknown error"
  );
}
};
  return (
    <main className="min-h-screen bg-gray-100 p-10 text-black">
      <div className="mx-auto max-w-3xl">

        {/* Header */}

        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-4xl font-bold">
            Add Product
          </h1>

          <Link
            href="/admin/products"
            className="rounded-lg bg-black px-5 py-3 text-white hover:bg-gray-800"
          >
            Back
          </Link>
        </div>

        {/* Form */}

        <div className="rounded-2xl bg-white p-8 shadow">

          <div className="space-y-6">

            {/* Product Name */}

            <div>
              <label className="mb-2 block font-semibold">
                Product Name
              </label>

              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter product name"
                className="w-full rounded-lg border p-3"
              />
            </div>

            {/* Category */}

            <div>
              <label className="mb-2 block font-semibold">
                Category
              </label>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border p-3"
              >
                <option>T-Shirts</option>
                <option>Oversized</option>
                <option>Hoodies</option>
                <option>Linen Pants</option>
              </select>
            </div>

            {/* Price + Stock */}

            <div className="grid grid-cols-2 gap-5">

              <div>
                <label className="mb-2 block font-semibold">
                  Price
                </label>

                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="Enter price"
                  className="w-full rounded-lg border p-3"
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold">
                  Stock
                </label>

                <input
                  type="number"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  placeholder="Enter stock quantity"
                  className="w-full rounded-lg border p-3"
                />
              </div>

            </div>
            {/* Sizes */}

<div>

  <label className="mb-3 block font-semibold">
    Available Sizes
  </label>

  <div className="flex flex-wrap gap-3">

    {["S","M","L","XL","XXL"].map((size)=>(

      <button
        key={size}
        type="button"
        onClick={()=>toggleSize(size)}
        className={`rounded-lg border px-5 py-3 transition ${
          sizes.includes(size)
            ? "bg-black text-white"
            : "bg-white"
        }`}
      >
        {size}
      </button>

    ))}

  </div>

</div>

{/* Colors */}

<div>

  <label className="mb-3 block font-semibold">
    Available Colors
  </label>

  <div className="flex flex-wrap gap-3">

    {[
      "Black",
      "White",
      "Coffee",
      "Cream",
    ].map((color)=>(

      <button
        key={color}
        type="button"
        onClick={()=>toggleColor(color)}
        className={`rounded-lg border px-5 py-3 transition ${
          colors.includes(color)
            ? "bg-black text-white"
            : "bg-white"
        }`}
      >
        {color}
      </button>

    ))}

  </div>

</div>

            {/* Product Image */}

<div>
  <label className="mb-3 block text-lg font-semibold">
    Product Image
  </label>

  <label
    htmlFor="product-image"
    className="flex h-72 w-full cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 transition hover:border-black hover:bg-gray-100"
  >
    {image ? (
      <img
        src={image}
        alt="Preview"
        className="h-full w-full rounded-2xl object-cover"
      />
    ) : (
      <>
        <div className="text-6xl">📷</div>

        <p className="mt-4 text-xl font-semibold">
          Click to Upload Product Image
        </p>

        <p className="mt-2 text-gray-500">
          JPG, PNG, WEBP (Max 5MB)
        </p>
      </>
    )}
  </label>

  <input
    id="product-image"
    type="file"
    accept="image/*"
    onChange={handleImageUpload}
    className="hidden"
  />

  {image && (
    <button
      type="button"
      onClick={() => setImage("")}
      className="mt-4 rounded-lg bg-red-500 px-5 py-2 text-white hover:bg-red-600"
    >
      Remove Image
    </button>
  )}
</div>

            {/* Status */}

            <div>
              <label className="mb-2 block font-semibold">
                Status
              </label>

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-lg border p-3"
              >
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>

            {/* Save Button */}

            <button
              onClick={saveProduct}
              className="w-full rounded-lg bg-green-600 py-4 text-lg font-semibold text-white transition hover:bg-green-700"
            >
              Save Product
            </button>

          </div>

        </div>

      </div>
    </main>
  );
}