package com.watchstore.security.filter;

import com.watchstore.auth.entity.SessionStatus;
import com.watchstore.auth.entity.UserSession;
import com.watchstore.auth.repository.UserSessionRepository;
import com.watchstore.security.jwt.JwtService;
import com.watchstore.user.entity.User;
import com.watchstore.user.repository.UserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final UserSessionRepository userSessionRepository;
// chuỗi JWT để lấy email, auth_version, session_id, cùng danh sách roles (kèm tiền tố ROLE_) và permissions.
    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain
    ) throws ServletException, IOException {

        // 1. Trích xuất Header Authorization
        final String authHeader = request.getHeader("Authorization");
        final String jwt;
        final String userEmail;

        // 2. Kiểm tra định dạng Header (phải bắt đầu bằng "Bearer ")
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        // 3. Cắt chuỗi lấy Token
        jwt = authHeader.substring(7);

        try {
            // 4. Bắt buộc Token phải là loại ACCESS (Không chấp nhận REFRESH token ở đây)
            String tokenType = jwtService.extractTokenType(jwt);
            if (!"ACCESS".equals(tokenType)) {
                log.warn("Token loại {} không được phép truy cập API này", tokenType);
                filterChain.doFilter(request, response);
                return;
            }

            // 5. Trích xuất email từ JWT
            userEmail = jwtService.extractUsername(jwt);
            String sessionIdStr = jwtService.extractSessionId(jwt);

            // 6. Nếu email hợp lệ và chưa có Authentication trong SecurityContext
            if (userEmail != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                // Tìm User trong DB
                User user = userRepository.findByEmail(userEmail).orElse(null);
                // isTokenValid kiểm tra cả Expiration lẫn auth_version khớp DB
                if (user != null && jwtService.isTokenValid(jwt, user)) {
                    // CHECK TRẠNG THÁI SESSION TRONG DB -> Thu hồi Access Token tức thì khi Logout
                    if (sessionIdStr != null) {
                        UUID sessionId = UUID.fromString(sessionIdStr);
                        UserSession session = userSessionRepository.findById(sessionId).orElse(null);

                        if (session == null || session.getStatus() != SessionStatus.ACTIVE) {
                            log.warn("Access Token bị từ chối vì Session {} đã ngưng hoạt động/REVOKED", sessionIdStr);
                            filterChain.doFilter(request, response);
                            return;
                        }
                    }

                    // Lấy danh sách Roles và permission/Authorities của User
                    Set<SimpleGrantedAuthority> authorities = new HashSet<>();

                    List<String> roles = jwtService.extractClaim(jwt, claims -> claims.get("roles", List.class));
                    if (roles != null) {
                        roles.forEach(role -> authorities.add(new SimpleGrantedAuthority("ROLE_" + role)));
                    }

                    List<String> permissions = jwtService.extractClaim(jwt, claims -> claims.get("permissions", List.class));
                    if (permissions != null) {
                        permissions.forEach(perm -> authorities.add(new SimpleGrantedAuthority(perm)));
                    }

                    // Tạo đối tượng Authentication
                    UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                            user,
                            null,
                            authorities
                    );

                    authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

                    // 7. Thiết lập SecurityContext -> Đã Xác thực thành công!
                    SecurityContextHolder.getContext().setAuthentication(authToken);
                }
            }
        } catch (Exception e) {
            log.error("Lỗi xác thực JWT: {}", e.getMessage());
            // Để ngỏ SecurityContext trống -> Spring Security sẽ tự trả về lỗi 401 Unauthorized
        }

        // 8. Chuyển tiếp Request sang Filter tiếp theo
        filterChain.doFilter(request, response);
    }
}