import { Router } from "express";
import memberController from "../controllers/member.controller";

const memberRouter = Router();

memberRouter.post("/signup", memberController.signup);

export default memberRouter;
