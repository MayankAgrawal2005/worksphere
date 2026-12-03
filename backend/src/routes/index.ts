import { Router } from "express";
import authRoutes from "./auth.routes.js";
import invitationRoutes from "./invitation.routes.js";
import adminRoutes from "./admin.routes.js";
import organizationRoutes from "./organization.routes.js";

const router = Router();

router.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "WorkSphere API is running",
  });
});

router.use("/auth", authRoutes);
router.use("/invitations", invitationRoutes);
router.use("/admin", adminRoutes);
router.use("/organizations", organizationRoutes);

export default router;
