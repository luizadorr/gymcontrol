package com.gymcontrol.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class MatriculaRequest {
    private Integer idAluno;
    private Integer idPlano;
    private BigDecimal descontoPercentual;
    private LocalDate dataInicio;
}
