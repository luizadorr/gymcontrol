package com.gymcontrol.model;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "modalidade")
public class Modalidade {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_modalidade")
    private Integer idModalidade;

    @Column(nullable = false, unique = true, length = 60)
    private String nome;

    @Column(length = 255)
    private String descricao;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_instrutor", nullable = false)
    private Instrutor instrutor;
}
