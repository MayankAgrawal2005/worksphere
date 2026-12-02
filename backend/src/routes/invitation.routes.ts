
import { Router } from "express";

import { sendInvitation } from "../controllers/invitation.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import {verifyInvitationController,registerFromInvitationController,acceptInvitationController,
} from "../controllers/accept-invitation.controller.js";
const router = Router();

router.post("/", authenticate, sendInvitation);

// Verify invitation (Public)
router.post("/verify", verifyInvitationController);

// Register new user and accept invitation (Public)
router.post("/accept/register", registerFromInvitationController);

// Accept invitation (Existing authenticated user)
router.post("/accept", authenticate, acceptInvitationController);

export default router;
