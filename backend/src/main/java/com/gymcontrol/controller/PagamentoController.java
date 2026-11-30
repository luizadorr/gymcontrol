package com.gymcontrol.controller;

import com.gymcontrol.dto.BaixaPagamentoRequest;
import com.gymcontrol.dto.PagamentoResponse;
import com.gymcontrol.model.Pagamento;
import com.gymcontrol.repository.PagamentoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/pagamentos")
@RequiredArgsConstructor
public class PagamentoController {
    private final PagamentoRepository repo;

    @GetMapping
    public List<PagamentoResponse> listar() {
        return repo.findAllByOrderByDataVencimentoAsc().stream()
                .map(p -> new PagamentoResponse(p, repo.calcularValorAtualizado(p.getIdPagamento())))
                .toList();
    }

    @PatchMapping("/{id}/pagar")
    public ResponseEntity<Pagamento> darBaixa(@PathVariable Integer id, @RequestBody BaixaPagamentoRequest req) {
        return repo.findById(id).map(p -> {
            BigDecimal valorAtualizado = repo.calcularValorAtualizado(id);
            p.setDataPagamento(LocalDate.now());
            p.setValorPago(valorAtualizado);
            p.setFormaPagamento(req.getFormaPagamento() != null ? req.getFormaPagamento() : "PIX");
            p.setStatus("PAGO");
            return ResponseEntity.ok(repo.save(p));
        }).orElse(ResponseEntity.notFound().build());
    }
}
