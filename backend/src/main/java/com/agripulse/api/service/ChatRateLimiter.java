package com.agripulse.api.service;

import com.agripulse.api.model.exceptions.RateLimitExceededException;
import io.github.resilience4j.ratelimiter.RateLimiter;
import io.github.resilience4j.ratelimiter.RateLimiterConfig;
import io.github.resilience4j.ratelimiter.RateLimiterRegistry;
import org.springframework.stereotype.Component;

import java.time.Duration;

@Component
public class ChatRateLimiter {

    private final RateLimiterConfig config = RateLimiterConfig.custom()
            .limitRefreshPeriod(Duration.ofSeconds(60))
            .limitForPeriod(5)
            .timeoutDuration(Duration.ZERO)
            .build();

    private final RateLimiterRegistry registry = RateLimiterRegistry.of(config);

    public void checkRateLimit(String userId) {
        RateLimiter limiter = registry.rateLimiter(userId);
        if (!limiter.acquirePermission()) {
            throw new RateLimitExceededException();
        }
    }
}
