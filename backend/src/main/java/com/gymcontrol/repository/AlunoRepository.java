package com.gymcontrol.repository;

import com.gymcontrol.model.Aluno;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AlunoRepository extends JpaRepository<Aluno, Integer> {
    List<Aluno> findAllByOrderByNomeAsc();
    long countByStatus(String status);
}
