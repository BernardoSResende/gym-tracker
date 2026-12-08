package app.gym.repo;

import app.gym.domain.Exercise;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ExerciseRepository extends JpaRepository<Exercise, Long> {
    List<Exercise> findAllByOrderByKindDescMuscleGroupAscNameAsc();
}
