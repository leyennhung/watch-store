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
            helper.setSubject("Xác thực tài khoản - Watch Store");

            // Tạo link kích hoạt
            String verifyLink = frontendUrl.replaceFirst("/+$", "") + "/verify-email?token=" + rawToken;

            // Nội dung Email HTML
            String htmlContent = """
                <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
                    <h2>Xin chào %s,</h2>
                    <p>Cảm ơn bạn đã đăng ký tài khoản tại <strong>Watch Store</strong>.</p>
                    <p>Vui lòng nhấn vào nút bên dưới để xác thực địa chỉ email và kích hoạt tài khoản của bạn:</p>
                    <div style="margin: 30px 0;">
                        <a href="%s" style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold;">Xác thực tài khoản</a>
                    </div>
                    <p>Hoặc bạn có thể copy đường dẫn sau vào trình duyệt:</p>
                    <p><a href="%s">%s</a></p>
                    <p><em>Lưu ý: Đường dẫn này có hiệu lực trong vòng 24 giờ.</em></p>
                    <hr>
                    <p style="font-size: 12px; color: #777;">Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email này.</p>
                </div>
            """.formatted(HtmlUtils.htmlEscape(fullName == null ? "" : fullName),
                    verifyLink, verifyLink, verifyLink);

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
            helper.setSubject("Mã xác thực đặt lại mật khẩu - Watch Store");

            String htmlContent = "<div style='font-family: Arial, sans-serif; padding: 20px; color: #333;'>"
                    + "<h2>Xin chào " + (fullName != null ? fullName : "Khách hàng") + ",</h2>"
                    + "<p>Bạn đã yêu cầu đặt lại mật khẩu cho tài khoản tại <b>Watch Store</b>.</p>"
                    + "<p>Mã xác thực OTP của bạn là:</p>"
                    + "<h1 style='color: #d9534f; letter-spacing: 5px; background: #f4f4f4; padding: 10px; display: inline-block;'>" + otpCode + "</h1>"
                    + "<p>Mã này có hiệu lực trong <b>5 phút</b>. Vui lòng không chia sẻ mã này cho bất kỳ ai.</p>"
                    + "<br><p>Trân trọng,<br>Đội ngũ Watch Store</p>"
                    + "</div>";

            helper.setText(htmlContent, true);
            mailSender.send(message);

            log.info("Đã gửi email chứa mã OTP khôi phục mật khẩu thành công tới: {}", toEmail);
        } catch (Exception e) {
            log.error("Lỗi khi gửi email OTP tới {}: {}", toEmail, e.getMessage());
        }
    }
}
