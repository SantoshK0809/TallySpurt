const transport = require("../config/mail");

const sendVerificationMail = async ({
    email,
    verificationToken,
    otp,
}) => {
    const verificationUrl = new URL(
        "/verify-mail",
        process.env.FRONTEND_URL
    );

    verificationUrl.searchParams.set("token", verificationToken);

    const info = await transport.sendMail({
        from: {
            name: "TallySpurt",
            address: process.env.SMTP_FROM || process.env.SMTP_USER,
        },
        to: email,
        subject: "Verify your email - TallySpurt",
        text: `
                Welcome to TallySpurt!
                Your email verification OTP is: ${otp}
                You can also verify your email using this link:
                ${verificationUrl.toString()}
                If you did not expect this email, please ignore it.
        `,
        html: `
            <!DOCTYPE html>
            <html>
                <body style="font-family: Arial, sans-serif;">
                    <h2>Welcome to TallySpurt!</h2>
                    <p>
                        Please verify your email address
                        to continue setting up your account.
                    </p>
                    <h3>Your verification OTP</h3>
                    <h2 style="letter-spacing: 5px;">
                        ${escapeHtml(String(otp))}
                    </h2>
                    <p>
                        Alternatively, click the button below:
                    </p>
                    <a
                        href="${escapeHtml(verificationUrl.toString())}"
                        style="
                            display: inline-block;
                            padding: 12px 24px;
                            background-color: #2563eb;
                            color: white;
                            text-decoration: none;
                            border-radius: 6px;
                        "
                    >
                        Verify Email
                    </a>
                    <p>
                        If you did not request this email,
                        you can safely ignore it.
                    </p>
                </body>
            </html>
        `,
    });

    return {
        messageId: info.messageId,
        accepted: info.accepted,
        rejected: info.rejected,
    };
};

function escapeHtml(value) {
    return value.replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
    })[char]);
}

module.exports = sendVerificationMail;