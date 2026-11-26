import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["admin", "recruiter", "candidate"]),
  companyName: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const jobSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  company: z.string().min(2, "Company name is required"),
  location: z.string().min(2, "Location is required"),
  salaryMin: z.number().nonnegative("Minimum salary must be a positive number"),
  salaryMax: z.number().nonnegative("Maximum salary must be a positive number"),
});

export const applicationSchema = z.object({
  jobId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid Job ID format"),
  resumeUrl: z.string().url("Invalid resume URL"),
  coverLetter: z
    .string()
    .min(10, "Cover letter must be at least 10 characters"),
});
