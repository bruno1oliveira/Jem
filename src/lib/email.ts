import nodemailer from "nodemailer";

// Create reusable transporter
function createTransporter() {
    return nodemailer.createTransport({
        host: process.env.SMTP_HOST || "smtp.gmail.com",
        port: Number(process.env.SMTP_PORT) || 587,
        secure: process.env.SMTP_SECURE === "true",
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
    });
}

interface SendActivationEmailParams {
    to: string;
    schoolName: string;
    managerName: string;
    activationLink: string;
}

export async function sendActivationEmail({
    to,
    schoolName,
    managerName,
    activationLink,
}: SendActivationEmailParams) {
    const transporter = createTransporter();
    const fromName = process.env.SMTP_FROM_NAME || "JEM 2026 - Secretaria de Esportes";
    const fromEmail = process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER;

    const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0; padding:0; background-color:#f1f5f9; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f1f5f9; padding:40px 20px;">
        <tr>
            <td align="center">
                <table width="560" cellpadding="0" cellspacing="0" style="background-color:#ffffff; border-radius:16px; overflow:hidden; box-shadow:0 4px 6px rgba(0,0,0,0.07);">
                    <!-- Header -->
                    <tr>
                        <td style="background: linear-gradient(135deg, #059669, #047857); padding:32px; text-align:center;">
                            <h1 style="color:#ffffff; margin:0; font-size:24px; font-weight:700;">
                                🏆 JEM 2026
                            </h1>
                            <p style="color:#a7f3d0; margin:8px 0 0; font-size:14px;">
                                Jogos Esportivos Municipais de Caraguatatuba
                            </p>
                        </td>
                    </tr>

                    <!-- Body -->
                    <tr>
                        <td style="padding:32px;">
                            <h2 style="color:#0f172a; margin:0 0 16px; font-size:20px; font-weight:700;">
                                ✅ Cadastro Aprovado!
                            </h2>

                            <p style="color:#475569; font-size:15px; line-height:1.6; margin:0 0 16px;">
                                Olá, <strong>${managerName}</strong>!
                            </p>

                            <p style="color:#475569; font-size:15px; line-height:1.6; margin:0 0 24px;">
                                A solicitação de cadastro da escola <strong>${schoolName}</strong>
                                foi <span style="color:#059669; font-weight:700;">aprovada</span> pela
                                Secretaria de Esportes e Recreação de Caraguatatuba.
                            </p>

                            <!-- Info Box -->
                            <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f0fdf4; border:1px solid #bbf7d0; border-radius:12px; margin-bottom:24px;">
                                <tr>
                                    <td style="padding:20px;">
                                        <p style="color:#166534; font-size:13px; font-weight:600; margin:0 0 8px;">
                                            📋 Próximo passo:
                                        </p>
                                        <p style="color:#15803d; font-size:14px; line-height:1.5; margin:0;">
                                            Clique no botão abaixo para definir a senha de acesso da sua escola
                                            ao sistema JEM 2026.
                                        </p>
                                    </td>
                                </tr>
                            </table>

                            <!-- CTA Button -->
                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td align="center" style="padding:8px 0 24px;">
                                        <a href="${activationLink}"
                                           style="display:inline-block; background-color:#059669; color:#ffffff; text-decoration:none; font-size:16px; font-weight:700; padding:14px 40px; border-radius:12px; letter-spacing:0.5px;">
                                            DEFINIR MINHA SENHA
                                        </a>
                                    </td>
                                </tr>
                            </table>

                            <!-- Warning Box -->
                            <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#fffbeb; border:1px solid #fde68a; border-radius:12px; margin-bottom:24px;">
                                <tr>
                                    <td style="padding:16px;">
                                        <p style="color:#92400e; font-size:12px; font-weight:600; margin:0 0 4px;">
                                            ⚠️ Importante:
                                        </p>
                                        <p style="color:#a16207; font-size:12px; line-height:1.5; margin:0;">
                                            Este link é válido por <strong>24 horas</strong> e pode ser usado apenas uma vez.
                                            Caso expire, entre em contato com a Secretaria para solicitar um novo link.
                                        </p>
                                    </td>
                                </tr>
                            </table>

                            <!-- Fallback Link -->
                            <p style="color:#94a3b8; font-size:11px; line-height:1.5; margin:0; word-break:break-all;">
                                Se o botão não funcionar, copie e cole este link no seu navegador:<br>
                                <a href="${activationLink}" style="color:#059669;">${activationLink}</a>
                            </p>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td style="background-color:#f8fafc; padding:20px 32px; border-top:1px solid #e2e8f0; text-align:center;">
                            <p style="color:#94a3b8; font-size:11px; margin:0; line-height:1.5;">
                                © 2026 JEM - Jogos Esportivos Municipais<br>
                                Secretaria de Esportes e Recreação de Caraguatatuba
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>`;

    const textContent = `
JEM 2026 - Cadastro Aprovado!

Olá, ${managerName}!

A solicitação de cadastro da escola ${schoolName} foi APROVADA pela Secretaria de Esportes e Recreação de Caraguatatuba.

PRÓXIMO PASSO:
Acesse o link abaixo para definir a senha de acesso da sua escola ao sistema JEM 2026:

${activationLink}

⚠️ IMPORTANTE: Este link é válido por 24 horas e pode ser usado apenas uma vez.

---
© 2026 JEM - Jogos Esportivos Municipais
Secretaria de Esportes e Recreação de Caraguatatuba
    `.trim();

    const info = await transporter.sendMail({
        from: `"${fromName}" <${fromEmail}>`,
        to,
        subject: `✅ JEM 2026 - Cadastro da ${schoolName} Aprovado!`,
        text: textContent,
        html,
    });

    return info;
}

interface SendRejectionEmailParams {
    to: string;
    schoolName: string;
    managerName: string;
    reason: string;
}

export async function sendRejectionEmail({
    to,
    schoolName,
    managerName,
    reason,
}: SendRejectionEmailParams) {
    const transporter = createTransporter();
    const fromName = process.env.SMTP_FROM_NAME || "JEM 2026 - Secretaria de Esportes";
    const fromEmail = process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER;

    const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0; padding:0; background-color:#f1f5f9; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f1f5f9; padding:40px 20px;">
        <tr>
            <td align="center">
                <table width="560" cellpadding="0" cellspacing="0" style="background-color:#ffffff; border-radius:16px; overflow:hidden; box-shadow:0 4px 6px rgba(0,0,0,0.07);">
                    <tr>
                        <td style="background: linear-gradient(135deg, #059669, #047857); padding:32px; text-align:center;">
                            <h1 style="color:#ffffff; margin:0; font-size:24px; font-weight:700;">
                                🏆 JEM 2026
                            </h1>
                            <p style="color:#a7f3d0; margin:8px 0 0; font-size:14px;">
                                Jogos Esportivos Municipais de Caraguatatuba
                            </p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:32px;">
                            <h2 style="color:#0f172a; margin:0 0 16px; font-size:20px; font-weight:700;">
                                Cadastro Não Aprovado
                            </h2>
                            <p style="color:#475569; font-size:15px; line-height:1.6; margin:0 0 16px;">
                                Olá, <strong>${managerName}</strong>.
                            </p>
                            <p style="color:#475569; font-size:15px; line-height:1.6; margin:0 0 24px;">
                                Informamos que a solicitação de cadastro da escola <strong>${schoolName}</strong>
                                não foi aprovada neste momento.
                            </p>

                            <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#fef2f2; border:1px solid #fecaca; border-radius:12px; margin-bottom:24px;">
                                <tr>
                                    <td style="padding:20px;">
                                        <p style="color:#991b1b; font-size:13px; font-weight:600; margin:0 0 8px;">
                                            Motivo:
                                        </p>
                                        <p style="color:#dc2626; font-size:14px; line-height:1.5; margin:0;">
                                            ${reason}
                                        </p>
                                    </td>
                                </tr>
                            </table>

                            <p style="color:#475569; font-size:14px; line-height:1.6; margin:0;">
                                Caso tenha dúvidas, entre em contato com a Secretaria de Esportes
                                e Recreação de Caraguatatuba para mais informações.
                            </p>
                        </td>
                    </tr>
                    <tr>
                        <td style="background-color:#f8fafc; padding:20px 32px; border-top:1px solid #e2e8f0; text-align:center;">
                            <p style="color:#94a3b8; font-size:11px; margin:0; line-height:1.5;">
                                © 2026 JEM - Jogos Esportivos Municipais<br>
                                Secretaria de Esportes e Recreação de Caraguatatuba
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>`;

    const info = await transporter.sendMail({
        from: `"${fromName}" <${fromEmail}>`,
        to,
        subject: `JEM 2026 - Atualização sobre o cadastro da ${schoolName}`,
        text: `Olá, ${managerName}. A solicitação de cadastro da escola ${schoolName} não foi aprovada. Motivo: ${reason}. Entre em contato com a Secretaria de Esportes para mais informações.`,
        html,
    });

    return info;
}
