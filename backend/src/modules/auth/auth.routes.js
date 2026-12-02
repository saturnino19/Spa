const { Router } = require("express");
const { authenticate } = require("../../middlewares/authMiddleware");
const { asyncHandler } = require("../../utils/asyncHandler");
const authController = require("./auth.controller");

const router = Router();

router.post("/register", asyncHandler(authController.register));
router.post("/login", asyncHandler(authController.login));
router.get("/me", authenticate, asyncHandler(authController.me));

module.exports = router;
