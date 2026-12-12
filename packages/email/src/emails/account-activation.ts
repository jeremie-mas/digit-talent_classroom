import * as z from 'zod';

import { defineEmail } from '../send';
import { getDefaultTemplate } from '../templates';

/**
 * Sent when an access request is approved (or a super admin gives access) to someone without an
 * account: sign-up is closed, so this link is how they set their password and get in.
 */
export const accountActivationEmail = defineEmail({
  id: 'accountActivation',
  subject: 'Your Digit Talent access is ready',
  schema: z.object({
    email: z.email(),
    name: z.string().min(1),
    orgName: z.string().min(1),
    link: z.url()
  }),
  render: (fields) => {
    const content = `Hello ${fields.name},
    <p>Your access to <strong>${fields.orgName}</strong> on Digit Talent has been approved.</p>
    <p>Click the button below to choose your password and sign in (the link is valid for 7 days):</p>

    <div>
      <a class="button" href="${fields.link}">Activate my account</a>
    </div>

    <p>If you did not ask for this access, you can ignore this email.</p>
    `;

    return getDefaultTemplate(content);
  }
});
