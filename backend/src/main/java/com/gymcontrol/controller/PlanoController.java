package com.gymcontrol.controller;

import com.gymcontrol.model.Plano;
import com.gymcontrol.repository.PlanoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/planos")
@RequiredArgsConstructor
public class PlanoController {
    private final PlanoRepository repo;

    @GetMapping
    public List<Plano> listar() {
        return repo.findAll();
    }

    @PostMapping
    public Plano criar(@RequestBody Plano plano) {
        return repo.save(plano);
    }
}
