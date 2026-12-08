package app.gym.web;

import app.gym.domain.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public final class Dto {
    private Dto() {}

    public record ExerciseDto(Long id, @NotBlank String name, @NotBlank String muscleGroup, @NotBlank String equipment,
                              @NotBlank String kind, int repMin, int repMax, @NotNull BigDecimal loadIncrementKg,
                              String notes, boolean active) {
        public static ExerciseDto of(Exercise e) {
            return new ExerciseDto(e.id, e.name, e.muscleGroup, e.equipment, e.kind, e.repMin, e.repMax,
                    e.loadIncrementKg, e.notes, e.active);
        }
    }

    public record TemplateExerciseDto(Long id, ExerciseDto exercise, int sets, int repMin, int repMax,
                                      int targetRir, int restSeconds) {
        public static TemplateExerciseDto of(TemplateExercise t) {
            return new TemplateExerciseDto(t.id, ExerciseDto.of(t.exercise), t.sets, t.repMin, t.repMax,
                    t.targetRir, t.restSeconds);
        }
    }

    public record TemplateDto(Long id, String code, String name, List<TemplateExerciseDto> exercises) {
        public static TemplateDto of(WorkoutTemplate t) {
            return new TemplateDto(t.id, t.code, t.name, t.exercises.stream().map(TemplateExerciseDto::of).toList());
        }
    }

    public record ProgramDto(Long id, String name, BigDecimal targetPerWeek, String description, boolean active,
                             List<TemplateDto> templates) {
        public static ProgramDto of(Program p) {
            return new ProgramDto(p.id, p.name, p.targetPerWeek, p.description, p.active,
                    p.templates.stream().map(TemplateDto::of).toList());
        }
    }

    public record Suggestion(BigDecimal loadKg, int targetReps, String action, String reason) {}

    public record PlannedExercise(TemplateExerciseDto item, Suggestion suggestion, List<SetDto> lastSets) {}

    public record NextWorkout(TemplateDto template, List<PlannedExercise> exercises) {}

    public record SetDto(Long id, @NotNull Long exerciseId, String exerciseName, int setNumber,
                         @Min(0) int reps, @NotNull @DecimalMin("0") BigDecimal loadKg, Integer rir, boolean warmup) {
        public static SetDto of(SetEntry s) {
            return new SetDto(s.id, s.exercise.id, s.exercise.name, s.setNumber, s.reps, s.loadKg, s.rir, s.warmup);
        }
    }

    public record CardioDto(Long id, @NotBlank String activity, @Min(1) int durationMin, BigDecimal distanceKm,
                            Integer avgHr, String intensity) {
        public static CardioDto of(CardioEntry c) {
            return new CardioDto(c.id, c.activity, c.durationMin, c.distanceKm, c.avgHr, c.intensity);
        }
    }

    public record SessionDto(Long id, @NotNull LocalDate performedOn, Long templateId, String templateName,
                             Integer durationMin, BigDecimal bodyweightKg, String notes,
                             @Valid List<SetDto> sets, @Valid List<CardioDto> cardio) {
        public static SessionDto of(TrainingSession s) {
            return new SessionDto(s.id, s.performedOn, s.template == null ? null : s.template.id,
                    s.template == null ? null : s.template.name, s.durationMin, s.bodyweightKg, s.notes,
                    s.sets.stream().map(SetDto::of).toList(), s.cardio.stream().map(CardioDto::of).toList());
        }
    }

    public record SessionSummary(Long id, LocalDate performedOn, String templateName, int workingSets,
                                 double volumeKg, int cardioMin) {
        public static SessionSummary of(TrainingSession s) {
            var working = s.sets.stream().filter(x -> !x.warmup).toList();
            return new SessionSummary(s.id, s.performedOn, s.template == null ? (s.cardio.isEmpty() ? "Session" : "Cardio") : s.template.name,
                    working.size(), working.stream().mapToDouble(SetEntry::volume).sum(),
                    s.cardio.stream().mapToInt(c -> c.durationMin).sum());
        }
    }

    public record HistoryPoint(Long sessionId, LocalDate date, double bestE1rm, BigDecimal topLoadKg, int topReps,
                               double volumeKg, int sets) {}

    public record Dashboard(long totalSessions, int sessionsThisWeek, int cardioMinThisWeek, int sessionsIntoBlock,
                            int blockSize, int unlockedReports, String nextTemplate) {}
}
