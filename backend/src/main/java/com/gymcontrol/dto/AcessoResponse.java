package com.gymcontrol.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AcessoResponse {
    private boolean liberado;
    private String motivo;
}
