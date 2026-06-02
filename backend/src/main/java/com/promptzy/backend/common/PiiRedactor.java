package com.promptzy.backend.common;

import java.util.regex.Pattern;

public class PiiRedactor {

    private static final Pattern EMAIL_PATTERN = Pattern.compile("[a-zA-Z0-9+_.-]+@[a-zA-Z0-9.-]+");
    private static final Pattern PHONE_PATTERN = Pattern.compile("\\+?\\d{1,4}?[-.\\s]?\\(?\\d{1,3}?\\)?[-.\\s]?\\d{1,4}[-.\\s]?\\d{1,4}[-.\\s]?\\d{1,9}");
    private static final Pattern ID_PATTERN = Pattern.compile("\\b\\d{3}-\\d{2}-\\d{4}\\b|\\b\\d{9,12}\\b"); // SSN or long IDs

    public static String redact(String input) {
        if (input == null) return null;
        String redacted = EMAIL_PATTERN.matcher(input).replaceAll("[EMAIL]");
        redacted = PHONE_PATTERN.matcher(redacted).replaceAll("[PHONE]");
        redacted = ID_PATTERN.matcher(redacted).replaceAll("[ID]");
        return redacted;
    }
}
