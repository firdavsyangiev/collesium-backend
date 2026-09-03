import { Router } from "express";
import memberController from "./controllers/member.controller";
import validateLogin from "./utils/validate-login";
import validateSignup from "./utils/validate-signup";
import makeUploader from "./utils/uploader";
import productController from "./controllers/product.controller";
import orderController from "./controllers/order.controller";
import communityController from "./controllers/community.controller";
import contactController from "./controllers/contact.controller";
import { createRateLimiter } from "./utils/rate-limit";

const router = Router();
const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: "Too many authentication attempts. Please try again later",
});
const contactLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: "Too many contact messages. Please try again later",
});

/** Contact */
router.post("/contact", contactLimiter, contactController.createMessage);

/** Member */
router.post("/members/signup", authLimiter, validateSignup, memberController.signup);
router.post("/members/login", authLimiter, validateLogin, memberController.login);
router.post("/members/logout", memberController.logout);
router.get(
  "/members/detail",
  memberController.verifyAuth,
  memberController.getMemberDetail,
);
router.patch(
  "/members/update",
  memberController.verifyAuth,
  makeUploader("members").single("memberImage"),
  memberController.updateMember,
);
router.get("/members/top", memberController.getTopUsers);
router.get("/members/top-buyers", memberController.getTopBuyers);

/** Community */
router.get("/articles", communityController.getArticles);
router.get(
  "/articles/:id",
  memberController.retrieveAuth,
  communityController.getArticle,
);
router.post(
  "/articles",
  memberController.verifyAuth,
  makeUploader("articles").array("articleImage", 5),
  communityController.createArticle,
);
router.patch(
  "/articles/:id",
  memberController.verifyAuth,
  makeUploader("articles").array("articleImage", 5),
  communityController.updateArticle,
);
router.post(
  "/articles/:id/like",
  memberController.verifyAuth,
  communityController.toggleArticleLike,
);
router.post(
  "/members/:id/follow",
  memberController.verifyAuth,
  communityController.toggleFollow,
);
router.get("/members/:id/followers", communityController.getFollowers);
router.get("/members/:id/following", communityController.getFollowing);
router.get("/members/:id", memberController.getPublicMember);

/** Order */
router.post("/orders", memberController.verifyAuth, orderController.createOrder);
router.get("/orders", memberController.verifyAuth, orderController.getMyOrders);
router.patch(
  "/orders/:id/cancel",
  memberController.verifyAuth,
  orderController.cancelOrder,
);
router.get(
  "/admin/orders",
  memberController.verifyAuth,
  memberController.verifyAdmin,
  orderController.getAllOrders,
);
router.patch(
  "/admin/orders/:id/status",
  memberController.verifyAuth,
  memberController.verifyAdmin,
  orderController.updateOrderStatus,
);

/** Product */
router.get("/products", productController.getProducts);
router.get(
  "/products/:id",
  memberController.retrieveAuth,
  productController.getProduct,
);
router.get(
  "/admin/products",
  memberController.verifyAuth,
  memberController.verifyAdmin,
  productController.getAllProducts,
);
router.post(
  "/admin/products",
  memberController.verifyAuth,
  memberController.verifyAdmin,
  makeUploader("products").array("productImages", 5),
  productController.createProduct,
);
router.patch(
  "/admin/products/:id",
  memberController.verifyAuth,
  memberController.verifyAdmin,
  productController.updateProduct,
);

export default router;
