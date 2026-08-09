"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";

type Product = {
  id: number;
  name: string;
  image: string;
  category: string;
  price: number;
  stock: number;
  status: "Active" | "Inactive";
  sizes: string[];
  colors: string[];
};

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();

  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("T-Shirts");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [image, setImage] = useState("");
  const [status, setStatus] = useState<"Active" | "Inactive">("Active");
  const [sizes, setSizes] = useState<string[]>([]);
const [colors, setColors] = useState<string[]>([]);

  useEffect(() => {
    const products: Product[] = JSON.parse(
      localStorage.getItem("zayna-products") || "[]"
    );

    const product = products.find(
      (p) => String(p.id) === String(params.id)
    );

    if (!product) {
      toast.error("Product not found.");
      router.push("/admin/products");
      return;
    }

    setName(product.name);
    setCategory(product.category);
    setPrice(product.price.toString());
    setStock(product.stock.toString());
    setImage(product.image);
    setStatus(product.status);
    setSizes(product.sizes || []);
    setColors(product.colors || []);
    setLoading(false);
  }, [params.id, router]);

  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onloadend = () => {
      setImage(reader.result as string);
    };

    reader.readAsDataURL(file);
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

  const updateProduct = () => {
    if (!name || !price || !stock || !image) {
      toast.error("Please fill in all required fields.");
      return;
    }

    const products: Product[] = JSON.parse(
      localStorage.getItem("zayna-products") || "[]"
    );

    const updatedProducts = products.map((product) =>
      String(product.id) === String(params.id)
        ? {
             ...product,
  name,
  category,
  image,
  price: Number(price),
  stock: Number(stock),
  status,
  sizes,
  colors,
          }
        : product
    );

    localStorage.setItem(
      "zayna-products",
      JSON.stringify(updatedProducts)
    );

    toast.success("Product updated successfully!");

    router.push("/admin/products");
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <h1 className="text-3xl font-bold">
          Loading...
        </h1>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 p-10 text-black">
      <div className="mx-auto max-w-3xl">

        <div className="mb-8 flex items-center justify-between">

          <h1 className="text-4xl font-bold">
            Edit Product
          </h1>

          <Link
            href="/admin/products"
            className="rounded-lg bg-black px-5 py-3 text-white"
          >
            Back
          </Link>

        </div>

        <div className="rounded-2xl bg-white p-8 shadow">

          <div className="space-y-6">

            <div>
              <label className="mb-2 block font-semibold">
                Product Name
              </label>

              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border p-3"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Category
              </label>

              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value)
                }
                className="w-full rounded-lg border p-3"
              >
                <option>T-Shirts</option>
                <option>Oversized</option>
                <option>Hoodies</option>
                <option>Linen Pants</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-5">

              <div>
                <label className="mb-2 block font-semibold">
                  Price
                </label>

                <input
                  type="number"
                  value={price}
                  onChange={(e) =>
                    setPrice(e.target.value)
                  }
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
                  onChange={(e) =>
                    setStock(e.target.value)
                  }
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
    {["S", "M", "L", "XL", "XXL"].map((size) => (
      <button
        key={size}
        type="button"
        onClick={() => toggleSize(size)}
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
    {["Black", "White", "Coffee", "Cream"].map((color) => (
      <button
        key={color}
        type="button"
        onClick={() => toggleColor(color)}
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

            <div>
              <label className="mb-2 block font-semibold">
                Product Image
              </label>

              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="w-full rounded-lg border p-3"
              />

              {image && (
                <img
                  src={image}
                  alt="Preview"
                  className="mt-5 h-52 w-52 rounded-xl border object-cover"
                />
              )}
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Status
              </label>

              <select
                value={status}
                onChange={(e) =>
                  setStatus(
                    e.target.value as "Active" | "Inactive"
                  )
                }
                className="w-full rounded-lg border p-3"
              >
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>

            <button
              onClick={updateProduct}
              className="w-full rounded-lg bg-green-600 py-4 text-lg font-semibold text-white hover:bg-green-700"
            >
              Update Product
            </button>

          </div>

        </div>

      </div>
    </main>
  );
}