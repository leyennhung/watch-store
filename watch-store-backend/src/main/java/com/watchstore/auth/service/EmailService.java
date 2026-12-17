package com.watchstore.auth.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.util.HtmlUtils;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Value("${APP_FRONTEND_URL:http://localhost:3000}")
    private String frontendUrl;

    @Async // Chạy trên Thread riêng, không làm nghẽn Request Đăng ký
    public void sendVerificationEmail(String toEmail, String fullName, String rawToken) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            // Đảm bảo setFrom không bị rỗng
            if (fromEmail == null || fromEmail.trim().isEmpty()) {
                throw new IllegalArgumentException("Cấu hình spring.mail.username đang bị rỗng.");
            }

            helper.setFrom(fromEmail);
            helper.setTo(toEmail.trim());
            helper.setSubject("Xác thực tài khoản - WINNIEE STORE");

            // Tạo link kích hoạt
            String verifyLink = frontendUrl.replaceFirst("/+$", "") + "/verify-email?token=" + rawToken;

            // Nội dung email dùng inline CSS để hiển thị ổn định trên các ứng dụng mail.
            String safeName = HtmlUtils.htmlEscape(
                    fullName == null || fullName.isBlank() ? "bạn" : fullName.trim());
            String safeVerifyLink = HtmlUtils.htmlEscape(verifyLink);
            String htmlContent = """
                <!DOCTYPE html>
                <html lang="vi">
                  <body style="margin:0; padding:0; background-color:#f4f6fa; font-family:Arial, Helvetica, sans-serif; color:#253047;">
                    <table role="presentation" width="100%%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f4f6fa; padding:32px 16px;">
                      <tr><td align="center">
                        <table role="presentation" width="100%%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px; background-color:#ffffff; border:1px solid #e5e9f0; border-radius:12px; overflow:hidden;">
                          <tr><td style="background-color:#0f1f3d; padding:24px 32px;">
                            <div style="font-size:12px; letter-spacing:2px; font-weight:bold; color:#c7d2e5;">WINNIEE STORE</div>
                          </td></tr>
                          <tr><td style="padding:36px 32px 20px;">
                            <h1 style="margin:24px 0 12px; color:#0f1f3d; font-size:24px; line-height:1.35;">Kích hoạt tài khoản của bạn</h1>
                            <p style="margin:0 0 16px; font-size:15px; line-height:1.7;">Xin chào <strong>%s</strong>,</p>
                            <p style="margin:0 0 24px; color:#536078; font-size:15px; line-height:1.7;">Cảm ơn bạn đã đăng ký tại WINNIEE STORE. Xác nhận địa chỉ email để hoàn tất đăng ký và bắt đầu sử dụng tài khoản.</p>
                            <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 auto 24px;">
                              <tr><td align="center" bgcolor="#0f1f3d" style="border-radius:6px;">
                                <a href="%s" style="display:inline-block; padding:14px 28px; border:1px solid #0f1f3d; border-radius:6px; background-color:#0f1f3d; color:#ffffff; font-size:15px; font-weight:bold; text-decoration:none;">Xác thực tài khoản</a>
                              </td></tr>
                            </table>
                            <p style="margin:0 0 8px; color:#536078; font-size:13px; line-height:1.6;">Nếu nút không hoạt động, hãy sao chép đường dẫn này vào trình duyệt:</p>
                            <p style="margin:0 0 20px; font-size:13px; line-height:1.6; word-break:break-all;"><a href="%s" style="color:#0f1f3d;">%s</a></p>
                            <div style="padding:14px 16px; border-radius:6px; background-color:#f4f6fa; color:#536078; font-size:13px; line-height:1.6;">Liên kết có hiệu lực trong <strong>24 giờ</strong>. Nếu bạn không tạo tài khoản này, bạn có thể bỏ qua email.</div>
                          </td></tr>
                          <tr><td style="padding:20px 32px; border-top:1px solid #e5e9f0; color:#7b8495; font-size:12px; line-height:1.6;">Email tự động từ WINNIEE STORE. Vui lòng không trả lời email này.</td></tr>
                        </table>
                      </td></tr>
                    </table>
                  </body>
                </html>
            """.formatted(safeName, safeVerifyLink, safeVerifyLink, safeVerifyLink);

            helper.setText(htmlContent, true);
            mailSender.send(message);

            log.info("Đã gửi email xác thực thành công tới: {}", toEmail);
        } catch (MessagingException e) {
            log.error("Lỗi khi gửi email xác thực tới {}: {}", toEmail, e.getMessage());
        }
    }

    // Mã OTP 6 số
    @Async
    public void sendResetPasswordOtpEmail(String toEmail, String fullName, String otpCode) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(toEmail);
            helper.setSubject("Mã xác thực đặt lại mật khẩu - WINNIEE STORE");

            String safeName = HtmlUtils.htmlEscape(
                    fullName == null || fullName.isBlank() ? "bạn" : fullName.trim());
            String safeOtpCode = HtmlUtils.htmlEscape(otpCode == null ? "" : otpCode);
            String htmlContent = """
                <!DOCTYPE html>
                <html lang="vi">
                  <body style="margin:0; padding:0; background-color:#f4f6fa; font-family:Arial, Helvetica, sans-serif; color:#253047;">
                    <table role="presentation" width="100%%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f4f6fa; padding:32px 16px;">
                      <tr><td align="center">
                        <table role="presentation" width="100%%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px; background-color:#ffffff; border:1px solid #e5e9f0; border-radius:12px; overflow:hidden;">
                          <tr><td style="background-color:#0f1f3d; padding:24px 32px;">
                            <div style="font-size:12px; letter-spacing:2px; font-weight:bold; color:#c7d2e5;">WINNIEE STORE</div>
                          </td></tr>
                          <tr><td style="padding:36px 32px 20px;">
                            <h1 style="margin:0 0 12px; color:#0f1f3d; font-size:24px; line-height:1.35;">Đặt lại mật khẩu</h1>
                            <p style="margin:0 0 16px; font-size:15px; line-height:1.7;">Xin chào <strong>%s</strong>,</p>
                            <p style="margin:0 0 20px; color:#536078; font-size:15px; line-height:1.7;">Bạn vừa yêu cầu đặt lại mật khẩu cho tài khoản WINNIEE STORE. Nhập mã xác thực bên dưới để tiếp tục:</p>
                            <div style="margin:0 0 20px; padding:18px 16px; border:1px solid #e5e9f0; border-radius:8px; background-color:#f4f6fa; text-align:center;">
                              <div style="color:#7b8495; font-size:12px; letter-spacing:1px;">MÃ XÁC THỰC</div>
                              <div style="margin-top:8px; color:#0f1f3d; font-size:30px; font-weight:bold; letter-spacing:8px;">%s</div>
                            </div>
                            <div style="padding:14px 16px; border-radius:6px; background-color:#f4f6fa; color:#536078; font-size:13px; line-height:1.6;">Mã có hiệu lực trong <strong>5 phút</strong>. Vì lý do bảo mật, vui lòng không chia sẻ mã này với bất kỳ ai.</div>
                          </td></tr>
                          <tr><td style="padding:20px 32px; border-top:1px solid #e5e9f0; color:#7b8495; font-size:12px; line-height:1.6;">Nếu bạn không yêu cầu đặt lại mật khẩu, hãy bỏ qua email này. Email tự động từ WINNIEE STORE, vui lòng không trả lời.</td></tr>
                        </table>
                      </td></tr>
                    </table>
                  </body>
                </html>
            """.formatted(safeName, safeOtpCode);

            helper.setText(htmlContent, true);
            mailSender.send(message);

            log.info("Đã gửi email chứa mã OTP khôi phục mật khẩu thành công tới: {}", toEmail);
        } catch (Exception e) {
            log.error("Lỗi khi gửi email OTP tới {}: {}", toEmail, e.getMessage());
        }
    }
}
