
import transporter from "../lib/mailer.js";
import { env } from "../config/env.js";

interface InvitationEmailInput {
  email: string;
  organizationName: string;
  role: string;
  invitationUrl: string;
  expiresAt: Date;
}

export const sendInvitationEmail = async (
  data: InvitationEmailInput
) => {
  await transporter.sendMail({
    from: env.MAIL_FROM,
    to: data.email,
    subject: `Invitation to join ${data.organizationName} on WorkSphere`,
    text: `
Hello,

You have been invited to join ${data.organizationName} on WorkSphere.

Your assigned role is: ${data.role}

Accept your invitation using this link:
${data.invitationUrl}

This invitation expires on: ${data.expiresAt.toLocaleString()}.

If you were not expecting this invitation, you can ignore this email.

Regards,
WorkSphere Team
    `,
  });
};
