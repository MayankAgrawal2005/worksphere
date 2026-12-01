import { Router } from "express";
import { register,login,logout,getMe } from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
const router = Router();

   // POST /api/auth/register

router.post("/register", register);
router.post("/login",login)
router.post("/logout", logout);

// router.get("/me", authenticate, (req, res) => {
//   return res.status(200).json({
//     success: true,
//     message: "Authentication successful",
//     user: req.user,
//   });
// });

router.get("/me", authenticate, getMe);
export default router;