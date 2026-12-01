import type { Request, Response, NextFunction } from "express";

export const checktoken = (req: Request, res: Response, next: NextFunction): void => {
  if (req.headers.apitoken !== "2ed1b72407c91c22dc7bd2b729f67145") {
    res.status(401).json({ status: 401, success: false, message: "Authentication failed!!" });
    return;
  }
  next();
};