package com.gymcontrol.controller;

import com.gymcontrol.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    private final UsuarioRepository repo;

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, String> credenciais) {
        String login = credenciais.get("login");
        String senha = credenciais.get("senha");

        return repo.findByLoginAndSenha(login, senha)
                .map(u -> {
                    Map<String, Object> resp = new HashMap<>();
                    resp.put("idUsuario", u.getIdUsuario());
                    resp.put("token", UUID.randomUUID().toString());
                    resp.put("nome", u.getNome());
                    resp.put("login", u.getLogin());
                    resp.put("perfil", u.getPerfil());
                    return resp;
                })
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuário ou senha inválidos."));
    }
}
