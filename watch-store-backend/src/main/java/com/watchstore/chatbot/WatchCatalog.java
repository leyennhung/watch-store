package com.watchstore.chatbot;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.text.Normalizer;
import java.util.*;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
class WatchCatalog {
    private final JdbcTemplate jdbc;

    record Watch(String name, String slug, String brand, String gender, String categories,
                 BigDecimal price, boolean available, String warranty, String terms) {}

    // Choose the lowest available price, or the lowest listed price when sold out.
    private static final String SQL = """
        SELECT p.name, p.slug, b.name brand, p.gender,
          (SELECT GROUP_CONCAT(c.name SEPARATOR ', ') FROM product_categories pc
           JOIN categories c ON c.id=pc.category_id AND c.status='ACTIVE'
           WHERE pc.product_id=p.id) categories,
          COALESCE(MIN(CASE WHEN v.stock_quantity>v.reserved_quantity
                       THEN COALESCE(v.sale_price,v.original_price) END),
                   MIN(COALESCE(v.sale_price,v.original_price))) price,
          MAX(v.stock_quantity>v.reserved_quantity) available,
          CONCAT(w.duration, IF(w.unit='YEAR',' năm',' tháng')) warranty,
          LEFT(w.description, 400) terms
        FROM products p JOIN brands b ON b.id=p.brand_id
        JOIN product_variants v ON v.product_id=p.id AND v.status='ACTIVE'
        LEFT JOIN warranty_policies w ON w.product_id=p.id
        WHERE p.status='ACTIVE'
        GROUP BY p.id,p.name,p.slug,b.name,p.gender,w.duration,w.unit,w.description
        ORDER BY p.id
        """;

    List<Watch> search(String question) {
        return rank(question, jdbc.query(SQL, (rs, i) -> new Watch(
                rs.getString("name"), rs.getString("slug"), rs.getString("brand"),
                rs.getString("gender"), rs.getString("categories"), rs.getBigDecimal("price"),
                rs.getBoolean("available"), rs.getString("warranty"), rs.getString("terms"))));
    }

    private static final Pattern BUDGET = Pattern.compile(
            "\\b(duoi|toi da|khong qua|tam|khoang)?\\s*(?:(\\d+(?:[.,]\\d+)?)\\s*(trieu|tr|k|nghin)\\b|(\\d{6,10})(?:d|vnd)?\\b)");

    private static String normalize(String text) {
        return Normalizer.normalize(text.toLowerCase(Locale.ROOT), Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "").replace('đ','d');
    }

    static List<Watch> rank(String question, List<Watch> items) {
        String q = " " + normalize(question).replaceAll("(?<=\\d)[.,](?=\\d{3}(?!\\d))", "") + " ";
        var match = BUDGET.matcher(q);
        if (match.find()) {
            var limit = match.group(4) != null ? new BigDecimal(match.group(4))
                    : new BigDecimal(match.group(2).replace(',', '.'))
                    .multiply(BigDecimal.valueOf(Set.of("k","nghin").contains(match.group(3)) ? 1000 : 1000000));
            boolean strict = "duoi".equals(match.group(1));
            items = items.stream().filter(w -> w.price.compareTo(limit) < (strict ? 0 : 1)).toList();
        }
        String gender = q.matches(".*\\bnu\\b.*") ? "WOMEN" : q.matches(".*\\bnam\\b.*") ? "MEN" : "";
        var words = Arrays.stream(q.split("[^a-z0-9]+")).filter(t -> t.length() >= 3)
                .filter(t -> !Set.of("dong","cho","minh","muon","nam","trieu","duoi","bao","hanh").contains(t))
                .distinct().toList();
        Map<Watch,Integer> scores = new HashMap<>();
        for (Watch w : items) {
            if (!gender.isEmpty() && !gender.equals(w.gender) && !"UNISEX".equals(w.gender)) continue;
            String text = normalize(w.name + " " + w.brand + " " + Objects.toString(w.categories,""));
            int score = (int) words.stream().filter(text::contains).count();
            scores.put(w, score);
        }
        int best = scores.values().stream().max(Integer::compare).orElse(0);
        return items.stream().filter(w -> scores.getOrDefault(w,-1) == best)
                .filter(w -> !q.contains("con hang") || w.available)
                .sorted(Comparator.comparing(Watch::available).reversed().thenComparing(Watch::price))
                .limit(4).toList();
    }
}
