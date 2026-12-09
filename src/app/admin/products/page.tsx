
"use client";

import {
  Children,
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useState,
} from "react";
import type { ReactElement, ReactNode } from "react";
import { useForm } from "react-hook-form";
import type { FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import {
  productSchema,
  type ProductInput,
} from "@/lib/validations";

import {
  createProductAction,
  updateProductAction,
  deactivateProductAction,
  activateProductAction,
} from "@/actions/product.actions";

type Product = {
  _id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  variants: { name: string; options: string[] }[];
  rating?: number;
  numReviews?: number;
  isActive: boolean;
};

type ProductFormInput = z.input<typeof productSchema>;

const emptyForm: ProductFormInput = {
  name: "",
  description: "",
  price: 0,
  stock: 0,
  category: "",
  subCategory: "",
  brand: "",
  images: [],
  variants: [],
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10";

const PAGE_SIZE = 8;

/**
 * Converts comma-separated variant text into the existing
 * database format:
 *
 * Size: S, M, L
 * Color: Black, White
 */
function parseVariantsInput(
  value: string
): ProductInput["variants"] {
  if (!value.trim()) {
    return [];
  }

  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const separatorIndex = line.indexOf(":");

      if (separatorIndex === -1) {
        throw new Error(
          `Invalid variant line: "${line}". Use the format: Size: S, M, L`
        );
      }

      const name = line.slice(0, separatorIndex).trim();
      const optionsText = line.slice(separatorIndex + 1).trim();

      const options = optionsText
        .split(",")
        .map((option) => option.trim())
        .filter(Boolean);

      if (!name) {
        throw new Error(
          `Variant name is missing in "${line}".`
        );
      }

      if (options.length === 0) {
        throw new Error(
          `Please add at least one option for "${name}".`
        );
      }

      return {
        name,
        options,
      };
    });
}

function formatVariantsInput(
  variants: { name: string; options: string[] }[]
): string {
  return (variants || [])
    .map(
      (variant) =>
        `${variant.name}: ${(variant.options || []).join(", ")}`
    )
    .join("\n");
}

/**
 * Reads nested React Hook Form errors.
 * This is important for array fields such as images.
 */
