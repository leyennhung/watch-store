package com.watchstore.security.config;

import com.watchstore.security.filter.JwtAuthenticationFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthFilter) {
        this.jwtAuthFilter = jwtAuthFilter;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                // 1. KÍCH HOẠT CORS cấu hình với Bean corsConfigurationSource() bên dưới
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))

                // 2. Tắt CSRF do sử dụng Stateless JWT
                .csrf(AbstractHttpConfigurer::disable)

                // 3. Phân quyền Request
                .authorizeHttpRequests(auth -> auth
                                // Cho phép TẤT CẢ các request Preflight (OPTIONS) đi qua mà không cần xác thực
                                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                                .requestMatchers(HttpMethod.POST, "/api/v1/chatbot/messages").permitAll()

                                // Công khai các endpoint Auth
                                .requestMatchers(
                                        "/api/v1/auth/register",
                                        "/api/v1/auth/login",
                                        "/api/v1/auth/google",
                                        "/api/v1/auth/facebook",
                                        "/api/v1/auth/refresh",
                                        "/api/v1/auth/verify-email",
                                        "/api/v1/auth/resend-verification",
                                        "/api/v1/auth/logout",
                                        "/api/v1/auth/forgot-password/**"
                                ).permitAll()

                                // Public GET APIs
                                .requestMatchers(
                                        HttpMethod.GET,
                                        "/api/v1/warranties/lookup",
                                        "/api/v1/home/**",
                                        "/api/v1/brands/**",
                                        "/api/v1/categories/**",
                                        "/api/v1/products",
                                        "/api/v1/products/**",
                                        "/api/v1/movements/**",
                                        "/api/v1/movements"
                                ).permitAll()

                                // Bảo vệ logout-all
                                .requestMatchers("/api/v1/auth/logout-all").authenticated()

                                // Client / Member APIs
                                .requestMatchers("/api/v1/users/me").authenticated()

                                // Giỏ hàng, checkout, vận chuyển và đặt hàng.
                                .requestMatchers(
                                        "/api/v1/cart/**",
                                        "/api/v1/wishlist/**",
                                        "/api/v1/checkout/**",
                                        "/api/v1/shipping/ghn/**",
                                        "/api/v1/orders/**"
                                ).hasRole("CUSTOMER")

                                // VNPay gọi IPN và chuyển hướng khách hàng về hệ thống.
                                .requestMatchers(
                                        HttpMethod.GET,
                                        "/api/v1/payments/vnpay/ipn",
                                        "/api/v1/payments/vnpay/return"
                                ).permitAll()

                                // Dashboard
//                        .requestMatchers("/api/v1/dashboard/full/**").hasAnyAuthority("DASHBOARD_FULL_READ", "ROLE_ADMIN")
//                        .requestMatchers("/api/v1/dashboard/limited/**").hasAnyAuthority("DASHBOARD_FULL_READ", "ROLE_ADMIN")
                                // Management / Staff / Admin APIs (Phân quyền chi tiết)
                                // Dashboard
                                .requestMatchers(HttpMethod.GET, "/api/v1/admin/dashboard/**").hasAnyAuthority("ROLE_ADMIN", "DASHBOARD_READ")

                                // Customer
                                .requestMatchers(
                                        HttpMethod.GET, "/api/v1/admin/customers/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "CUSTOMER_READ")

                                .requestMatchers(
                                        HttpMethod.POST,
                                        "/api/v1/admin/customers/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "CUSTOMER_MANAGE")

                                .requestMatchers(
                                        HttpMethod.PUT,
                                        "/api/v1/admin/customers/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "CUSTOMER_MANAGE")

                                .requestMatchers(
                                        HttpMethod.PATCH,
                                        "/api/v1/admin/customers/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "CUSTOMER_MANAGE")

                                .requestMatchers(
                                        HttpMethod.DELETE,
                                        "/api/v1/admin/customers/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "CUSTOMER_MANAGE")


                                // Product
                                .requestMatchers(
                                        HttpMethod.GET,
                                        "/api/v1/admin/products/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "PRODUCT_READ")

                                .requestMatchers(
                                        HttpMethod.POST,
                                        "/api/v1/admin/products/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "PRODUCT_MANAGE")

                                .requestMatchers(
                                        HttpMethod.PUT,
                                        "/api/v1/admin/products/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "PRODUCT_MANAGE")

                                .requestMatchers(
                                        HttpMethod.PATCH,
                                        "/api/v1/admin/products/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "PRODUCT_MANAGE")

                                .requestMatchers(
                                        HttpMethod.DELETE,
                                        "/api/v1/admin/products/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "PRODUCT_MANAGE")

                                // Brand
                                .requestMatchers(
                                        HttpMethod.GET,
                                        "/api/v1/admin/brands/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "BRAND_READ")

                                .requestMatchers(
                                        HttpMethod.POST,
                                        "/api/v1/admin/brands/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "BRAND_MANAGE")

                                .requestMatchers(
                                        HttpMethod.PUT,
                                        "/api/v1/admin/brands/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "BRAND_MANAGE")

                                .requestMatchers(
                                        HttpMethod.PATCH,
                                        "/api/v1/admin/brands/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "BRAND_MANAGE")

                                .requestMatchers(
                                        HttpMethod.DELETE,
                                        "/api/v1/admin/brands/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "BRAND_MANAGE")

                                // Order
                                .requestMatchers("/api/v1/mgmt/shipping/ghn/sandbox/**")
                                .hasAnyAuthority("ROLE_ADMIN", "ORDER_MANAGE")

                                .requestMatchers(HttpMethod.GET, "/api/v1/mgmt/orders/**")
                                .hasAnyAuthority("ROLE_ADMIN", "ORDER_READ", "ORDER_MANAGE")

                                .requestMatchers("/api/v1/mgmt/orders/**")
                                .hasAnyAuthority("ROLE_ADMIN", "ORDER_MANAGE")

                                .requestMatchers(
                                        HttpMethod.POST,
                                        "/api/v1/admin/orders/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "ORDER_MANAGE")

                                .requestMatchers(
                                        HttpMethod.PUT,
                                        "/api/v1/admin/orders/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "ORDER_MANAGE")

                                .requestMatchers(
                                        HttpMethod.PATCH,
                                        "/api/v1/admin/orders/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "ORDER_MANAGE")

                                .requestMatchers(
                                        HttpMethod.DELETE,
                                        "/api/v1/admin/orders/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "ORDER_MANAGE")

                                // Inventory
                                .requestMatchers(
                                        HttpMethod.GET,
                                        "/api/v1/admin/inventory/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "INVENTORY_READ")

                                .requestMatchers(
                                        HttpMethod.POST,
                                        "/api/v1/admin/inventory/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "INVENTORY_MANAGE")

                                .requestMatchers(
                                        HttpMethod.PUT,
                                        "/api/v1/admin/inventory/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "INVENTORY_MANAGE")

                                .requestMatchers(
                                        HttpMethod.PATCH,
                                        "/api/v1/admin/inventory/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "INVENTORY_MANAGE")

                                .requestMatchers(
                                        HttpMethod.DELETE,
                                        "/api/v1/admin/inventory/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "INVENTORY_MANAGE")

                                // Banner
                                .requestMatchers(
                                        HttpMethod.GET,
                                        "/api/v1/admin/banners/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "BANNER_READ")

                                .requestMatchers(
                                        HttpMethod.POST,
                                        "/api/v1/admin/banners/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "BANNER_MANAGE")

                                .requestMatchers(
                                        HttpMethod.PUT,
                                        "/api/v1/admin/banners/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "BANNER_MANAGE")

                                .requestMatchers(
                                        HttpMethod.PATCH,
                                        "/api/v1/admin/banners/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "BANNER_MANAGE")

                                .requestMatchers(
                                        HttpMethod.DELETE,
                                        "/api/v1/admin/banners/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "BANNER_MANAGE")

                                // Supplier
                                .requestMatchers(
                                        HttpMethod.GET,
                                        "/api/v1/admin/suppliers/**", "/api/v1/mgmn/suppliers/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "SUPPLIER_READ")

                                .requestMatchers(
                                        HttpMethod.POST,
                                        "/api/v1/admin/suppliers/**", "/api/v1/mgmn/suppliers/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "SUPPLIER_MANAGE")

                                .requestMatchers(
                                        HttpMethod.PUT,
                                        "/api/v1/admin/suppliers/**", "/api/v1/mgmn/suppliers/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "SUPPLIER_MANAGE")

                                .requestMatchers(
                                        HttpMethod.PATCH,
                                        "/api/v1/admin/suppliers/**", "/api/v1/mgmn/suppliers/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "SUPPLIER_MANAGE")

                                .requestMatchers(
                                        HttpMethod.DELETE,
                                        "/api/v1/admin/suppliers/**", "/api/v1/mgmn/suppliers/**"
                                ).hasAnyAuthority("ROLE_ADMIN", "SUPPLIER_MANAGE")

                                // Report
                                .requestMatchers(
                                        HttpMethod.GET,
                                        "/api/v1/admin/reports/**"
                                ).hasRole("ADMIN")

                                // Quản lý nhân viên và phân quyền: chỉ ADMIN
                                .requestMatchers("/api/v1/admin/staff/**").hasRole("ADMIN")
                                .requestMatchers("/api/v1/admin/roles/**").hasRole("ADMIN")
                                .requestMatchers("/api/v1/admin/permissions/**").hasRole("ADMIN")

                                .requestMatchers(
                                        HttpMethod.GET,
                                        "/api/v1/payments/vnpay/ipn",
                                        "/api/v1/payments/vnpay/return"
                                ).permitAll()

                                .requestMatchers("/api/v1/orders/**")
                                .hasRole("CUSTOMER")

                                // Các API admin chưa khai báo phía trên chỉ ADMIN được truy cập
                                .requestMatchers("/api/v1/admin/**").hasRole("ADMIN")

                                .anyRequest().authenticated()
                )
                // Trả 401 để frontend làm mới token khi request chưa xác thực.
                .exceptionHandling(exceptions -> exceptions
                        .authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
                .formLogin(AbstractHttpConfigurer::disable)
                .httpBasic(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    // CẤU HÌNH CHI TIẾT CORS
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();

        // Cho phép Origin từ Frontend Next.js
        configuration.setAllowedOrigins(List.of("http://localhost:3000"));

        // Cho phép đầy đủ các phương thức HTTP bao gồm OPTIONS
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));

        // Cho phép các Headers cần thiết
        configuration.setAllowedHeaders(Arrays.asList(
                "Authorization",
                "Content-Type",
                "X-Requested-With",
                "Accept",
                "Idempotency-Key",
                "Origin",
                "Access-Control-Request-Method",
                "Access-Control-Request-Headers"
        ));

        // Cho phép gửi credentials (Cookies/HTTP Auth headers) nếu cần
        configuration.setAllowCredentials(true);

        // Thời gian cache kết quả Preflight request (1 giờ)
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
