package com.watchstore.chat.realtime;

import java.util.Set;

/** Các STOMP destination của chat. Client chỉ được SUBSCRIBE đúng các destination này. */
public final class ChatDestinations {

    /** Event cá nhân (gửi qua user destination tới mọi phiên của người dùng). */
    public static final String USER_EVENTS = "/queue/chat.events";
    public static final String USER_ERRORS = "/queue/chat.errors";

    /** Destination client dùng khi SUBSCRIBE event cá nhân. */
    public static final String SUBSCRIBE_USER_EVENTS = "/user" + USER_EVENTS;
    public static final String SUBSCRIBE_USER_ERRORS = "/user" + USER_ERRORS;

    /** Hàng chờ hỗ trợ: tóm tắt hội thoại WAITING (ROLE_ADMIN, CUSTOMER_SUPPORT, CUSTOMER_SUPPORT_MANAGE). */
    public static final String TOPIC_QUEUE = "/topic/chat.queue";

    /** Giám sát toàn bộ (ROLE_ADMIN, CUSTOMER_SUPPORT_MANAGE). */
    public static final String TOPIC_MONITOR = "/topic/chat.monitor";

    public static final Set<String> PERSONAL = Set.of(SUBSCRIBE_USER_EVENTS, SUBSCRIBE_USER_ERRORS);

    private ChatDestinations() {
    }
}
