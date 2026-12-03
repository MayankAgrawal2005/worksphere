import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizePlatformAdmin } from "../middleware/authorize-role.js";
import {
  getPlatformStatsController,
  listOrganizationsController,
  updateOrganizationStatusController,
} from "../controllers/admin.controller.js";

const router = Router();

router.use(authenticate, authorizePlatformAdmin);

router.get("/stats", getPlatformStatsController);
router.get("/organizations", listOrganizationsController);
router.patch("/organizations/:orgId/status", updateOrganizationStatusController);

export default router;
