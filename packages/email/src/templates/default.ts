import type { EmailBranding } from '../core/branding';
import { env } from '../config/env';

const DEFAULT_BUTTON_COLOR = '#F26A21';
const PLATFORM_NAME = 'Digit Talent';
const PLATFORM_WEBSITE = 'https://www.digit-talent.com';
const PLATFORM_NAVY = '#061829';

function resolvePlatformLogoUrl(): string {
  if (env.BRAND_LOGO_URL?.trim()) {
    return env.BRAND_LOGO_URL.trim();
  }

  const origin = env.DASHBOARD_ORIGIN?.trim()?.replace(/\/$/, '');
  if (origin) {
    return `${origin}/digit-talent-logo.png`;
  }

  return 'http://localhost:5173/digit-talent-logo.png';
}

function escapeHtmlAttr(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function buildOrgMasthead(branding: NonNullable<EmailBranding>): string {
  const logoUrl = branding.logoUrl;
  const orgName = branding.orgName ? escapeHtmlAttr(branding.orgName) : '';

  if (logoUrl) {
    const nameHtml = orgName
      ? `<span style="margin-left:10px;font-size:16px;font-weight:600;color:#111827;vertical-align:middle;">${orgName}</span>`
      : '';
    return `<img src="${logoUrl}" alt="${orgName || 'Logo'}" style="max-height:40px;width:auto;display:inline-block;vertical-align:middle;" />${nameHtml}`;
  }

  if (orgName) {
    return `<span style="font-size:18px;font-weight:600;color:#111827;">${orgName}</span>`;
  }

  return buildPlatformMasthead();
}

function buildPlatformMasthead(): string {
  return `<a href="${PLATFORM_WEBSITE}" target="_blank" style="display:inline-block;">
        <img src="${resolvePlatformLogoUrl()}" alt="${PLATFORM_NAME}" width="160" style="width:160px;height:auto;display:block;" />
      </a>`;
}

export const getDefaultTemplate = (content: string, branding?: EmailBranding): string => {
  const buttonColor = branding?.themeColor || DEFAULT_BUTTON_COLOR;
  const isPlatformBrand = !branding?.logoUrl && !branding?.orgName;
  const masthead = isPlatformBrand ? buildPlatformMasthead() : buildOrgMasthead(branding!);
  const headerBg = isPlatformBrand ? PLATFORM_NAVY : '#ffffff';
  const headerBorder = isPlatformBrand ? PLATFORM_NAVY : '#f0f0f0';

  return `<!DOCTYPE html>
<html>

<head>
  <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, minimum-scale=1" />
  <base target="_blank" />

  <style>
    body {
      background-color: #F4F6F8;
      font-family: "Poppins", "Helvetica Neue", "Segoe UI", Helvetica,
        sans-serif;
      font-size: 15px;
      font-weight: 400;
      line-height: 26px;
      margin: 0;
    }

    pre {
      background: #f4f4f4;
      padding: 2px;
    }

    hr {
      border-top: 1px dashed #94a3b8;
      margin-top: 1rem;
      margin-bottom: 1rem;
    }

    table {
      width: 100%;
    }

    table td {
      padding: 5px 10px 0px;
      vertical-align: middle;
    }

    .brandcolor {
      color: #F26A21;
    }

    .tooltip {
      background-color: #f1f5f9;
      padding: 1rem;
      border-radius: 1rem;
      color: #475569;
      margin-top: 15px;
      margin-bottom: 15px;
    }

    .tooltip a {
      color: #1e293b;
    }

    .button {
      margin-top: 12px;
      background: ${buttonColor};
      border-radius: 9999px;
      text-decoration: none !important;
      color: #fff !important;
      font-weight: 600;
      padding: 10px 18px;
      display: inline-block;
      font-size: 14px;
      line-height: 20px;
      box-shadow: 0 12px 30px -10px rgba(242, 106, 33, 0.45);
    }

    .footer {
      text-align: center;
      font-size: 11px;
      color: #94a3b8;
    }

    .footer a {
      color: #94a3b8;
    }

    img {
      max-width: 100%;
      height: auto;
    }

    h1,
    h2,
    h3,
    h4 {
      font-weight: 600;
    }
  </style>
</head>

<body style="
      background-color: #F4F6F8;
      font-family: 'Poppins', 'Helvetica Neue', 'Segoe UI', Helvetica,
        sans-serif;
      font-size: 15px;
      line-height: 26px;
      padding: 20px 15px;
      margin: 0;
      color: #1e293b;
    ">
  <div style="background-color:#fff;max-width:525px;margin:0 auto;border-radius:8px;overflow:hidden;">
    <div style="padding:16px;border-bottom:1px solid ${headerBorder};background-color:${headerBg};">
      ${masthead}
    </div>
    <div style="padding:10px 15px;">
      ${content}
    </div>
    <div class="footer" style="
      text-align:center;
      font-size:11px;
      color:#94a3b8;
      padding:24px 30px;
      border-top:1px solid #f0f0f0;">
      ${PLATFORM_NAME} ${new Date().getFullYear()}. All rights reserved.
      <br />
      <a href="${PLATFORM_WEBSITE}" style="color:#94a3b8;text-decoration:none;">Website</a>
    </div>
  </div>
</body>

</html>
`;
};
