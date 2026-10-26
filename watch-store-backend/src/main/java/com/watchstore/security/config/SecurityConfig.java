package com.watchstore.security.config;

import com.watchstore.security.filter.JwtAuthenticationFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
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

                        // Công khai các endpoint Auth
                        .requestMatchers(
                                "/api/v1/auth/register",
                                "/api/v1/auth/login",
                                "/api/v1/auth/refresh",
                                "/api/v1/auth/verify-email",
                                "/api/v1/auth/logout",
                                "/api/v1/auth/forgot-password/**",
                                "/api/v1/home/**",
                                "/api/v1/brands/**",
                                "/api/v1/categories/**",
                                "/api/v1/products/**"
                        ).permitAll()

                        // Bảo vệ logout-all
                        .requestMatchers("/api/v1/auth/logout-all").authenticated()

                        // Client / Member APIs
                        .requestMatchers("/api/v1/users/me").authenticated()

                        // Management / Staff / Admin APIs (Phân quyền chi tiết)
                        .requestMatchers("/api/v1/admin/products/**").hasAnyAuthority("PRODUCT_READ", "PRODUCT_UPDATE")
                        .requestMatchers("/api/v1/admin/orders/**").hasAuthority("ORDER_PROCESS")
                        .requestMatchers("/api/v1/admin/users/**").hasRole("ADMIN")

                        .anyRequest().authenticated()
                )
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