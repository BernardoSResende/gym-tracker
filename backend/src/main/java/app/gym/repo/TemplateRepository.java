package app.gym.repo;

import app.gym.domain.WorkoutTemplate;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TemplateRepository extends JpaRepository<WorkoutTemplate, Long> {}
