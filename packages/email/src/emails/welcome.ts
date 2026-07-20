import * as z from 'zod';

import { defineEmail } from '../send';
import { getDefaultTemplate } from '../templates';

export const welcomeEmail = defineEmail({
  id: 'welcome',
  subject: 'Welcome to Digit Talent!',
  schema: z.object({
    name: z.string().min(1)
  }),
  render: (fields) => {
    const content = `
    <p>Dear ${fields.name},</p>
    <p>Welcome to Digit Talent — fueling dreams, forging success.</p>
    <p>
      You are all set to build and deliver training for your organization. If you have any questions, just reply to this email.
    </p>
    <div>
      <a class="button" href="https://www.digit-talent.com">Visit Digit Talent</a>
    </div>
  `;

    return getDefaultTemplate(content);
  }
});
