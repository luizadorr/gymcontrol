package com.gymcontrol.repository;

import com.gymcontrol.model.Matricula;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MatriculaRepository extends JpaRepository<Matricula, Integer> {
    List<Matricula> findAllByOrderByIdMatriculaDesc();
    long countByStatus(String status);
}
