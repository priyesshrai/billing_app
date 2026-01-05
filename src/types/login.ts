import z from "zod";

export const loginSchema = z.object({
  email: z
    .string({ message: "Email is required" })
    .trim()
    .email("Please enter a valid email address")
    .min(5, "Email must be at least 5 characters")
    .max(100, "Email too long"),
  password: z.string(),
});

export const userSchema = z.object({
  name: z
    .string({ error: "Customer name is required" })
    .trim()
    .min(2, "Name must be at least 2 characters long")
    .max(50, "Name too long"),
  phone: z
    .string({ error: "Customer phone no is required" })
    .trim()
    .min(10, { error: "Phone no must be 10 digit." })
    .max(13, { error: "Phone no must not more then 13 digit." }),
  location: z
    .string({ error: "Customer location is required." })
    .trim()
    .min(2, { error: "Location name must be more then 5 characters." })
    .max(50, { error: "Location name should not more then 50 characters." }),
  rate: z.number({error:"Rate required."}),
  mealType:z.string({error:"Meal type is required."})
});

export type Login = z.infer<typeof loginSchema>;
export type Customer = z.infer<typeof userSchema>;
