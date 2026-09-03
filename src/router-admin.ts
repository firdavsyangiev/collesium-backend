import { Router } from "express";
import adminController from "./controllers/admin.controller";
import makeUploader from "./utils/uploader";

const routerAdmin = Router();

routerAdmin.get("/signup", adminController.getSignup);
routerAdmin.post("/signup", adminController.processSignup);
routerAdmin.get("/login", adminController.getLogin);
routerAdmin.post("/login", adminController.processLogin);
routerAdmin.get("/logout", adminController.logout);

routerAdmin.use(adminController.verifySession);
routerAdmin.get("/", adminController.home);
routerAdmin.get("/users", adminController.users);
routerAdmin.post("/users/:id/status", adminController.updateUser);
routerAdmin.get("/products", adminController.products);
routerAdmin.get("/products/new", adminController.newProduct);
routerAdmin.post(
  "/products",
  makeUploader("products").array("productImages", 5),
  adminController.createProduct,
);
routerAdmin.post("/products/:id", adminController.updateProduct);
routerAdmin.get("/orders", adminController.orders);
routerAdmin.get("/orders/:id", adminController.orderDetail);
routerAdmin.post("/orders/:id/status", adminController.updateOrder);
routerAdmin.get("/messages", adminController.messages);
routerAdmin.post("/messages/:id/read", adminController.markMessageRead);

export default routerAdmin;
