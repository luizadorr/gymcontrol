package com.gymcontrol.dto;

import com.gymcontrol.model.Pagamento;
import lombok.AllArgsConstructor;
import lombok.Data;
import java.math.BigDecimal;

@Data
@AllArgsConstructor
public class PagamentoResponse {
    private Pagamento pagamento;
    private BigDecimal valorAtualizado;
}
