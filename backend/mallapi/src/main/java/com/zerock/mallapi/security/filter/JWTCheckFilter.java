package com.zerock.mallapi.security.filter;

import com.google.gson.Gson;
import com.zerock.mallapi.dto.MemberDTO;
import com.zerock.mallapi.util.CustomJWTException;
import com.zerock.mallapi.util.JWTUtil;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.log4j.Log4j2;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.io.PrintWriter;
import java.util.List;
import java.util.Map;

@Log4j2
public class JWTCheckFilter extends OncePerRequestFilter {

    //JWT토큰을 체크하지 않는것들을 추가하는 곳
    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) throws ServletException {

        // Preflight 요청은 체크하지 않음
        if(request.getMethod().equals("OPTIONS")){
            return true;
        }

        String path = request.getRequestURI();

        log.info("checkoutUrl"+path);

        if(path.startsWith("/api/member/")){
            return true;
        }

        // 첨부파일 조회는 <img>나 다운로드 링크로 요청하므로 체크하지 않음
        if(path.startsWith("/api/todo/view/") || path.startsWith("/api/files/view/")){
            return true;
        }

        return false;
    }

    //JWT 토큰을 체크하는 곳
    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) throws ServletException, IOException {

        String authHeaderStr = request.getHeader("Authorization");

        try {
            if(authHeaderStr == null || !authHeaderStr.startsWith("Bearer ")){
                throw new CustomJWTException("Invalid");
            }

            String accessToken = authHeaderStr.substring(7);

            Map<String,Object> claims = JWTUtil.validateToken(accessToken);

            log.info(claims);

            String email = (String) claims.get("email");
            String nickName = (String) claims.get("nickName");
            boolean social = (boolean) claims.get("social");
            List<String> roleNames = (List<String>) claims.get("roleNames");

            MemberDTO memberDTO = new MemberDTO( email, "", nickName, social,
                    roleNames);

            ////사용자 권한별로 API를 조회를 할수있고 없고를 결정할수 있습니다.
            UsernamePasswordAuthenticationToken authenticationToken
                    = new UsernamePasswordAuthenticationToken(memberDTO,null,memberDTO.getAuthorities());
            SecurityContextHolder.getContext().setAuthentication(authenticationToken);

        } catch (Exception e) {
            log.error("JWT Check Error..............");
            log.error(e.getMessage());

            // 만료된 토큰은 프론트에서 refreshToken으로 재발급받는다.
            String errorCode = "Expired".equals(e.getMessage()) ? "ERROR_ACCESS_TOKEN_EXPIRED" : "ERROR_ACCESS_TOKEN";

            Gson gson = new Gson();
            String msg = gson.toJson(Map.of("error", errorCode));

            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json;charset=UTF-8");
            PrintWriter printWriter = response.getWriter();
            printWriter.println(msg);
            printWriter.close();
            return;
        }

        filterChain.doFilter(request, response);
    }
}
