package com.gymcontrol.controller;

import com.gymcontrol.dto.AcessoResponse;
import com.gymcontrol.model.Acesso;
import com.gymcontrol.repository.AcessoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.sql.CallableStatement;
import java.sql.Connection;
import java.sql.Types;
import java.util.List;

@RestController
@RequestMapping("/api/acessos")
@RequiredArgsConstructor
public class AcessoController {
    private final AcessoRepository repo;
    private final JdbcTemplate jdbcTemplate;

    @GetMapping
    public List<Acesso> listarUltimos() {
        return repo.findTop30ByOrderByDataHoraDesc();
    }

    @PostMapping("/registrar/{idAluno}")
    public AcessoResponse registrarAcesso(@PathVariable Integer idAluno) {
        return jdbcTemplate.execute((Connection con) -> {
            try (CallableStatement cs = con.prepareCall("CALL sp_registrar_acesso(?, ?, ?)")) {
                cs.setInt(1, idAluno);
                cs.registerOutParameter(2, Types.BOOLEAN);
                cs.registerOutParameter(3, Types.VARCHAR);
                cs.execute();
                boolean liberado = cs.getBoolean(2);
                String motivo = cs.getString(3);
                return new AcessoResponse(liberado, motivo);
            }
        });
    }
}
