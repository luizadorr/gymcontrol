package com.gymcontrol.dto;

import com.gymcontrol.model.Acesso;
import lombok.AllArgsConstructor;
import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

@Data
@AllArgsConstructor
public class DashboardResponse {
    private long alunosAtivos;
    private long matriculasAtivas;
    private BigDecimal receitaRecebidaMes;
    private long parcelasInadimplentes;
    private List<Acesso> ultimosAcessos;
}
