import "server-only";
import { sendEmail } from "./server";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendMembershipApprovedEmail({
  email,
  firstName,
}: {
  email: string;
  firstName?: string | null;
}) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  if (!siteUrl) {
    throw new Error("Site URL is not configured.");
  }

  const loginUrl = new URL("/login", siteUrl);

  if (loginUrl.protocol !== "https:") {
    throw new Error("Email links must use HTTPS.");
  }

  const name = firstName?.trim() || "Member";
  const safeName = escapeHtml(name);
  const safeUrl = escapeHtml(loginUrl.toString());

  return sendEmail({
    to: email,

    subject: "Welcome to Weiscoast — Membership Approved",

    text: [
      `Welcome, ${name}!`,
      "",
      "Your Weiscoast membership has been approved.",
      "",
      "You may now purchase items from our catalog whenever purchasing is available.",
      "",
      `Enter Weiscoast: ${loginUrl.toString()}`,
      "",
      "Game night invitations are managed separately.",
      "",
      "We look forward to seeing you around the table.",
      "",
      "Weiscoast Games · Weiscoast LLC",
      "ryan@weiscoast.com",
    ].join("\n"),

    html: `
      <!DOCTYPE html>
      <html lang="en">
      <body style="margin:0;padding:0;background:#e9e5dc;">
        <table role="presentation" width="100%"
          cellspacing="0" cellpadding="0">
          <tr>
            <td align="center" style="padding:24px 12px;">
              <table role="presentation" width="100%"
                cellspacing="0" cellpadding="0"
                style="max-width:580px;
                background:#101b17;
                color:#e8dcc4;
                border:1px solid #78613b;
                font-family:Georgia,serif;">
                <tr>
                  <td style="padding:36px 28px;">

                    <h1 style="text-align:center;
                      color:#c5a059;
                      letter-spacing:5px;
                      font-size:30px;
                      margin:0;">
                      WEISCOAST
                    </h1>

                    <p style="text-align:center;
                      color:#bfae90;
                      letter-spacing:3px;
                      font-size:11px;
                      margin:16px 0 28px;">
                      TABLETOP GAMING
                    </p>

                    <hr style="border:0;
                      border-top:1px solid #78613b;">

                    <h2 style="text-align:center;
                      font-weight:normal;
                      font-size:25px;
                      margin:30px 0;">
                      Welcome to the Community
                    </h2>

                    <p>Welcome, ${safeName}!</p>

                    <p style="line-height:1.7;">
                      Your Weiscoast membership
                      has been approved.
                    </p>

                    <p style="line-height:1.7;">
                      You may now purchase items from
                      our catalog whenever purchasing
                      is available.
                    </p>

                    <p style="text-align:center;
                      margin:32px 0;">
                      <a href="${safeUrl}"
                        style="display:inline-block;
                        background:#c5a059;
                        color:#101b17;
                        padding:16px 28px;
                        text-decoration:none;
                        font-weight:bold;">
                        Enter Weiscoast
                      </a>
                    </p>

                    <p style="color:#bfae90;
                      font-size:14px;
                      line-height:1.7;">
                      Game night invitations are
                      managed separately.
                    </p>

                    <p style="color:#bfae90;
                      font-size:14px;
                      line-height:1.7;">
                      We look forward to seeing you
                      around the table.
                    </p>

                    <hr style="border:0;
                      border-top:1px solid #78613b;
                      margin-top:28px;">

                    <p style="text-align:center;
                      color:#bfae90;
                      font-size:12px;
                      line-height:1.8;">
                      Weiscoast Games · Weiscoast LLC
                      <br>
                      <a href="mailto:ryan@weiscoast.com"
                        style="color:#c5a059;">
                        ryan@weiscoast.com
                      </a>
                    </p>

                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
  });
}
