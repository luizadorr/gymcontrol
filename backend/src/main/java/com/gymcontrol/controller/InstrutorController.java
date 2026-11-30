package com.gymcontrol.controller;

import com.gymcontrol.model.Instrutor;
import com.gymcontrol.repository.InstrutorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/instrutores")
@RequiredArgsConstructor
public class InstrutorController {
    private final InstrutorRepository repo;

    @GetMapping
    public List<Instrutor> listar() {
        return repo.findAll();
    }

    @PostMapping
    public Instrutor criar(@RequestBody Instrutor instrutor) {
        return repo.save(instrutor);
    }
}
