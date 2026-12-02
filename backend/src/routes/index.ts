import { Router } from "express";
import authRoutes from "./auth.routes.js";
import invitationRoutes from "./invitation.routes.js";
const router = Router();

router.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "WorkSphere API is running",
  });
});

router.use("/auth", authRoutes);
router.use("/invitations", invitationRoutes);


export default router;

