package com.gymcontrol.controller;

import com.gymcontrol.model.Aluno;
import com.gymcontrol.repository.AlunoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/alunos")
@RequiredArgsConstructor
public class AlunoController {
    private final AlunoRepository repo;

    @GetMapping
    public List<Aluno> listar() {
        return repo.findAllByOrderByNomeAsc();
    }

    @PostMapping
    public Aluno criar(@RequestBody Aluno aluno) {
        return repo.save(aluno);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Aluno> atualizar(@PathVariable Integer id, @RequestBody Aluno dados) {
        return repo.findById(id).map(a -> {
            a.setNome(dados.getNome());
            a.setCpf(dados.getCpf());
            a.setEmail(dados.getEmail());
            a.setTelefone(dados.getTelefone());
            a.setDataNascimento(dados.getDataNascimento());
            return ResponseEntity.ok(repo.save(a));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Aluno> alterarStatus(@PathVariable Integer id, @RequestParam String status) {
        return repo.findById(id).map(a -> {
            a.setStatus(status.toUpperCase());
            return ResponseEntity.ok(repo.save(a));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Integer id) {
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
