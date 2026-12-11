import { Request, Response } from "express";
import {
  successResponse,
  errorResponse,
  requiredmessage,
  saveModel,
} from "../../../helper/index";

const TOPICS = [
  "Vehicle listing",
  "Bidding or auction schedule",
  "Finance partnership",
  "Account access",
  "Other",
];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Simple in-memory rate limit: 5 enquiries per hour per IP (resets on restart)
const hits = new Map<string, number[]>();
const limited = (ip: string) => {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 3_600_000);
  if (recent.length >= 5) return true;
  hits.set(ip, [...recent, now]);
  return false;
};

export const submitEnquiry = async (req: Request, res: Response) => {
  try {
    if (limited(req.ip || "unknown")) {
      return requiredmessage(
        res,
        "Too many enquiries. Please try again later.",
      );
    }

    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "")
      .trim()
      .toLowerCase();
    const topic = String(req.body.topic || "").trim();
    const message = String(req.body.message || "").trim();

    if (!name || name.length > 100)
      return requiredmessage(res, "Please enter your name.");
    if (!EMAIL.test(email) || email.length > 150)
      return requiredmessage(res, "Please enter a valid email.");
    if (!TOPICS.includes(topic))
      return requiredmessage(res, "Please select a topic.");
    if (message.length < 5 || message.length > 2000) {
      return requiredmessage(
        res,
        "Message must be between 5 and 2000 characters.",
      );
    }

    await saveModel("contactEnquiry", {
      name,
      email,
      topic,
      message,
      status: "new",
      delete: 0,
      created: new Date(),
      updated: new Date(),
    });

    return successResponse(res, {}, "Thanks, your enquiry has been sent.");
  } catch (error) {
    return errorResponse(res, "Failed to send enquiry", error);
  }
};
