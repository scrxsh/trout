package com.sisla.backend.trout.features.auth.infrastructure.web;

import com.sisla.backend.trout.features.auth.application.dto.LoginDTO;
import com.sisla.backend.trout.features.auth.application.dto.RegisterDTO;
import com.sisla.backend.trout.features.auth.application.dto.ResponseDTO;
import com.sisla.backend.trout.features.auth.application.service.IAuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;

@RestController
@RequestMapping("${URL_API}auth")
public class AuthController {

    private final IAuthService authService;

    public AuthController(IAuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<ResponseDTO> registerUser(@RequestBody RegisterDTO registerRequest) throws Exception {
        ResponseDTO response = authService.register(registerRequest);
        if (response.getNumOfErrors() > 0) {
            return ResponseEntity.ok(response);
        }
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @PostMapping("/login")
    public ResponseEntity<HashMap<String, String>> loginUser(@Valid @RequestBody LoginDTO loginRequest) throws Exception {
        HashMap<String, String> login = authService.login(loginRequest);
        if (login.containsKey("jwt")) {
            return new ResponseEntity<>(login, HttpStatus.OK);
        }
        return new ResponseEntity<>(login, HttpStatus.UNAUTHORIZED);
    }
}
