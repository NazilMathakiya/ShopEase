import { z } from "zod";

// Registration validation
export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().email("Please enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

// Login validation
export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

// Profile update validation
export const profileUpdateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name is too long"),

  phone: z
    .string()
    .trim()
    .regex(/^$|^[0-9]{10}$/, "Enter a valid 10-digit phone number"),

  address: z
    .string()
    .trim()
    .max(200, "Address cannot exceed 200 characters"),

  city: z
    .string()
    .trim()
    .max(60, "City cannot exceed 60 characters"),

  state: z
    .string()
    .trim()
    .max(60, "State cannot exceed 60 characters"),

  postalCode: z
    .string()
    .trim()
    .regex(/^$|^[0-9]{6}$/, "Enter a valid 6-digit PIN code"),

  country: z
    .string()
    .trim()
    .max(60, "Country cannot exceed 60 characters"),
});

// Password change validation
export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters")
    .max(72, "New password is too long"),
});

// Shipping address validation
export const shippingAddressSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  phone: z.string().trim().regex(/^[0-9]{10}$/, "Enter a valid 10-digit phone number"),
  address: z.string().trim().min(5, "Enter your full address"),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().min(2, "State is required"),
  postalCode: z.string().trim().regex(/^[0-9]{6}$/, "Enter a valid 6-digit PIN code"),
  country: z.string().trim().min(2, "Country is required"),
});

// Product validation
export const productSchema = z.object({
  name: z.string().trim().min(2, "Product name must be at least 2 characters"),
  description: z.string().trim().min(10, "Description must be at least 10 characters"),
  price: z.number().finite().positive("Price must be greater than 0"),
  stock: z.number().int().min(0, "Stock cannot be negative"),
  category: z.string().trim().min(2, "Category is required"),
  subCategory: z.string().trim().optional().default(""),
  brand: z.string().trim().min(2, "Brand is required"),
  images: z.array(z.string().url("Enter a valid image URL")).default([]),
  variants: z.array(
    z.object({
      name: z.string().trim().min(1, "Variant name is required"),
      options: z.array(z.string().trim().min(1)).min(1, "Add at least one option"),
    })
  ).default([]),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
export type PasswordChangeInput = z.infer<typeof passwordChangeSchema>;
export type ShippingAddressInput = z.infer<typeof shippingAddressSchema>;
export type ProductInput = z.infer<typeof productSchema>;