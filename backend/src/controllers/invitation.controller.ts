
// import type { Request, Response } from "express";
// import { ZodError } from "zod";

// import { createInvitation } from "../services/invitation.service.js";
// import { createInvitationSchema } from "../validations/invitation.validation.js";

// export const sendInvitation = async (
//   req: Request,
//   res: Response
// ) => {
//   try {
//     // 1. Get the logged-in user's ID
//     const userId = req.user?.userId;

//     if (!userId) {
//       return res.status(401).json({
//         success: false,
//         message: "Authentication required",
//       });
//     }

//     // 2. Validate the request body
//     const data = createInvitationSchema.parse(req.body);

//     // 3. Call the invitation service
//     const result = await createInvitation(userId, data);

//     // 4. Return successful response
//     return res.status(201).json({
//       success: true,
//       message: "Invitation created successfully",
//       data: result,
//     });
    
//   } catch (error) {
//     // 5. Handle validation errors
//     if (error instanceof ZodError) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid invitation details",
//         errors: error.issues,
//       });
//     }

//     // 6. Handle authorization errors
//     if (error instanceof Error) {
//       if (
//         error.message ===
//         "You are not an active owner of this organization"
//       ) {
//         return res.status(403).json({
//           success: false,
//           message: error.message,
//         });
//       }

//       // 7. Handle duplicate invitation
//       if (
//         error.message ===
//         "An active invitation already exists for this email"
//       ) {
//         return res.status(409).json({
//           success: false,
//           message: error.message,
//         });
//       }
//     }

//     // 8. Handle unexpected errors
//     return res.status(500).json({
//       success: false,
//       message: "Something went wrong while creating the invitation",
//     });
//   }
// };

import type { Request, Response } from "express";
import { ZodError } from "zod";

import { createInvitation } from "../services/invitation.service.js";
import { createInvitationSchema } from "../validations/invitation.validation.js";

export const sendInvitation = async (
  req: Request,
  res: Response
) => {
  try {
    // 1. Get the logged-in user's ID
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    // 2. Validate the request body
    const data = createInvitationSchema.parse(req.body);

    // 3. Call the invitation service
    const result = await createInvitation(userId, data);

    // 4. Return successful response
    return res.status(201).json({
      success: true,
      message: "Invitation created successfully",
      data: result,
    });

  } catch (error) {
    // 5. Handle validation errors
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: "Invalid invitation details",
        errors: error.issues,
      });
    }

    // 6. Handle known service errors
    if (error instanceof Error) {

      // User is not an active owner
      if (
        error.message ===
        "You are not an active owner of this organization"
      ) {
        return res.status(403).json({
          success: false,
          message: error.message,
        });
      }

      // User already belongs to this organization
      if (
        error.message ===
        "This user is already a member of your organization."
      ) {
        return res.status(409).json({
          success: false,
          message: error.message,
        });
      }

      // An active invitation already exists
      if (
        error.message ===
        "An active invitation already exists for this email"
      ) {
        return res.status(409).json({
          success: false,
          message: error.message,
        });
      }
    }

    // 7. Handle unexpected errors
    console.error("Invitation creation failed:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while creating the invitation",
    });
  }
};
