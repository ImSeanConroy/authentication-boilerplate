/**
 * Shared email layout.
 *
 * Light-mode design — reliable across all email clients.
 * Matches the login page design using the app's CSS token palette.
 *
 * Palette (mirrors index.css :root tokens → hex):
 *   page bg     #f5f5f5   card       #ffffff   border    #e5e5e5
 *   brand label #888888   title      #191a19   body      #3d3d3d
 *   muted       #888888   primary    #191a19   destructive #dc4535
 *
 * Design tokens from the UI:
 *   card:        rounded-xl (12px)  shadow-xs  ring-1 ring-foreground/10
 *   button:      rounded-md (6px)
 *   no top accent bar, no internal dividers
 */

interface EmailTemplateOptions {
  title: string;
  preheader?: string;
  body: string;
  footerNote?: string;
}

export const emailTemplate = ({
  title,
  preheader,
  body,
  footerNote = "If you didn't request this, you can safely ignore this email.",
}: EmailTemplateOptions): string => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->
</head>
<body style="margin:0;padding:0;background-color:#f5f5f5;-webkit-font-smoothing:antialiased;">

  ${preheader ? `<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${preheader}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</div>` : ""}

  <!-- Outer wrapper -->
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f5f5f5;">
    <tr>
      <td align="center" style="padding:40px 16px;">

        <!-- Card -->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">

          <!-- Card body: rounded-xl (12px), subtle ring border, shadow-xs -->
          <tr>
            <td style="background-color:#ffffff;border:1px solid #e5e5e5;border-radius:12px;overflow:hidden;box-shadow:0 1px 3px 0 rgba(0,0,0,0.07),0 1px 2px -1px rgba(0,0,0,0.07);">

              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">

                <!-- Header -->
                <tr>
                  <td style="padding:32px 36px 20px;">
                    <p style="margin:0 0 8px;font-size:11px;color:#888888;letter-spacing:0.09em;text-transform:uppercase;font-weight:600;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,sans-serif;">Authentication</p>
                    <h1 style="margin:0;font-size:20px;font-weight:600;line-height:1.3;color:#191a19;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,sans-serif;">${title}</h1>
                  </td>
                </tr>

                <!-- Content -->
                <tr>
                  <td style="padding:4px 36px 8px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,sans-serif;font-size:14px;line-height:1.7;color:#3d3d3d;">
                    ${body}
                  </td>
                </tr>

                <!-- Footer note -->
                <tr>
                  <td style="padding:16px 36px 32px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,sans-serif;">
                    <p style="margin:0;font-size:13px;color:#888888;line-height:1.6;">${footerNote}</p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>

          <!-- Bottom footer -->
          <tr>
            <td style="padding:24px 0 0;text-align:center;">
              <p style="margin:0;font-size:12px;color:#aaaaaa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,sans-serif;">© ${new Date().getFullYear()} Authentication. All rights reserved.</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>

</body>
</html>
`;

/** Primary CTA button */
export const primaryButton = (href: string, label: string): string => `
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:20px 0 8px;">
  <tr>
    <td style="border-radius:6px;background-color:#191a19;">
      <a href="${href}" style="display:inline-block;padding:11px 22px;color:#ffffff;text-decoration:none;font-weight:500;font-size:14px;border-radius:6px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,sans-serif;">${label}</a>
    </td>
  </tr>
</table>
`;

/** Destructive CTA button (e.g. delete account) */
export const destructiveButton = (href: string, label: string): string => `
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:20px 0 8px;">
  <tr>
    <td style="border-radius:6px;background-color:#dc4535;">
      <a href="${href}" style="display:inline-block;padding:11px 22px;color:#ffffff;text-decoration:none;font-weight:500;font-size:14px;border-radius:6px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,sans-serif;">${label}</a>
    </td>
  </tr>
</table>
`;

/** Muted info box (e.g. highlight an email address, date, plan name, etc.) */
export const infoBox = (content: string): string => `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:16px 0;">
  <tr>
    <td style="background-color:#f5f5f5;border:1px solid #e5e5e5;border-radius:6px;padding:12px 16px;font-size:14px;color:#555555;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,sans-serif;">
      ${content}
    </td>
  </tr>
</table>
`;

