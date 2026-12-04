package com.sisla.backend.trout.features.auth.application.service.impl;

import com.sisla.backend.trout.features.auth.application.dto.UserDTO;
import com.sisla.backend.trout.features.auth.application.service.IUserService;
import com.sisla.backend.trout.features.auth.infrastructure.persistence.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserServiceImpl implements IUserService {

    private final UserRepository userRepository;

    public UserServiceImpl(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public List<UserDTO> findAllUsers() {
        return userRepository.findAll().stream()
                .map(UserDTO::fromEntity)
                .toList();
    }
}
