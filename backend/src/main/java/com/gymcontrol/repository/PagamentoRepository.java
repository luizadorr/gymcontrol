package com.gymcontrol.repository;

import com.gymcontrol.model.Pagamento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface PagamentoRepository extends JpaRepository<Pagamento, Integer> {
    List<Pagamento> findAllByOrderByDataVencimentoAsc();

    @Query(value = "SELECT fn_valor_atualizado(:idPagamento)", nativeQuery = true)
    BigDecimal calcularValorAtualizado(@Param("idPagamento") Integer idPagamento);
}
