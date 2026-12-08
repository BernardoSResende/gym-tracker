package app.gym.repo;

import app.gym.domain.TrainingSession;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface SessionRepository extends JpaRepository<TrainingSession, Long> {
    @Query("select distinct s from TrainingSession s left join fetch s.sets order by s.performedOn asc, s.id asc")
    List<TrainingSession> findAllChronologicalWithSets();

    List<TrainingSession> findAllByOrderByPerformedOnDescIdDesc(Pageable page);

    Optional<TrainingSession> findFirstByTemplateIsNotNullOrderByPerformedOnDescIdDesc();

    List<TrainingSession> findByPerformedOnBetween(LocalDate from, LocalDate to);
}
