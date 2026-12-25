
const transport = require("../config/mail");
const env = require("../config/env");
const path = require("path");

const sendVerificationMail = async ({
    email,
    verificationToken,
    otp,
}) => {
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    if (!normalizedEmail) {
        throw new Error("Recipient email is required.");
    }

    if (!verificationToken || typeof verificationToken !== "string") {
        throw new Error("Verification token is required.");
    }

    if (!otp || (typeof otp !== "string" && typeof otp !== "number")) {
        throw new Error("Verification OTP is required.");
    }

    if (!env.frontendUrl) {
        throw new Error("CLIENT_URL is not configured");
    }

    const verificationUrl = new URL(
        "/verify-mail",
        env.frontendUrl
    );

    verificationUrl.searchParams.set("token", verificationToken);

    const safeOtp = escapeHtml(String(otp));
    const safeVerificationUrl = escapeHtml(
        verificationUrl.toString()
    );

    const info = await transport.sendMail({
        from: {
            name: "TallySpurt",
            address: env.smtp.from,
        },

        to: normalizedEmail,

        subject: "Action Required: Verify Your TallySpurt Email",

        text: `
            Welcome to TallySpurt!
            We're glad to have you onboard.
            To complete your account setup, please verify your email address.
            Your verification code is: ${otp}
            You can also verify your email using this link:
            ${verificationUrl.toString()}
            If you did not request this verification, you can safely ignore this email.
            Regards,
            Team TallySpurt
        `.trim(),

        html: `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <meta name="color-scheme" content="light">
                <meta name="supported-color-schemes" content="light">

                <title>Verify Your Email - TallySpurt</title>
            </head>

            <body style="
                margin: 0;
                padding: 0;
                background-color: #F3F6FA;
                font-family: Arial, Helvetica, sans-serif;
                color: #1E293B;
            ">

                <!-- Hidden Preview Text -->
                <div style="
                    display: none;
                    max-height: 0;
                    overflow: hidden;
                    opacity: 0;
                    color: transparent;
                ">
                    Welcome to TallySpurt! Verify your email to complete
                    your account setup.
                </div>

                <table
                    role="presentation"
                    width="100%"
                    cellpadding="0"
                    cellspacing="0"
                    border="0"
                    style="background-color: #F3F6FA;"
                >
                    <tr>
                        <td align="center" style="padding: 40px 16px;">

                            <!-- Main Container -->
                            <table
                                role="presentation"
                                width="100%"
                                cellpadding="0"
                                cellspacing="0"
                                border="0"
                                style="
                                    max-width: 560px;
                                    background-color: #FFFFFF;
                                    border-radius: 12px;
                                    overflow: hidden;
                                "
                            >

                                <!-- Brand Header -->
                                <tr>
                                    <td
                                        align="center"
                                        style="
                                            padding: 32px 24px 26px;
                                            background-color: #FFFFFF;
                                        "
                                    >
                                        <img
                                            src="cid:tallyspurt-logo"
                                            width="76"
                                            height="76"
                                            alt="TallySpurt Logo"
                                            style="
                                                display: block;
                                                width: 76px;
                                                height: 76px;
                                                border: 0;
                                                outline: none;
                                            "
                                        />

                                        <h1 style="
                                            margin: 12px 0 5px;
                                            color: #0B2E63;
                                            font-size: 27px;
                                            line-height: 34px;
                                            font-weight: 700;
                                        ">
                                            TallySpurt
                                        </h1>

                                        <p style="
                                            margin: 0;
                                            color: #64748B;
                                            font-size: 11px;
                                            letter-spacing: 2px;
                                            font-weight: 600;
                                        ">
                                            RETAIL MANAGEMENT PLATFORM
                                        </p>
                                    </td>
                                </tr>

                                <!-- Main Content -->
                                <tr>
                                    <td style="
                                        padding: 32px 32px 20px;
                                        border-top: 1px solid #E9EEF5;
                                    ">

                                        <h2 style="
                                            margin: 0 0 16px;
                                            color: #102D59;
                                            font-size: 25px;
                                            line-height: 34px;
                                            font-weight: 700;
                                        ">
                                            Verify your email address
                                        </h2>

                                        <p style="
                                            margin: 0 0 14px;
                                            color: #475569;
                                            font-size: 15px;
                                            line-height: 25px;
                                        ">
                                            Hello,
                                        </p>

                                        <p style="
                                            margin: 0 0 24px;
                                            color: #475569;
                                            font-size: 15px;
                                            line-height: 25px;
                                        ">
                                            Welcome to <strong style="color: #0B2E63;">
                                                TallySpurt
                                            </strong>!
                                            We're glad to have you onboard.
                                            Please verify your email address
                                            to continue setting up your account.
                                        </p>

                                        <!-- OTP Section -->
                                        <table
                                            role="presentation"
                                            width="100%"
                                            cellpadding="0"
                                            cellspacing="0"
                                            border="0"
                                            style="
                                                background-color: #F0F6FF;
                                                border: 1px solid #DBEAFE;
                                                border-radius: 10px;
                                            "
                                        >
                                            <tr>
                                                <td
                                                    align="center"
                                                    style="padding: 22px 16px;"
                                                >
                                                    <p style="
                                                        margin: 0 0 12px;
                                                        color: #475569;
                                                        font-size: 12px;
                                                        font-weight: 700;
                                                        letter-spacing: 1.5px;
                                                    ">
                                                        YOUR VERIFICATION CODE
                                                    </p>

                                                    <p style="
                                                        margin: 0;
                                                        color: #0B2E63;
                                                        font-size: 32px;
                                                        line-height: 40px;
                                                        font-weight: 700;
                                                        letter-spacing: 8px;
                                                    ">
                                                        ${safeOtp}
                                                    </p>

                                                    <p style="
                                                        margin: 12px 0 0;
                                                        color: #64748B;
                                                        font-size: 12px;
                                                        line-height: 18px;
                                                    ">
                                                        Enter this code to verify
                                                        your email address.
                                                    </p>
                                                </td>
                                            </tr>
                                        </table>

                                        <!-- Alternative Verification -->
                                        <p style="
                                            margin: 26px 0 16px;
                                            color: #475569;
                                            font-size: 14px;
                                            line-height: 22px;
                                            text-align: center;
                                        ">
                                            Or verify your email directly
                                            using the button below.
                                        </p>

                                        <!-- CTA Button -->
                                        <table
                                            role="presentation"
                                            cellpadding="0"
                                            cellspacing="0"
                                            border="0"
                                            align="center"
                                        >
                                            <tr>
                                                <td
                                                    align="center"
                                                    bgcolor="#1769D2"
                                                    style="
                                                        border-radius: 7px;
                                                    "
                                                >
                                                    <a
                                                        href="${safeVerificationUrl}"
                                                        target="_blank"
                                                        style="
                                                            display: inline-block;
                                                            padding: 15px 32px;
                                                            color: #FFFFFF;
                                                            font-size: 15px;
                                                            line-height: 20px;
                                                            font-weight: 700;
                                                            text-decoration: none;
                                                            border-radius: 7px;
                                                        "
                                                    >
                                                        Verify Email Address
                                                    </a>
                                                </td>
                                            </tr>
                                        </table>

                                        <!-- Fallback Link -->
                                        <p style="
                                            margin: 26px 0 8px;
                                            color: #64748B;
                                            font-size: 12px;
                                            line-height: 19px;
                                        ">
                                            If the button doesn't work, copy
                                            and paste the following link into
                                            your browser:
                                        </p>

                                        <p style="
                                            margin: 0 0 24px;
                                            font-size: 12px;
                                            line-height: 19px;
                                            word-break: break-all;
                                        ">
                                            <a
                                                href="${safeVerificationUrl}"
                                                style="
                                                    color: #1769D2;
                                                    text-decoration: underline;
                                                "
                                            >
                                                ${safeVerificationUrl}
                                            </a>
                                        </p>

                                        <!-- Security Notice -->
                                        <table
                                            role="presentation"
                                            width="100%"
                                            cellpadding="0"
                                            cellspacing="0"
                                            border="0"
                                        >
                                            <tr>
                                                <td style="
                                                    padding: 16px;
                                                    background-color: #F8FAFC;
                                                    border-radius: 7px;
                                                    border-left: 3px solid #1769D2;
                                                ">
                                                    <p style="
                                                        margin: 0;
                                                        color: #475569;
                                                        font-size: 12px;
                                                        line-height: 20px;
                                                    ">
                                                        <strong>Security Notice:</strong>
                                                        If you did not request this
                                                        verification, you can safely
                                                        ignore this email.
                                                        Do not share your verification
                                                        code with anyone.
                                                    </p>
                                                </td>
                                            </tr>
                                        </table>

                                    </td>
                                </tr>

                                <!-- Footer -->
                                <tr>
                                    <td
                                        align="center"
                                        style="
                                            padding: 24px 20px;
                                            background-color: #F8FAFC;
                                            border-top: 1px solid #E9EEF5;
                                        "
                                    >
                                        <p style="
                                            margin: 0 0 8px;
                                            color: #475569;
                                            font-size: 13px;
                                            line-height: 20px;
                                            font-weight: 600;
                                        ">
                                            Thank you for choosing TallySpurt.
                                        </p>

                                        <p style="
                                            margin: 0 0 12px;
                                            color: #64748B;
                                            font-size: 12px;
                                            line-height: 19px;
                                        ">
                                            Simplifying business management,
                                            one shop at a time.
                                        </p>

                                        <p style="
                                            margin: 0;
                                            color: #94A3B8;
                                            font-size: 11px;
                                            line-height: 18px;
                                        ">
                                            This is an automated message.
                                            Please do not reply.
                                        </p>

                                        <p style="
                                            margin: 12px 0 0;
                                            color: #94A3B8;
                                            font-size: 11px;
                                        ">
                                            &copy; ${new Date().getFullYear()}
                                            TallySpurt. All rights reserved.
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

        // Inline Logo Attachment
        attachments: [
            {
                filename: "tallyspurt-logo.png",
                path: path.join(
                    __dirname,
                    "../assets/tallyspurt-logo.png"
                ),
                cid: "tallyspurt-logo",
                contentDisposition: "inline",
            },
        ],
    });

    const accepted = Array.isArray(info.accepted)
        ? info.accepted.map((entry) => String(entry).toLowerCase())
        : [];
    const rejected = Array.isArray(info.rejected)
        ? info.rejected.map((entry) => String(entry).toLowerCase())
        : [];

    if (!accepted.includes(normalizedEmail) || rejected.includes(normalizedEmail)) {
        const error = new Error(
            `SMTP server rejected recipient: ${normalizedEmail}`
        );
        error.code = "SMTP_RECIPIENT_REJECTED";
        error.rejected = rejected;
        error.accepted = accepted;
        throw error;
    }

    return {
        messageId: info.messageId,
        accepted: info.accepted,
        rejected: info.rejected,
    };
};

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
    })[char]);
}

module.exports = sendVerificationMail;
