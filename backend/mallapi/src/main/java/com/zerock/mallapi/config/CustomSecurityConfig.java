package com.zerock.mallapi.config;

import com.zerock.mallapi.security.filter.JWTCheckFilter;
import com.zerock.mallapi.security.handler.APILoginFailHandler;
import com.zerock.mallapi.security.handler.APILoginSuccessHandler;
import com.zerock.mallapi.security.handler.CustomAccessDeniedHandler;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;

@Configuration
@Log4j2
@RequiredArgsConstructor
@EnableMethodSecurity //사용자 권한별로 API를 조회를 할수있고 없고를 결정할수 있습니다.
public class CustomSecurityConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws  Exception{

        log.info("---------------------------security config1---------------------------");

        // [CORS] React(예: localhost:5173)와 Spring(localhost:8080)은 포트가 달라 브라우저가 다른 출처로 본다.
        // 브라우저는 다른 출처의 API 응답을 기본적으로 막으므로, Security 필터 단계에서 CORS 허용 규칙을 적용한다.
        http.cors(httpSecurityCorsConfigurer -> {
            httpSecurityCorsConfigurer.configurationSource(corsConfigurationSource());
        });

        // [세션] STATELESS: Security가 세션을 만들지도 않고, 기존 세션에서 인증 정보를 꺼내 쓰지도 않는다.
        // JWT 방식에서는 서버가 로그인 상태를 기억하지 않고, 요청마다 Authorization 헤더의 accessToken으로 사용자를 확인한다.
        http.sessionManagement(sessionConfig ->
                sessionConfig.sessionCreationPolicy(SessionCreationPolicy.STATELESS));

        // [CSRF] CSRF 보호를 끈다.
        // CSRF는 브라우저가 세션 쿠키를 자동으로 보내는 점을 이용한 공격이다.
        // 이 프로젝트는 쿠키 대신 React가 Authorization 헤더에 JWT를 직접 실어 보내므로 CSRF 토큰이 필요 없다.
        // 끄지 않으면 POST /api/member/login 같은 요청이 CSRF 토큰이 없다는 이유로 거절된다.
        http.csrf(config -> config.disable());

        //로그인시 아이디 확인했을때
        http.formLogin(config -> {
            config.loginPage("/api/member/login");
            config.successHandler(new APILoginSuccessHandler()); //성공후 핸들러
            config.failureHandler(new APILoginFailHandler()); //실패후 핸들러
        });

        //API요청시 해더에 있는 JWT 토큰 검사
        http.addFilterBefore(new JWTCheckFilter(), UsernamePasswordAuthenticationFilter.class);

        //해당 아이디 /api/member/login에서 받은 토큰으로 API요청시 만약에 사용자가 USER권한만 있는데 컨트롤러에 @PreAuthorize("hasAnyRole('ROLE_ADMIN')") 이면
        //해당 403권한 불가로 인해 API호출을 못하게 막는것을 JSON형식으로 뿌려주기위한 헨들링 처리가 바로 이것이다.
        http.exceptionHandling(config -> {
           config.accessDeniedHandler(new CustomAccessDeniedHandler());
        });

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        log.info("---------------------------security config2---------------------------");
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOriginPatterns(Arrays.asList("*"));
        configuration.setAllowedMethods(Arrays.asList("HEAD", "GET", "POST", "PUT", "DELETE"));
        configuration.setAllowedHeaders(Arrays.asList("Authorization", "Cache-Control", "Content-Type"));
        configuration.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public PasswordEncoder passwordEncoder(){
        log.info("---------------------------security config3---------------------------");
        return new BCryptPasswordEncoder();
    }

}
