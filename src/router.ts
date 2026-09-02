import { Router } from "express";
import memberController from "./controllers/member.controller";
import validateLogin from "./utils/validate-login";
import validateSignup from "./utils/validate-signup";

const router = Router();

/** Member */
router.post("/members/signup", validateSignup, memberController.signup);
router.post("/members/login", validateLogin, memberController.login);

export default router;
