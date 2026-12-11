import { Request, Response } from "express";
import {
  successResponse,
  errorResponse,
  requiredmessage,
  selectWithJoins,
  updateModel,
} from "../../../helper/index";

const companyOk = (req: Request) => Boolean((req as any).company?.companyId);

export const getEnquiries = async (req: Request, res: Response) => {
  try {
    if (!companyOk(req)) return requiredmessage(res, "Unauthorized.");
    const rows = await selectWithJoins(
      "contactEnquiry",
      [],
      { delete: 0 },
      ["enquiryId", "name", "email", "topic", "message", "status", "created"],
      [["created", "DESC"]],
    );
    return successResponse(res, rows, "Enquiries fetched successfully.");
  } catch (error) {
    return errorResponse(res, "Failed to fetch enquiries", error);
  }
};

export const updateEnquiryStatus = async (req: Request, res: Response) => {
  try {
    if (!companyOk(req)) return requiredmessage(res, "Unauthorized.");
    const enquiryId = Number(req.body.enquiryId);
    const status = String(req.body.status || "");
    if (!Number.isInteger(enquiryId) || enquiryId <= 0)
      return requiredmessage(res, "enquiryId is required.");
    if (!["new", "resolved"].includes(status))
      return requiredmessage(res, "Invalid status.");

    await updateModel(
      "contactEnquiry",
      { status, updated: new Date() },
      { enquiryId, delete: 0 },
    );
    return successResponse(res, { enquiryId, status }, "Status updated.");
  } catch (error) {
    return errorResponse(res, "Failed to update status", error);
  }
};

export const deleteEnquiry = async (req: Request, res: Response) => {
  try {
    if (!companyOk(req)) return requiredmessage(res, "Unauthorized.");
    const enquiryId = Number(req.body.enquiryId);
    if (!Number.isInteger(enquiryId) || enquiryId <= 0)
      return requiredmessage(res, "enquiryId is required.");

    await updateModel(
      "contactEnquiry",
      { delete: 1, updated: new Date() },
      { enquiryId },
    );
    return successResponse(res, {}, "Enquiry deleted.");
  } catch (error) {
    return errorResponse(res, "Failed to delete enquiry", error);
  }
};
