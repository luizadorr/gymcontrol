package com.gymcontrol.controller;

import com.gymcontrol.dto.MatriculaRequest;
import com.gymcontrol.model.Matricula;
import com.gymcontrol.repository.MatriculaRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/matriculas")
@RequiredArgsConstructor
public class MatriculaController {
    private final MatriculaRepository repo;

    @PersistenceContext
    private EntityManager em;

    @GetMapping
    public List<Matricula> listar() {
        return repo.findAllByOrderByIdMatriculaDesc();
    }

    @PostMapping
    @Transactional
    public ResponseEntity<Map<String, String>> realizarMatricula(@RequestBody MatriculaRequest req) {
        LocalDate inicio = req.getDataInicio() != null ? req.getDataInicio() : LocalDate.now();
        BigDecimal desconto = req.getDescontoPercentual() != null ? req.getDescontoPercentual() : BigDecimal.ZERO;

        em.createNativeQuery("CALL sp_realizar_matricula(:idAluno, :idPlano, :desconto, :dataInicio)")
                .setParameter("idAluno", req.getIdAluno())
                .setParameter("idPlano", req.getIdPlano())
                .setParameter("desconto", desconto)
                .setParameter("dataInicio", inicio)
                .executeUpdate();

        return ResponseEntity.ok(Map.of("mensagem", "Matrícula realizada e parcelas geradas com sucesso!"));
    }

    @PatchMapping("/{id}/encerrar")
    public ResponseEntity<Matricula> encerrar(@PathVariable Integer id) {
        return repo.findById(id).map(m -> {
            m.setStatus("ENCERRADA");
            return ResponseEntity.ok(repo.save(m));
        }).orElse(ResponseEntity.notFound().build());
    }
}
