package app.gym.repo;

import app.gym.domain.SetEntry;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface SetEntryRepository extends JpaRepository<SetEntry, Long> {
    @Query("select e from SetEntry e join fetch e.session s where e.exercise.id = :exerciseId and e.warmup = false "
         + "order by s.performedOn asc, s.id asc, e.setNumber asc")
    List<SetEntry> findWorkingSetsForExercise(Long exerciseId);
}
