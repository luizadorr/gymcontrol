package com.gymcontrol.controller;

import com.gymcontrol.dto.DashboardResponse;
import com.gymcontrol.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {
    private final AlunoRepository alunoRepo;
    private final MatriculaRepository matriculaRepo;
    private final PagamentoRepository pagamentoRepo;
    private final AcessoRepository acessoRepo;

    @GetMapping
    public DashboardResponse getResumo() {
        long alunosAtivos = alunoRepo.countByStatus("ATIVO");
        long matriculasAtivas = matriculaRepo.countByStatus("ATIVA");

        LocalDate hoje = LocalDate.now();
        var pagamentos = pagamentoRepo.findAll();

        BigDecimal receitaMes = pagamentos.stream()
                .filter(p -> "PAGO".equals(p.getStatus()) && p.getDataPagamento() != null
                        && p.getDataPagamento().getMonth() == hoje.getMonth()
                        && p.getDataPagamento().getYear() == hoje.getYear())
                .map(p -> p.getValorPago() != null ? p.getValorPago() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long inadimplentes = pagamentos.stream()
                .filter(p -> !"PAGO".equals(p.getStatus()) && !"CANCELADO".equals(p.getStatus())
                        && ChronoUnit.DAYS.between(p.getDataVencimento(), hoje) > 5)
                .count();

        return new DashboardResponse(
                alunosAtivos,
                matriculasAtivas,
                receitaMes,
                inadimplentes,
                acessoRepo.findTop30ByOrderByDataHoraDesc()
        );
    }
}
