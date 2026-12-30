package com.zerock.mallapi.util;

// JWT 검사 중 발생한 오류를 구분하기 위한 예외
public class CustomJWTException extends RuntimeException {

    public CustomJWTException(String msg) {
        super(msg);
    }
}
