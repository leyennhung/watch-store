package com.watchstore.chatbot;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ChatbotTest {
    private final WatchCatalog.Watch casio = new WatchCatalog.Watch("Casio A", "a", "Casio",
            "WOMEN", "Thời trang", BigDecimal.valueOf(2500000), true, "1 năm", null);
    private final WatchCatalog.Watch other = new WatchCatalog.Watch("B", "b", "B",
            "MEN", null, BigDecimal.valueOf(1000000), false, null, null);
    private final List<WatchCatalog.Watch> items = List.of(other, casio);

    @Test void filtersCatalog() {
        assertEquals(List.of(casio), WatchCatalog.rank("Casio nữ dưới 3 triệu", items));
        assertEquals(List.of(other), WatchCatalog.rank("dưới 2.500.000đ", items));
        assertEquals(List.of(casio), WatchCatalog.rank("còn hàng", items));
        assertTrue(WatchCatalog.rank("nữ dưới 2,5 triệu", items).isEmpty());
    }

    @Test void disabledClientStillReturnsCatalog() {
        var catalog = mock(WatchCatalog.class);
        when(catalog.search("mẫu")).thenReturn(items);
        var controller = new ChatbotController(catalog, new GeminiClient(new ObjectMapper()));
        var reply = controller.send(new ChatbotController.Question("mẫu"));
        assertTrue(reply.fallback());
        assertEquals(items, reply.products());
    }

    @Test void callsGeminiWithCatalog() throws Exception {
        var server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/v1beta/models/demo:generateContent", exchange -> {
            String request = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
            boolean valid = request.contains("Casio A") && request.contains("2500000")
                    && "demo-key".equals(exchange.getRequestHeaders().getFirst("x-goog-api-key"));
            byte[] body = """
                    {"candidates":[{"content":{"parts":[{"text":"OK"}]}}]}
                    """.getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(valid ? 200 : 400, body.length);
            exchange.getResponseBody().write(body);
            exchange.close();
        });
        server.start();
        try {
            var client = new GeminiClient(new ObjectMapper());
            ReflectionTestUtils.setField(client, "enabled", true);
            ReflectionTestUtils.setField(client, "base", "http://127.0.0.1:" + server.getAddress().getPort());
            ReflectionTestUtils.setField(client, "key", "demo-key");
            ReflectionTestUtils.setField(client, "model", "demo");
            ReflectionTestUtils.setField(client, "seconds", 5);
            assertEquals("OK", client.answer("Casio?", items));
        } finally {
            server.stop(0);
        }
    }
}
