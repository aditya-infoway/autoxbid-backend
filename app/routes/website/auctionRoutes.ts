import { Router } from "express";
import {
  getLiveAuctions,
  getUpcomingAuctions,
  getSponsoredAuctions,
  getAuctionDetail,
} from "../../controllers/website/controller/auctionController";
import buyerToken from "../../middleware/buyerToken";

const router = Router();

// Public: no token middleware
router.get("/live", getLiveAuctions);
router.get("/upcoming", getUpcomingAuctions);
router.get("/sponsored", getSponsoredAuctions);
router.get("/:auctionId", buyerToken, getAuctionDetail);

export default router;
