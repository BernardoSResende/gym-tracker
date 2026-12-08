package app.gym.web;

import app.gym.service.ReportService;
import app.gym.service.TrainingService;
import app.gym.web.Dto.*;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class ApiController {
    private final TrainingService training;
    private final ReportService reports;

    public ApiController(TrainingService training, ReportService reports) {
        this.training = training;
        this.reports = reports;
    }

    @GetMapping("/health")
    public Map<String, String> health() { return Map.of("status", "ok"); }

    @GetMapping("/me")
    public Map<String, String> me(java.security.Principal p) { return Map.of("username", p.getName()); }

    @GetMapping("/dashboard")
    public Dashboard dashboard() { return training.dashboard(); }

    @GetMapping("/exercises")
    public List<ExerciseDto> exercises() { return training.listExercises(); }

    @PostMapping("/exercises")
    public ExerciseDto createExercise(@Valid @RequestBody ExerciseDto in) { return training.saveExercise(null, in); }

    @PutMapping("/exercises/{id}")
    public ExerciseDto updateExercise(@PathVariable Long id, @Valid @RequestBody ExerciseDto in) { return training.saveExercise(id, in); }

    @GetMapping("/exercises/{id}/history")
    public List<HistoryPoint> history(@PathVariable Long id) { return training.exerciseHistory(id); }

    @GetMapping("/programs")
    public List<ProgramDto> programs() { return training.listPrograms(); }

    @PostMapping("/programs/{id}/activate")
    public ProgramDto activate(@PathVariable Long id) { return training.activate(id); }

    @GetMapping("/workouts/plan")
    public NextWorkout plan(@RequestParam(required = false) Long templateId) { return training.plan(templateId); }

    @GetMapping("/sessions")
    public List<SessionSummary> sessions(@RequestParam(defaultValue = "0") int page,
                                         @RequestParam(defaultValue = "30") int size) {
        return training.recentSessions(page, Math.min(size, 100));
    }

    @GetMapping("/sessions/{id}")
    public SessionDto session(@PathVariable Long id) { return training.getSession(id); }

    @PostMapping("/sessions")
    public SessionDto create(@Valid @RequestBody SessionDto in) { return training.saveSession(null, in); }

    @PutMapping("/sessions/{id}")
    public SessionDto update(@PathVariable Long id, @Valid @RequestBody SessionDto in) { return training.saveSession(id, in); }

    @DeleteMapping("/sessions/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        training.deleteSession(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/reports")
    public ReportService.Overview reports() { return reports.overview(); }

    @GetMapping("/reports/{n}")
    public ResponseEntity<ReportService.Report> report(@PathVariable int n) {
        return ResponseEntity.of(reports.report(n));
    }
}
