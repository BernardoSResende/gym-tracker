package app.gym.service;

import app.gym.domain.*;
import app.gym.repo.*;
import app.gym.web.Dto.*;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.*;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class TrainingService {
    private final ExerciseRepository exercises;
    private final ProgramRepository programs;
    private final TemplateRepository templates;
    private final SessionRepository sessions;
    private final SetEntryRepository setEntries;
    private final ProgressionService progression;
    private final ReportService reports;

    public TrainingService(ExerciseRepository exercises, ProgramRepository programs, TemplateRepository templates,
                           SessionRepository sessions, SetEntryRepository setEntries, ProgressionService progression,
                           ReportService reports) {
        this.exercises = exercises;
        this.programs = programs;
        this.templates = templates;
        this.sessions = sessions;
        this.setEntries = setEntries;
        this.progression = progression;
        this.reports = reports;
    }

    // ---- exercises
    @Transactional(readOnly = true)
    public List<ExerciseDto> listExercises() {
        return exercises.findAllByOrderByKindDescMuscleGroupAscNameAsc().stream().map(ExerciseDto::of).toList();
    }

    @Transactional
    public ExerciseDto saveExercise(Long id, ExerciseDto in) {
        Exercise e = id == null ? new Exercise() : exercises.findById(id).orElseThrow(this::notFound);
        e.name = in.name().trim();
        e.muscleGroup = in.muscleGroup();
        e.equipment = in.equipment();
        e.kind = in.kind();
        e.repMin = in.repMin();
        e.repMax = Math.max(in.repMin(), in.repMax());
        e.loadIncrementKg = in.loadIncrementKg();
        e.notes = in.notes();
        e.active = id == null || in.active();
        return ExerciseDto.of(exercises.save(e));
    }

    @Transactional(readOnly = true)
    public List<HistoryPoint> exerciseHistory(Long exerciseId) {
        List<HistoryPoint> out = new ArrayList<>();
        for (List<SetEntry> group : ProgressionService.groupBySession(setEntries.findWorkingSetsForExercise(exerciseId))) {
            SetEntry top = group.stream().max(Comparator.comparingDouble(SetEntry::e1rm)).orElseThrow();
            out.add(new HistoryPoint(top.session.id, top.session.performedOn, Math.round(top.e1rm() * 10) / 10.0,
                    top.loadKg, top.reps, group.stream().mapToDouble(SetEntry::volume).sum(), group.size()));
        }
        return out;
    }

    // ---- program
    @Transactional(readOnly = true)
    public List<ProgramDto> listPrograms() {
        return programs.findAllByOrderByIdAsc().stream().map(ProgramDto::of).toList();
    }

    @Transactional
    public ProgramDto activate(Long id) {
        Program target = programs.findById(id).orElseThrow(this::notFound);
        programs.findAll().forEach(p -> p.active = p.id.equals(target.id));
        return ProgramDto.of(target);
    }

    @Transactional(readOnly = true)
    public Optional<WorkoutTemplate> nextTemplate() {
        Optional<Program> active = programs.findFirstByActiveTrue();
        if (active.isEmpty() || active.get().templates.isEmpty()) return Optional.empty();
        List<WorkoutTemplate> list = active.get().templates;
        Optional<TrainingSession> last = sessions.findFirstByTemplateIsNotNullOrderByPerformedOnDescIdDesc();
        if (last.isEmpty()) return Optional.of(list.get(0));
        for (int i = 0; i < list.size(); i++) {
            if (list.get(i).id.equals(last.get().template.id)) return Optional.of(list.get((i + 1) % list.size()));
        }
        return Optional.of(list.get(0));
    }

    @Transactional(readOnly = true)
    public NextWorkout plan(Long templateId) {
        WorkoutTemplate t = templateId == null ? nextTemplate().orElseThrow(this::notFound)
                : templates.findById(templateId).orElseThrow(this::notFound);
        List<PlannedExercise> items = t.exercises.stream().map(te -> {
            var p = progression.suggest(te);
            return new PlannedExercise(TemplateExerciseDto.of(te), p.suggestion(), p.lastSets());
        }).toList();
        return new NextWorkout(TemplateDto.of(t), items);
    }

    // ---- sessions
    @Transactional(readOnly = true)
    public List<SessionSummary> recentSessions(int page, int size) {
        return sessions.findAllByOrderByPerformedOnDescIdDesc(PageRequest.of(page, size)).stream()
                .map(SessionSummary::of).toList();
    }

    @Transactional(readOnly = true)
    public SessionDto getSession(Long id) {
        return SessionDto.of(sessions.findById(id).orElseThrow(this::notFound));
    }

    @Transactional
    public SessionDto saveSession(Long id, SessionDto in) {
        TrainingSession s = id == null ? new TrainingSession() : sessions.findById(id).orElseThrow(this::notFound);
        s.performedOn = in.performedOn();
        s.template = in.templateId() == null ? null : templates.findById(in.templateId()).orElseThrow(this::notFound);
        s.durationMin = in.durationMin();
        s.bodyweightKg = in.bodyweightKg();
        s.notes = in.notes();
        s.sets.clear();
        s.cardio.clear();
        if (in.sets() != null) {
            Map<Long, Integer> counters = new HashMap<>();
            for (SetDto d : in.sets()) {
                SetEntry e = new SetEntry();
                e.session = s;
                e.exercise = exercises.findById(d.exerciseId()).orElseThrow(this::notFound);
                e.setNumber = counters.merge(d.exerciseId(), 1, Integer::sum);
                e.reps = d.reps();
                e.loadKg = d.loadKg();
                e.rir = d.rir();
                e.warmup = d.warmup();
                s.sets.add(e);
            }
        }
        if (in.cardio() != null) {
            for (CardioDto d : in.cardio()) {
                CardioEntry c = new CardioEntry();
                c.session = s;
                c.activity = d.activity();
                c.durationMin = d.durationMin();
                c.distanceKm = d.distanceKm();
                c.avgHr = d.avgHr();
                c.intensity = d.intensity() == null ? "MODERATE" : d.intensity();
                s.cardio.add(c);
            }
        }
        if (s.sets.isEmpty() && s.cardio.isEmpty())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A session needs at least one set or cardio entry");
        return SessionDto.of(sessions.save(s));
    }

    @Transactional
    public void deleteSession(Long id) {
        sessions.deleteById(id);
    }

    @Transactional(readOnly = true)
    public Dashboard dashboard() {
        LocalDate monday = LocalDate.now().with(DayOfWeek.MONDAY);
        var week = sessions.findByPerformedOnBetween(monday, monday.plusDays(6));
        var ov = reports.overview();
        return new Dashboard(ov.totalSessions(), week.size(),
                week.stream().flatMap(s -> s.cardio.stream()).mapToInt(c -> c.durationMin).sum(),
                ov.sessionsIntoNextBlock(), ov.blockSize(), ov.unlocked().size(),
                nextTemplate().map(t -> t.name).orElse(null));
    }

    private ResponseStatusException notFound() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND);
    }
}
