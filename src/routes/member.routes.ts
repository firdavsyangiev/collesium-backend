import { Router } from "express";
import memberController from "../controllers/member.controller";
import validateLogin from "../utils/validate-login";
import validateSignup from "../utils/validate-signup";

const memberRouter = Router();

memberRouter.post("/signup", validateSignup, memberController.signup);
memberRouter.post("/login", validateLogin, memberController.login);

export default memberRouter;
