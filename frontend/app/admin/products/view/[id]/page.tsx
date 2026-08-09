"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

type Product = {
  id: number;
  name: string;
  image: string;
  category: string;
  price: number;
  stock: number;
  status: "Active" | "Inactive";
};

export default function ViewProductPage() {
  const params = useParams();

  const [product, setProduct] = useState<Product | null>(null);

  useEffect(() => {
    const savedProducts: Product[] = JSON.parse(
      localStorage.getItem("zayna-products") || "[]"
    );

    const found = savedProducts.find(
      (p) => String(p.id) === String(params.id)
    );

    if (found) {
      setProduct(found);
    }
  }, [params.id]);

  if (!product) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <h1 className="text-3xl font-bold">Loading...</h1>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 p-10 text-black">
      <div className="mx-auto max-w-5xl">

        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-4xl font-bold">
            Product Details
          </h1>

          <Link
            href="/admin/products"
            className="rounded-lg bg-black px-5 py-3 text-white hover:bg-gray-800"
          >
            Back
          </Link>
        </div>

        <div className="rounded-2xl bg-white p-8 shadow">

          <div className="grid gap-10 md:grid-cols-2">

            <div>
              <img
                src={product.image}
                alt={product.name}
                className="h-[500px] w-full rounded-xl object-cover"
              />
            </div>

            <div className="space-y-6">

              <div>
                <p className="text-gray-500">
                  Product Name
                </p>

                <h2 className="text-4xl font-bold">
                  {product.name}
                </h2>
              </div>

              <div>
                <p className="text-gray-500">
                  Category
                </p>

                <h3 className="text-xl font-semibold">
                  {product.category}
                </h3>
              </div>

              <div>
                <p className="text-gray-500">
                  Price
                </p>

                <h3 className="text-3xl font-bold">
                  NPR {product.price.toLocaleString()}
                </h3>
              </div>

              <div>
                <p className="text-gray-500">
                  Stock
                </p>

                <h3 className="text-2xl font-semibold">
                  {product.stock}
                </h3>
              </div>

              <div>
                <p className="text-gray-500">
                  Status
                </p>

                <span
                  className={`inline-block rounded-full px-4 py-2 font-semibold ${
                    product.status === "Active"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {product.status}
                </span>
              </div>

              <div className="pt-6">

                <Link
                  href={`/admin/products/edit/${product.id}`}
                  className="rounded-lg bg-yellow-500 px-6 py-3 font-semibold text-white hover:bg-yellow-600"
                >
                  ✏ Edit Product
                </Link>

              </div>

            </div>

          </div>

        </div>

      </div>
    </main>
  );
}