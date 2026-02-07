package com.beanandbrew.config;

import com.beanandbrew.model.User;
import com.beanandbrew.security.JwtUtil;
import com.beanandbrew.service.UserService;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import java.io.IOException;

@Component
public class OAuth2LoginSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UserService userService;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
            Authentication authentication) throws IOException, ServletException {
        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();

        String email = oAuth2User.getAttribute("email");
        String name = oAuth2User.getAttribute("name");

        // Handle GitHub which might not return email directly in some scopes or if
        // private
        if (email == null) {
            // Fallback or specific logic for GitHub if needed
            // For now, if email is missing, we might default to using login as email or
            // handle error
            // GitHub 'login' attribute is the username
            String login = oAuth2User.getAttribute("login");
            if (login != null) {
                email = login + "@github.com"; // Placeholder strategy
                if (name == null)
                    name = login;
            }
        }

        User user = userService.processOAuthPostLogin(email, name);
        String token = jwtUtil.generateToken(user.getEmail());

        String targetUrl = UriComponentsBuilder.fromUriString("http://localhost:5173/auth-callback")
                .queryParam("token", token)
                .queryParam("userId", user.getId())
                .queryParam("name", user.getName())
                .build().toUriString();

        getRedirectStrategy().sendRedirect(request, response, targetUrl);
    }
}
