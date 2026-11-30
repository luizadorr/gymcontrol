package com.gymcontrol.controller;

import com.gymcontrol.model.Modalidade;
import com.gymcontrol.repository.ModalidadeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/modalidades")
@RequiredArgsConstructor
public class ModalidadeController {
    private final ModalidadeRepository repo;

    @GetMapping
    public List<Modalidade> listar() {
        return repo.findAll();
    }

    @PostMapping
    public Modalidade criar(@RequestBody Modalidade modalidade) {
        return repo.save(modalidade);
    }
}
