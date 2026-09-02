import { Router } from "express";
import memberController from "./controllers/member.controller";
import validateLogin from "./utils/validate-login";
import validateSignup from "./utils/validate-signup";
import makeUploader from "./utils/uploader";
import productController from "./controllers/product.controller";
import orderController from "./controllers/order.controller";

const router = Router();

/** Member */
router.post("/members/signup", validateSignup, memberController.signup);
router.post("/members/login", validateLogin, memberController.login);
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
router.get("/products/:id", productController.getProduct);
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
