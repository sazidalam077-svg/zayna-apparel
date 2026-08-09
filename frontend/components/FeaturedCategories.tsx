"use client";

import Image from "next/image";
import Link from "next/link";

const categories = [
  {
    name: "T-Shirts",
    image: "/images/categories/tshirts.jpg",
    href: "/collections?category=T-Shirts",
  },
  {
    name: "Oversized",
    image: "/images/categories/oversized.jpg",
    href: "/collections?category=Oversized",
  },
  {
    name: "Hoodies",
    image: "/images/categories/hoodies.jpg",
    href: "/collections?category=Hoodies",
  },
  {
    name: "Accessories",
    image: "/images/categories/accessories.jpg",
    href: "/collections?category=Accessories",
  },
];

export default function FeaturedCategories() {
  return (
    <section className="w-full overflow-hidden bg-white px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-7xl">

        {/* Section Header */}

        <div className="mb-10 text-center sm:mb-14 lg:mb-16">

          <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-gray-500 sm:text-xs sm:tracking-[0.35em] md:text-sm md:tracking-[0.4em]">
            Collections
          </p>

          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Shop by Category
          </h2>

          <p className="mx-auto mt-3 max-w-2xl px-2 text-sm leading-6 text-gray-500 sm:mt-5 sm:text-base sm:leading-7 lg:text-lg">
            Discover timeless pieces designed for everyday confidence.
          </p>

        </div>

        {/* Categories Grid */}

        <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:gap-8">

          {categories.map((category) => (
            <Link
              key={category.name}
              href={category.href}
              className="group relative block h-72 overflow-hidden rounded-2xl focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 sm:h-80 md:h-[360px] lg:h-[420px] lg:rounded-3xl"
            >

              {/* Image */}

              <Image
                src={category.image}
                alt={category.name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 50vw"
                className="object-cover transition duration-700 ease-out group-hover:scale-105"
              />

              {/* Overlay */}

              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent transition duration-300 group-hover:from-black/85" />

              {/* Content */}

              <div className="absolute inset-x-0 bottom-0 z-10 p-6 sm:p-8 lg:p-10">

                <h3 className="text-2xl font-bold text-white sm:text-3xl lg:text-4xl">
                  {category.name}
                </h3>

                <p className="mt-2 text-sm font-medium text-white transition duration-300 sm:mt-3 sm:text-base md:opacity-0 md:group-hover:opacity-100">
                  Explore Collection →
                </p>

              </div>

            </Link>
          ))}

        </div>

      </div>
    </section>
  );
}