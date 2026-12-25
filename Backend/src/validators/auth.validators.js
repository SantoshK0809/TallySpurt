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

const MAX_BCRYPT_PASSWORD_BYTES = 72;

const passwordSchema = (label = "Password") =>
    z
        .string({ error: `${label} is required.` })
        .min(8, `${label} must contain at least 8 characters.`)
        .refine(
            (value) => Buffer.byteLength(value, "utf8") <= MAX_BCRYPT_PASSWORD_BYTES,
            `${label} cannot exceed ${MAX_BCRYPT_PASSWORD_BYTES} bytes.`
        );

const registerEmployeeSchema = z.object({
    name: z
        .string({ error: "Name is required." })
        .trim()
        .min(1, "Name is required."),
    email: emailSchema,
    password: passwordSchema("Password"),
});

const changePasswordSchema = z
    .object({
        currentPassword: z
            .string({ error: "Current password is required." })
            .min(1, "Current password is required."),
        newPassword: passwordSchema("New password"),
        confirmPassword: z.string().optional(),
    })
    .refine(
        (data) =>
            data.confirmPassword === undefined ||
            data.newPassword === data.confirmPassword,
        {
            path: ["confirmPassword"],
            message: "New password and confirmation do not match.",
        }
    )
    .refine((data) => data.newPassword !== data.currentPassword, {
        path: ["newPassword"],
        message: "New password must be different from your current password.",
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
    changePasswordSchema,
    registerEmployeeSchema,
    registerShopAndOwnerSchema,
};
