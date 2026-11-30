package com.gymcontrol.repository;

import com.gymcontrol.model.Acesso;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AcessoRepository extends JpaRepository<Acesso, Integer> {
    List<Acesso> findTop30ByOrderByDataHoraDesc();
}
