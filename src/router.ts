import { Router } from "express";
import memberController from "./controllers/member.controller";
import validateLogin from "./utils/validate-login";
import validateSignup from "./utils/validate-signup";
import makeUploader from "./utils/uploader";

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

export default router;
