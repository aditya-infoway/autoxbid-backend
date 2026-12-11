import { Router } from "express";
import buyerToken from "../../middleware/buyerToken";
import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} from "../../controllers/website/controller/wishlistController";

const router = Router();

router.use(buyerToken);
router.get("/list", getWishlist);
router.post("/add", addToWishlist);
router.delete("/remove", removeFromWishlist);

export default router;
