package com.gymcontrol.model;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;
import java.util.HashSet;
import java.util.Set;

@Data
@Entity
@Table(name = "plano")
public class Plano {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_plano")
    private Integer idPlano;

    @Column(nullable = false, unique = true, length = 60)
    private String nome;

    @Column(name = "valor_mensal", nullable = false, precision = 10, scale = 2)
    private BigDecimal valorMensal;

    @Column(name = "duracao_meses", nullable = false)
    private Integer duracaoMeses;

    @Column(name = "desconto_maximo", nullable = false, precision = 5, scale = 2)
    private BigDecimal descontoMaximo;

    @Column(length = 255)
    private String descricao;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
        name = "plano_modalidade",
        joinColumns = @JoinColumn(name = "id_plano"),
        inverseJoinColumns = @JoinColumn(name = "id_modalidade")
    )
    private Set<Modalidade> modalidades = new HashSet<>();
}
