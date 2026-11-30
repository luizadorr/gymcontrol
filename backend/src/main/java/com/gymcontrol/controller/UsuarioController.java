package com.gymcontrol.controller;

import com.gymcontrol.model.Usuario;
import com.gymcontrol.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/usuarios")
@RequiredArgsConstructor
public class UsuarioController {
    private final UsuarioRepository repo;

    @GetMapping("/{id}")
    public Map<String, Object> buscarPorId(@PathVariable Integer id) {
        Usuario u = repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado."));
        Map<String, Object> resp = new HashMap<>();
        resp.put("idUsuario", u.getIdUsuario());
        resp.put("nome", u.getNome());
        resp.put("login", u.getLogin());
        resp.put("perfil", u.getPerfil());
        return resp;
    }

    @PutMapping("/{id}")
    public Map<String, Object> atualizarPerfil(@PathVariable Integer id, @RequestBody Map<String, String> dados) {
        Usuario u = repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado."));

        String senhaAtual = dados.get("senhaAtual");
        if (senhaAtual == null || !u.getSenha().equals(senhaAtual)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Senha atual incorreta.");
        }

        String novoNome = dados.get("nome");
        String novoLogin = dados.get("login");
        String novaSenha = dados.get("novaSenha");

        if (novoNome != null && !novoNome.isBlank()) {
            u.setNome(novoNome.trim());
        }
        if (novoLogin != null && !novoLogin.isBlank()) {
            u.setLogin(novoLogin.trim());
        }
        if (novaSenha != null && !novaSenha.isBlank()) {
            u.setSenha(novaSenha);
        }

        Usuario salvo = repo.save(u);
        Map<String, Object> resp = new HashMap<>();
        resp.put("idUsuario", salvo.getIdUsuario());
        resp.put("nome", salvo.getNome());
        resp.put("login", salvo.getLogin());
        resp.put("perfil", salvo.getPerfil());
        return resp;
    }
}
