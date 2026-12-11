import { Router } from "express";
import {
  getLiveAuctions,
  getUpcomingAuctions,
  getAuctionDetail,
} from "../../controllers/website/controller/auctionController";
import buyerToken from "../../middleware/buyerToken";

const router = Router();

// Public: no token middleware
router.get("/live", getLiveAuctions);
router.get("/upcoming", getUpcomingAuctions);
router.get("/:auctionId", buyerToken, getAuctionDetail);

export default router;