function collectErrorMessages(value: unknown): string[] {
  if (!value || typeof value !== "object") {
    return [];
  }

  const record = value as Record<string, unknown>;
  const messages: string[] = [];

  if (typeof record.message === "string") {
    messages.push(record.message);
  }

  for (const [key, child] of Object.entries(record)) {
    if (key === "root" || /^\d+$/.test(key)) {
      messages.push(...collectErrorMessages(child));
    }
  }

  return [...new Set(messages)];
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [imageUrls, setImageUrls] = useState("");
  const [variantsText, setVariantsText] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<ProductFormInput, unknown, ProductInput>({
    resolver: zodResolver(productSchema),
    defaultValues: emptyForm,
  });

  const fetchProducts = useCallback(async () => {
    try {
      setError("");

      const response = await fetch("/api/admin/products", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch products");
      }

      setProducts(data.products || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  const categories = useMemo(
    () =>
      Array.from(
        new Set(products.map((product) => product.category).filter(Boolean))
      ).sort((a, b) => a.localeCompare(b)),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch =
        !search ||
        product.name.toLowerCase().includes(search) ||
        product.brand.toLowerCase().includes(search);

      const matchesCategory =
        selectedCategory === "all" ||
        product.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [products, searchTerm, selectedCategory]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / PAGE_SIZE)
  );

  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  function resetForm() {
    reset(emptyForm);
    setImageUrls("");
    setVariantsText("");
    setEditingProduct(null);
  }

  function handleEdit(product: Product) {
    setEditingProduct(product);

    reset({
      name: product.name,
      description: product.description,
      price: product.price,
      stock: product.stock,
      category: product.category,
      subCategory: product.subCategory || "",
      brand: product.brand,
      images: product.images || [],
      variants: product.variants || [],
    });

    setImageUrls((product.images || []).join(", "));
    setVariantsText(formatVariantsInput(product.variants || []));

    setError("");
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function onSubmit(data: ProductInput) {
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const variants = parseVariantsInput(variantsText);

      const payload: ProductInput = {
        ...data,
        images: imageUrls
          .split(",")
          .map((image) => image.trim())
          .filter(Boolean),
        variants,
      };

      const result = editingProduct
        ? await updateProductAction(editingProduct._id, payload)
        : await createProductAction(payload);

      if (!result.success) {
        const fieldMessages = result.fieldErrors
          ? Object.entries(result.fieldErrors)
              .map(([field, messages]) => `${field}: ${messages.join(", ")}`)
              .join("\n")
          : "";

        throw new Error(
          [result.message, fieldMessages].filter(Boolean).join("\n")
        );
      }

      setMessage(result.message);
      resetForm();
      await fetchProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  function onInvalid(formErrors: FieldErrors<ProductFormInput>) {
    console.log("PRODUCT FORM VALIDATION ERRORS:", formErrors);
    console.log("IMAGES FIELD ERROR:", formErrors.images);

    const validationMessages = Object.entries(formErrors).map(
      ([field, fieldError]) => {
        const messages = collectErrorMessages(fieldError);

        return `${field}: ${
          messages.length > 0
            ? messages.join(", ")
            : "Invalid value"
        }`;
      }
    );

    setMessage("");
    setError(
      validationMessages.length > 0
        ? `Please correct the following product details:\n${validationMessages.join("\n")}`
        : "Please check the product details and try again."
    );
  }

  async function handleDeactivate(product: Product) {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate "${product.name}"?`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const result = await deactivateProductAction(product._id);

      if (!result.success) {
        throw new Error(result.message);
      }

      if (editingProduct?._id === product._id) {
        resetForm();
      }

      setMessage(result.message);
      await fetchProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  async function handleActivate(product: Product) {
    const confirmed = window.confirm(
      `Are you sure you want to activate "${product.name}"?`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const result = await activateProductAction(product._id);

      if (!result.success) {
        throw new Error(result.message);
      }

      setMessage(result.message);
      await fetchProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  async function handlePermanentDelete(product: Product) {
    const confirmed = window.confirm(
      `PERMANENTLY DELETE "${product.name}"?\n\nThis will remove the product from the database. This action cannot be undone.`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const response = await fetch(`/api/admin/products/${product._id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to permanently delete product"
        );
      }

      if (editingProduct?._id === product._id) {
        resetForm();
      }

      setMessage(result.message || "Product permanently deleted successfully");
      await fetchProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  const activeProducts = products.filter((product) => product.isActive).length;
  const inactiveProducts = products.length - activeProducts;
  const lowStockProducts = products.filter(
    (product) => product.isActive && product.stock <= 5
  ).length;

  const firstResult =
    filteredProducts.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;

  const lastResult = Math.min(
    currentPage * PAGE_SIZE,
    filteredProducts.length
  );

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-7 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
              <span>Admin</span>
              <span className="text-slate-300">/</span>
              <span>Products</span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight">Products</h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage your store inventory, product details and availability.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              resetForm();
              setError("");
              setMessage("");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            + Add product
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="whitespace-pre-line rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {message && (
          <div
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
          >
            {message}
          </div>
        )}

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total products"
            value={products.length}
            detail="All listed products"
            icon="▦"
          />
          <StatCard
            label="Active products"
            value={activeProducts}
            detail="Currently available"
            icon="✓"
          />
          <StatCard
            label="Low stock"
            value={lowStockProducts}
            detail="5 or fewer units"
            icon="!"
          />
          <StatCard
            label="Inactive products"
            value={inactiveProducts}
            detail="Deactivated products"
            icon="◷"
          />
        </section>

        <section
          id="product-form"
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="border-b border-slate-100 px-6 py-5">
            <h2 className="text-lg font-bold">
              {editingProduct ? "Edit product" : "Add a new product"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Enter product information. All fields are validated before saving.
            </p>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit, onInvalid)}
            noValidate
            className="space-y-6 p-6"
          >
            <div>
              <h3 className="mb-4 text-sm font-semibold">Basic information</h3>

              <div className="grid gap-5 md:grid-cols-2">
                <FormField label="Product name" error={errors.name?.message}>
                  <input
                    {...register("name")}
                    placeholder="Product name"
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Brand" error={errors.brand?.message}>
                  <input
                    {...register("brand")}
                    placeholder="Brand name"
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Category" error={errors.category?.message}>
                  <input
                    {...register("category")}
                    placeholder="Category"
                    className={inputClass}
                  />
                </FormField>

                <FormField
                  label="Subcategory"
                  error={errors.subCategory?.message}
                >
                  <input
                    {...register("subCategory")}
                    placeholder="Subcategory"
                    className={inputClass}
                  />
                </FormField>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-6">
              <h3 className="mb-4 text-sm font-semibold">
                Pricing and inventory
              </h3>

              <div className="grid gap-5 md:grid-cols-2">
                <FormField label="Price (₹)" error={errors.price?.message}>
                  <input
                    {...register("price", { valueAsNumber: true })}
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="0.00"
                    className={inputClass}
                  />
                </FormField>

                <FormField
                  label="Stock quantity"
                  error={errors.stock?.message}
                >
                  <input
                    {...register("stock", { valueAsNumber: true })}
                    type="number"
                    min="0"
                    step="1"
                    placeholder="Available quantity"
                    className={inputClass}
                  />
                </FormField>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-6">
              <h3 className="mb-4 text-sm font-semibold">Product content</h3>

              <div className="space-y-5">
                <FormField
                  label="Description"
                  error={errors.description?.message}
                >
                  <textarea
                    {...register("description")}
                    rows={4}
                    placeholder="Describe the product..."
                    className={`${inputClass} resize-y`}
                  />
                </FormField>

                <FormField
                  label="Product image URLs"
                  error={
                    errors.images?.message ||
                    (errors.images as { root?: { message?: string } } | undefined)
                      ?.root?.message
                  }
                >
                  <textarea
                    value={imageUrls}
                    onChange={(event) => {
                      const value = event.target.value;
                      setImageUrls(value);

                      setValue(
                        "images",
                        value
                          .split(",")
                          .map((image) => image.trim())
                          .filter(Boolean),
                        {
                          shouldValidate: true,
                          shouldDirty: true,
                        }
                      );
                    }}
                    rows={2}
                    placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg"
                    className={inputClass}
                  />
                  <p className="mt-2 text-xs text-slate-400">
                    Separate multiple image URLs with commas.
                  </p>
                </FormField>

                <FormField label="Product variants">
                  <textarea
                    value={variantsText}
                    onChange={(event) =>
                      setVariantsText(event.target.value)
                    }
                    rows={4}
                    className={inputClass}
                    placeholder={
                      "Size: S, M, L, XL\nColor: Black, White, Blue"
                    }
                  />

                  <p className="mt-2 text-xs text-slate-500">
                    Enter one variant per line. Write the variant name,
                    followed by a colon and comma-separated options.
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Example: Size: S, M, L · Color: Black, White
                  </p>
                </FormField>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
              {editingProduct && (
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>
              )}

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingProduct
                    ? "Save changes"
                    : "Create product"}
              </button>
            </div>
          </form>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold">All products</h2>
              <p className="mt-1 text-sm text-slate-500">
                Search, filter and manage your store inventory.
              </p>
            </div>

            <span className="w-fit rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600">
              {filteredProducts.length} matching products
            </span>
          </div>

          <div className="grid gap-3 border-b border-slate-100 p-5 md:grid-cols-[1fr_240px]">
            <div>
              <label
                htmlFor="product-search"
                className="mb-2 block text-xs font-semibold text-slate-600"
              >
                Search products
              </label>
              <input
                id="product-search"
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search by product name or brand..."
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="product-category"
                className="mb-2 block text-xs font-semibold text-slate-600"
              >
                Filter by category
              </label>
              <select
                id="product-category"
                value={selectedCategory}
                onChange={(event) => setSelectedCategory(event.target.value)}
                className={inputClass}
              >
                <option value="all">All categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <div className="space-y-4 p-6">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-14 animate-pulse rounded-lg bg-slate-100"
                />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <h3 className="font-semibold text-slate-800">
                No matching products
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Try another search term or category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedCategory("all");
                }}
                className="mt-4 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1000px] text-left">
                  <thead className="bg-slate-50">
                    <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <th className="px-6 py-4">Product</th>
                      <th className="px-6 py-4">Category</th>
                      <th className="px-6 py-4">Price</th>
                      <th className="px-6 py-4">Stock</th>
                      <th className="px-6 py-4">Rating</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {paginatedProducts.map((product) => {
                      const rating = product.rating ?? 0;
                      const numReviews = product.numReviews ?? 0;

                      return (
                        <tr
                          key={product._id}
                          className="transition hover:bg-slate-50/70"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                                {product.images?.[0] ? (
                                  <img
                                    src={product.images[0]}
                                    alt={product.name}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <div className="flex h-full items-center justify-center text-lg text-slate-400">
                                    ▦
                                  </div>
                                )}
                              </div>

                              <div className="min-w-0">
                                <p className="max-w-[220px] truncate text-sm font-semibold">
                                  {product.name}
                                </p>
                                <p className="mt-1 text-xs text-slate-400">
                                  {product.brand}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-4 text-sm text-slate-700">
                            {product.category}
                            {product.subCategory && (
                              <p className="mt-1 text-xs text-slate-400">
                                {product.subCategory}
                              </p>
                            )}
                          </td>

                          <td className="px-6 py-4 text-sm font-semibold">
                            ₹{product.price.toLocaleString("en-IN")}
                          </td>

                          <td className="px-6 py-4">
                            <span
                              className={`text-sm font-medium ${
                                product.stock <= 5
                                  ? "text-amber-600"
                                  : "text-slate-700"
                              }`}
                            >
                              {product.stock} units
                            </span>
                          </td>

                          <td className="px-6 py-4">
                            {numReviews > 0 ? (
                              <div>
                                <p className="whitespace-nowrap text-sm font-semibold text-slate-800">
                                  <span className="text-amber-500">★</span>{" "}
                                  {rating.toFixed(1)} / 5
                                </p>
                                <p className="mt-1 whitespace-nowrap text-xs text-slate-400">
                                  {numReviews}{" "}
                                  {numReviews === 1 ? "review" : "reviews"}
                                </p>
                              </div>
                            ) : (
                              <span className="text-xs text-slate-400">
                                No reviews
                              </span>
                            )}
                          </td>

                          <td className="px-6 py-4">
                            <span
                              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                product.isActive
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-slate-100 text-slate-500"
                              }`}
                            >
                              {product.isActive ? "Active" : "Inactive"}
                            </span>
                          </td>

                          <td className="px-6 py-4">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => handleEdit(product)}
                                className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                              >
                                Edit
                              </button>

                              {product.isActive ? (
                                <button
                                  type="button"
                                  onClick={() => handleDeactivate(product)}
                                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                                >
                                  Deactivate
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleActivate(product)}
                                  className="rounded-lg border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                                >
                                  Activate
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => handlePermanentDelete(product)}
                                className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col gap-4 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-slate-500">
                  Showing <strong>{firstResult}</strong>–
                  <strong>{lastResult}</strong> of{" "}
                  <strong>{filteredProducts.length}</strong> products
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() =>
                      setCurrentPage((page) => Math.max(1, page - 1))
                    }
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <span className="px-2 text-sm font-semibold text-slate-700">
                    Page {currentPage} of {totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={currentPage === totalPages}
                    onClick={() =>
                      setCurrentPage((page) => Math.min(totalPages, page + 1))
                    }
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </section>

        <p className="pb-3 text-center text-xs text-slate-400">
          ShopEase Admin · Product Management
        </p>
      </div>
    </main>
  );
}

function StatCard({
  label,
  value,
  detail,
  icon,
}: {
  label: string;
  value: number;
  detail: string;
  icon: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight">{value}</p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-lg font-bold text-indigo-600">
          {icon}
        </div>
      </div>
      <p className="mt-3 text-xs text-slate-400">{detail}</p>
    </div>
  );
}

function FormField({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  const fieldId = useId();
  const errorId = `${fieldId}-error`;
  let controlAssigned = false;

  const accessibleChildren = Children.map(children, (child) => {
    if (
      !controlAssigned &&
      isValidElement(child) &&
      (child.type === "input" ||
        child.type === "textarea" ||
        child.type === "select")
    ) {
      controlAssigned = true;

      return cloneElement(
        child as ReactElement<Record<string, unknown>>,
        {
          id: fieldId,
          "aria-describedby": error ? errorId : undefined,
          "aria-invalid": Boolean(error),
        }
      );
    }

    return child;
  });

  return (
    <div>
      <label
        htmlFor={fieldId}
        className="mb-2 block text-sm font-medium text-slate-700"
      >
        {label}
      </label>

      {accessibleChildren}

      {error && (
        <p id={errorId} role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
