package com.sisla.backend.trout.features.auth.application.service;

import com.sisla.backend.trout.features.auth.application.dto.LoginDTO;
import com.sisla.backend.trout.features.auth.application.dto.RegisterDTO;
import com.sisla.backend.trout.features.auth.application.dto.ResponseDTO;

import java.util.HashMap;

public interface IAuthService {

    HashMap<String, String> login(LoginDTO login) throws Exception;

    ResponseDTO register(RegisterDTO registerRequest) throws Exception;
}
