const { z } = require("zod");

const emailSchema = z
    .string({ error: "Email is required." })
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address.");

const loginSchema = z.object({
    email: emailSchema,
    password: z
        .string({ error: "Password is required." })
        .min(1, "Password is required."),
});

const adminLoginSchema = loginSchema;

const registerEmployeeSchema = z.object({
    name: z
        .string({ error: "Name is required." })
        .trim()
        .min(1, "Name is required."),
    email: emailSchema,
    password: z
        .string({ error: "Password is required." })
        .min(8, "Password must contain at least 8 characters."),
});

const businessCategories = [
    "CLOTHING",
    "GROCERY",
    "AGRICULTURE",
    "FOOTWEAR",
    "ELECTRONICS",
    "FURNITURE",
    "PHARMACY",
    "HARDWARE",
    "STATIONERY",
    "GENERAL_STORE",
    "OTHER",
];

const registerShopAndOwnerSchema = z.object({
    shop: z.object({
        name: z
            .string({ error: "Shop name is required." })
            .trim()
            .min(1, "Shop name is required."),
        shopType: z.enum(["DEMO", "PERMANENT"]).optional().default("DEMO"),
        businessCategory: z.enum(businessCategories),
        logoUrl: z.string().trim().url().optional().nullable(),
        email: z.string().trim().toLowerCase().email().optional().nullable(),
        phone: z.string().trim().optional().nullable(),
        gstin: z.string().trim().optional().nullable(),
        addressLine1: z.string().trim().optional().nullable(),
        addressLine2: z.string().trim().optional().nullable(),
        city: z.string().trim().optional().nullable(),
        state: z.string().trim().optional().nullable(),
        postalCode: z.string().trim().optional().nullable(),
        country: z.string().trim().optional(),
    }),
    owner: registerEmployeeSchema,
});

module.exports = {
    loginSchema,
    adminLoginSchema,
    registerEmployeeSchema,
    registerShopAndOwnerSchema,
};
