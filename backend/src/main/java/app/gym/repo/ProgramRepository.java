package app.gym.repo;

import app.gym.domain.Program;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProgramRepository extends JpaRepository<Program, Long> {
    Optional<Program> findFirstByActiveTrue();
    List<Program> findAllByOrderByIdAsc();
}
