package com.watchstore.chatbot;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.concurrent.Semaphore;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/chatbot")
public class ChatbotController {
    private final WatchCatalog catalog;
    private final GeminiClient gemini;
    private final Semaphore slots = new Semaphore(4);
    private long windowStart;
    private int requests;

    public record Question(@NotBlank @Size(max = 600) String message) {}
    public record Reply(String answer, List<WatchCatalog.Watch> products, boolean fallback) {}

    // Shared per-instance demo budget for anonymous traffic.
    private synchronized boolean allowRequest() {
        long now = System.currentTimeMillis();
        if (now - windowStart >= 60000) {
            windowStart = now;
            requests = 0;
        }
        return ++requests <= 30;
    }

    @PostMapping("/messages")
    public Reply send(@Valid @RequestBody Question question) {
        if (!allowRequest() || !slots.tryAcquire()) {
            return new Reply("Trợ lý đang bận. Bạn thử lại sau một phút hoặc nhắn nhân viên nhé.", List.of(), true);
        }
        try {
            var products = catalog.search(question.message());
            String answer = gemini.answer(question.message(), products);
            if (answer != null) return new Reply(answer, products, false);
            String fallback = products.isEmpty()
                    ? "Chưa tìm thấy mẫu phù hợp. Bạn thử đổi ngân sách hoặc nhắn nhân viên nhé."
                    : "AI tạm thời chưa phản hồi. Bạn có thể xem các mẫu tham khảo từ cửa hàng bên dưới.";
            return new Reply(fallback, products, true);
        } finally {
            slots.release();
        }
    }
}
