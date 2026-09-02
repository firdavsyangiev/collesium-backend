import { Router } from "express";
import memberController from "../controllers/member.controller";
import validateSignup from "../utils/validate-signup";

const memberRouter = Router();

memberRouter.post("/signup", validateSignup, memberController.signup);

export default memberRouter;
