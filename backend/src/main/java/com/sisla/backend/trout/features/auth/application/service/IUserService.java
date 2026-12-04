package com.sisla.backend.trout.features.auth.application.service;

import com.sisla.backend.trout.features.auth.application.dto.UserDTO;

import java.util.List;

public interface IUserService {

    List<UserDTO> findAllUsers();
}
