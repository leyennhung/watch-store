package com.watchstore.chat.service;

import com.watchstore.chat.constant.ChatPermissions;
import com.watchstore.chat.enums.MessageSenderType;
import com.watchstore.user.entity.User;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;

import java.util.Collection;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Danh tính người thao tác chat, dựng từ Authentication đã được xác thực bởi hệ thống hiện tại.
 * Không bao giờ lấy userId/role/permission từ dữ liệu client gửi lên.
 *
 * @param context CUSTOMER khi gọi API phía khách hàng, SUPPORT khi gọi API quản lý.
 */
public record ChatActor(
        UUID userId,
        Context context,
        boolean admin,
        boolean support,
        boolean manage,
        boolean canViewOrders
) {

    public enum Context { CUSTOMER, SUPPORT }

    public static ChatActor customer(Authentication authentication) {
        return of(authentication, Context.CUSTOMER);
    }

    public static ChatActor support(Authentication authentication) {
        return of(authentication, Context.SUPPORT);
    }

    private static ChatActor of(Authentication authentication, Context context) {
        if (authentication == null || !(authentication.getPrincipal() instanceof User user) || user.getId() == null) {
            throw new IllegalStateException("Thiếu thông tin xác thực hợp lệ");
        }
        Set<String> authorities = names(authentication.getAuthorities());
        boolean admin = authorities.contains(ChatPermissions.ROLE_ADMIN);
        return new ChatActor(
                user.getId(),
                context,
                admin,
                authorities.contains(ChatPermissions.CUSTOMER_SUPPORT),
                authorities.contains(ChatPermissions.CUSTOMER_SUPPORT_MANAGE),
                admin || authorities.contains(ChatPermissions.ORDER_READ)
                        || authorities.contains(ChatPermissions.ORDER_MANAGE)
        );
    }

    private static Set<String> names(Collection<? extends GrantedAuthority> authorities) {
        return authorities.stream().map(GrantedAuthority::getAuthority).collect(Collectors.toSet());
    }

    public boolean isCustomerContext() {
        return context == Context.CUSTOMER;
    }

    /** ADMIN hoặc có CUSTOMER_SUPPORT_MANAGE: xem tất cả, phân công, đóng, mở lại. */
    public boolean isSupervisor() {
        return admin || manage;
    }

    /** Vai trò người gửi được ghi vào tin nhắn. */
    public MessageSenderType senderType() {
        if (isCustomerContext()) {
            return MessageSenderType.CUSTOMER;
        }
        return admin ? MessageSenderType.ADMIN : MessageSenderType.STAFF;
    }
}
