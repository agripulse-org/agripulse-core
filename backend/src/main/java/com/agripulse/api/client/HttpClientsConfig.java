package com.agripulse.api.client;

import com.agripulse.api.client.agripulseai.AgriPulseAiClient;
import com.agripulse.api.client.gotenberg.GotenbergClient;
import com.agripulse.api.client.openweather.OpenWeatherClient;
import com.agripulse.api.client.openweather.OpenWeatherClientFallback;
import com.agripulse.api.client.soilgrids.SoilGridsClient;
import com.agripulse.api.client.soilgrids.SoilGridsClientFallback;
import com.agripulse.api.config.ExternalServiceProperties;
import io.github.resilience4j.circuitbreaker.CallNotPermittedException;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.ClientHttpRequestInterceptor;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.support.RestClientAdapter;
import org.springframework.web.service.invoker.HttpServiceProxyFactory;
import org.springframework.web.util.UriComponentsBuilder;

import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;
import java.lang.reflect.Proxy;
import java.net.http.HttpClient;
import java.time.Duration;

@Configuration
public class HttpClientsConfig {

    private static final Duration OPENWEATHER_CONNECT_TIMEOUT = Duration.ofSeconds(5);
    private static final Duration OPENWEATHER_READ_TIMEOUT = Duration.ofSeconds(10);

    private static final Duration SOILGRIDS_CONNECT_TIMEOUT = Duration.ofSeconds(5);
    private static final Duration SOILGRIDS_READ_TIMEOUT = Duration.ofSeconds(15);

    private static final Duration GOTENBERG_CONNECT_TIMEOUT = Duration.ofSeconds(5);
    private static final Duration GOTENBERG_READ_TIMEOUT = Duration.ofSeconds(60);

    private static final Duration AGRIPULSE_AI_CONNECT_TIMEOUT = Duration.ofSeconds(5);
    private static final Duration AGRIPULSE_AI_READ_TIMEOUT = Duration.ofSeconds(30);

    private static Object invoke(Method method, Object target, Object[] args) throws Throwable {
        try {
            return method.invoke(target, args);
        } catch (InvocationTargetException e) {
            throw e.getCause();
        }
    }

    @Bean
    public OpenWeatherClient openWeatherClient(ExternalServiceProperties props, CircuitBreakerRegistry cbRegistry) {
        ExternalServiceProperties.OpenWeather cfg = props.getOpenweather();

        String baseUrl = UriComponentsBuilder.fromUriString(cfg.getBaseUrl()).queryParam("appid", cfg.getApiKey()).build().toUriString();

        OpenWeatherClient real = httpClientBuilder(OpenWeatherClient.class)
                .baseUrl(baseUrl)
                .connectTimeout(OPENWEATHER_CONNECT_TIMEOUT)
                .readTimeout(OPENWEATHER_READ_TIMEOUT)
                .build();

        return circuitBreakerProxy(real, new OpenWeatherClientFallback(), cbRegistry.circuitBreaker("openweather"), OpenWeatherClient.class);
    }

    @Bean
    public SoilGridsClient soilGridsClient(ExternalServiceProperties props, CircuitBreakerRegistry cbRegistry) {
        ExternalServiceProperties.Soilgrids cfg = props.getSoilgrids();

        SoilGridsClient real = httpClientBuilder(SoilGridsClient.class)
                .baseUrl(cfg.getBaseUrl())
                .connectTimeout(SOILGRIDS_CONNECT_TIMEOUT)
                .readTimeout(SOILGRIDS_READ_TIMEOUT)
                .build();

        return circuitBreakerProxy(real, new SoilGridsClientFallback(), cbRegistry.circuitBreaker("soilgrids"), SoilGridsClient.class);
    }

    @Bean
    public GotenbergClient gotenbergClient(ExternalServiceProperties props) {
        return httpClientBuilder(GotenbergClient.class)
                .baseUrl(props.getGotenberg().getBaseUrl())
                .connectTimeout(GOTENBERG_CONNECT_TIMEOUT)
                .readTimeout(GOTENBERG_READ_TIMEOUT)
                .build();
    }

    @Bean
    public AgriPulseAiClient agriPulseAiClient(ExternalServiceProperties props) {
        return httpClientBuilder(AgriPulseAiClient.class)
                .baseUrl(props.getAgripulseai().getBaseUrl())
                .connectTimeout(AGRIPULSE_AI_CONNECT_TIMEOUT)
                .readTimeout(AGRIPULSE_AI_READ_TIMEOUT)
                .version(HttpClient.Version.HTTP_1_1)
                .build();
    }

    @SuppressWarnings("unchecked")
    private <T> T circuitBreakerProxy(T real, T fallback, CircuitBreaker cb, Class<T> clientType) {
        return (T) Proxy.newProxyInstance(clientType.getClassLoader(), new Class<?>[]{clientType}, (proxy, method, args) -> {
            if (method.getDeclaringClass() == Object.class) {
                return method.invoke(real, args);
            }

            try {
                return cb.executeCheckedSupplier(() -> invoke(method, real, args));
            } catch (CallNotPermittedException e) {
                return invoke(method, fallback, args);
            } catch (Throwable t) { // Fix 1: fallback on any error
                return invoke(method, fallback, args);
            }
        });
    }

    private static final class HttpClientBuilder<T> {
        private final Class<T> clientType;
        private String baseUrl;
        private Duration connectTimeout;
        private Duration readTimeout;
        private ClientHttpRequestInterceptor interceptor;
        private HttpClient.Version version;

        private HttpClientBuilder(Class<T> clientType) {
            this.clientType = clientType;
        }

        HttpClientBuilder<T> baseUrl(String baseUrl) { this.baseUrl = baseUrl; return this; }
        HttpClientBuilder<T> connectTimeout(Duration t) { this.connectTimeout = t; return this; }
        HttpClientBuilder<T> readTimeout(Duration t) { this.readTimeout = t; return this; }
        HttpClientBuilder<T> interceptor(ClientHttpRequestInterceptor i) { this.interceptor = i; return this; }
        HttpClientBuilder<T> version(HttpClient.Version v) { this.version = v; return this; }

        T build() {
            HttpClient.Builder httpClientBuilder = HttpClient.newBuilder().connectTimeout(connectTimeout);
            if (version != null) httpClientBuilder.version(version);

            JdkClientHttpRequestFactory factory = new JdkClientHttpRequestFactory(httpClientBuilder.build());
            factory.setReadTimeout(readTimeout);

            RestClient.Builder restClientBuilder = RestClient.builder().baseUrl(baseUrl).requestFactory(factory);
            if (interceptor != null) restClientBuilder.requestInterceptor(interceptor);

            return HttpServiceProxyFactory.builderFor(RestClientAdapter.create(restClientBuilder.build())).build().createClient(clientType);
        }
    }

    private static <T> HttpClientBuilder<T> httpClientBuilder(Class<T> clientType) {
        return new HttpClientBuilder<>(clientType);
    }

}
