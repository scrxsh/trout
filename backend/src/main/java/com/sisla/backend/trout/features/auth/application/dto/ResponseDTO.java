package com.sisla.backend.trout.features.auth.application.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

/**
 * Standard response DTO for registration outcomes, keeping backward compatibility with numOfErrors and msj.
 */
@Data
@AllArgsConstructor
@NoArgsConstructor
public class ResponseDTO {

    private int numOfErrors;
    private String msj;
    private List<String> errors = new ArrayList<>();

    public ResponseDTO(int numOfErrors, String msj) {
        this.numOfErrors = numOfErrors;
        this.msj = msj;
        this.errors = new ArrayList<>();
    }
}
