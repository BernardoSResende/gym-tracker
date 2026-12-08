package app.gym.service;

import app.gym.domain.*;
import app.gym.repo.ProgramRepository;
import app.gym.repo.SessionRepository;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Every BLOCK_SIZE logged sessions unlock a report about those sessions. From block 2 on, it compares to the average of earlier blocks. */
@Service
public class ReportService {
    public static final int BLOCK_SIZE = 30;

    private final SessionRepository sessions;
    private final ProgramRepository programs;

    public ReportService(SessionRepository sessions, ProgramRepository programs) {
        this.sessions = sessions;
        this.programs = programs;
    }

    public record BlockInfo(int number, LocalDate from, LocalDate to) {}

    public record Overview(int totalSessions, int blockSize, int sessionsIntoNextBlock, List<BlockInfo> unlocked) {}

    public record ExerciseStats(Long exerciseId, String name, int sessions, double firstE1rm, double lastE1rm,
                                double bestE1rm, double avgE1rm, double changePct, String bestSet, double volumeKg) {}

    public record Metrics(double weeks, double sessionsPerWeek, double adherencePct, int workingSets,
                          double avgSetsPerSession, double totalVolumeKg, double avgVolumePerSession,
                          int cardioSessions, int cardioMinutes, double cardioMinPerWeek, double cardioKm,
                          double avgE1rmChangePct, int personalRecords) {}

    public record Delta(String metric, double current, double previousAvg, double changePct) {}

    public record ExerciseDelta(String name, double currentAvgE1rm, double previousAvgE1rm, double changePct) {}

    public record Comparison(int previousBlocks, List<Delta> metrics, List<ExerciseDelta> exercises) {}

    public record Report(int number, LocalDate from, LocalDate to, int sessions, Metrics metrics,
                         List<ExerciseStats> exercises, Comparison comparison, List<String> highlights) {}

    @Transactional(readOnly = true)
    public Overview overview() {
        List<TrainingSession> all = sessions.findAllChronologicalWithSets();
        List<BlockInfo> unlocked = new ArrayList<>();
        for (int b = 0; (b + 1) * BLOCK_SIZE <= all.size(); b++) {
            unlocked.add(new BlockInfo(b + 1, all.get(b * BLOCK_SIZE).performedOn,
                    all.get((b + 1) * BLOCK_SIZE - 1).performedOn));
        }
        return new Overview(all.size(), BLOCK_SIZE, all.size() % BLOCK_SIZE, unlocked);
    }

    @Transactional(readOnly = true)
    public Optional<Report> report(int number) {
        List<TrainingSession> all = sessions.findAllChronologicalWithSets();
        if (number < 1 || number * BLOCK_SIZE > all.size()) return Optional.empty();
        double plannedPerWeek = programs.findFirstByActiveTrue().map(p -> p.targetPerWeek.doubleValue()).orElse(3.5);

        // all-time best e1RM per exercise before each session, to count PRs
        Map<Long, Double> runningBest = new HashMap<>();
        List<Integer> prsPerBlock = new ArrayList<>();
        int prs = 0;
        for (int i = 0; i < number * BLOCK_SIZE; i++) {
            // at most one PR per exercise per session: the session's best set vs the all-time best before it
            Map<Long, Double> sessionBest = new HashMap<>();
            for (SetEntry s : working(all.get(i))) sessionBest.merge(s.exercise.id, s.e1rm(), Math::max);
            for (var en : sessionBest.entrySet()) {
                Double prev = runningBest.get(en.getKey());
                if (prev != null && en.getValue() > prev + 0.01) prs++;
                if (prev == null || en.getValue() > prev) runningBest.put(en.getKey(), en.getValue());
            }
            if ((i + 1) % BLOCK_SIZE == 0) {
                prsPerBlock.add(prs);
                prs = 0;
            }
        }

        List<List<TrainingSession>> blocks = new ArrayList<>();
        for (int b = 0; b < number; b++) blocks.add(all.subList(b * BLOCK_SIZE, (b + 1) * BLOCK_SIZE));

        List<Metrics> metrics = new ArrayList<>();
        List<List<ExerciseStats>> exStats = new ArrayList<>();
        for (int b = 0; b < number; b++) {
            List<ExerciseStats> es = exerciseStats(blocks.get(b));
            exStats.add(es);
            metrics.add(metrics(blocks.get(b), es, prsPerBlock.get(b), plannedPerWeek));
        }

        List<TrainingSession> block = blocks.get(number - 1);
        Metrics m = metrics.get(number - 1);
        List<ExerciseStats> es = exStats.get(number - 1);
        Comparison comparison = number == 1 ? null : compare(m, es, metrics.subList(0, number - 1), exStats.subList(0, number - 1));
        return Optional.of(new Report(number, block.get(0).performedOn, block.get(block.size() - 1).performedOn,
                block.size(), m, es, comparison, highlights(m, es, comparison)));
    }

    private static List<SetEntry> working(TrainingSession s) {
        return s.sets.stream().filter(x -> !x.warmup && x.loadKg != null).toList();
    }

    private static List<ExerciseStats> exerciseStats(List<TrainingSession> block) {
        // exerciseId -> list of best e1RM per session, in order
        Map<Long, List<Double>> best = new LinkedHashMap<>();
        Map<Long, String> names = new HashMap<>();
        Map<Long, SetEntry> bestSet = new HashMap<>();
        Map<Long, Double> volume = new HashMap<>();
        for (TrainingSession s : block) {
            Map<Long, Double> perSession = new LinkedHashMap<>();
            for (SetEntry e : working(s)) {
                Long id = e.exercise.id;
                names.put(id, e.exercise.name);
                perSession.merge(id, e.e1rm(), Math::max);
                volume.merge(id, e.volume(), Double::sum);
                SetEntry cur = bestSet.get(id);
                if (cur == null || e.e1rm() > cur.e1rm()) bestSet.put(id, e);
            }
            perSession.forEach((id, v) -> best.computeIfAbsent(id, k -> new ArrayList<>()).add(v));
        }
        List<ExerciseStats> out = new ArrayList<>();
        best.forEach((id, list) -> {
            double first = list.get(0), last = list.get(list.size() - 1);
            double max = list.stream().mapToDouble(d -> d).max().orElse(0);
            double avg = list.stream().mapToDouble(d -> d).average().orElse(0);
            SetEntry bs = bestSet.get(id);
            out.add(new ExerciseStats(id, names.get(id), list.size(), r1(first), r1(last), r1(max), r1(avg),
                    pct(last, first), bs.loadKg.stripTrailingZeros().toPlainString() + " kg x " + bs.reps,
                    r1(volume.get(id))));
        });
        out.sort(Comparator.comparing(ExerciseStats::volumeKg).reversed());
        return out;
    }

    private static Metrics metrics(List<TrainingSession> block, List<ExerciseStats> es, int prs, double plannedPerWeek) {
        LocalDate from = block.get(0).performedOn, to = block.get(block.size() - 1).performedOn;
        double weeks = Math.max(1.0, (ChronoUnit.DAYS.between(from, to) + 1) / 7.0);
        int sets = 0;
        double vol = 0;
        int cardioSessions = 0, cardioMin = 0;
        double km = 0;
        for (TrainingSession s : block) {
            var w = working(s);
            sets += w.size();
            vol += w.stream().mapToDouble(SetEntry::volume).sum();
            if (!s.cardio.isEmpty()) cardioSessions++;
            for (CardioEntry c : s.cardio) {
                cardioMin += c.durationMin;
                if (c.distanceKm != null) km += c.distanceKm.doubleValue();
            }
        }
        int n = block.size();
        double spw = n / weeks;
        double avgChange = es.stream().filter(e -> e.sessions() >= 2).mapToDouble(ExerciseStats::changePct).average().orElse(0);
        return new Metrics(r1(weeks), r2(spw), r1(Math.min(100, 100 * spw / plannedPerWeek)), sets, r1((double) sets / n),
                r1(vol), r1(vol / n), cardioSessions, cardioMin, r1(cardioMin / weeks), r1(km), r1(avgChange), prs);
    }

    private static Comparison compare(Metrics m, List<ExerciseStats> es, List<Metrics> prev, List<List<ExerciseStats>> prevEs) {
        List<Delta> d = new ArrayList<>();
        d.add(delta("Sessions per week", m.sessionsPerWeek(), prev.stream().mapToDouble(Metrics::sessionsPerWeek).average().orElse(0)));
        d.add(delta("Working sets per session", m.avgSetsPerSession(), prev.stream().mapToDouble(Metrics::avgSetsPerSession).average().orElse(0)));
        d.add(delta("Volume per session (kg)", m.avgVolumePerSession(), prev.stream().mapToDouble(Metrics::avgVolumePerSession).average().orElse(0)));
        d.add(delta("Cardio minutes per week", m.cardioMinPerWeek(), prev.stream().mapToDouble(Metrics::cardioMinPerWeek).average().orElse(0)));
        d.add(delta("Personal records", m.personalRecords(), prev.stream().mapToDouble(Metrics::personalRecords).average().orElse(0)));

        Map<String, List<Double>> prevAvg = new HashMap<>();
        for (var list : prevEs) for (var e : list) prevAvg.computeIfAbsent(e.name(), k -> new ArrayList<>()).add(e.avgE1rm());
        List<ExerciseDelta> ex = es.stream().filter(e -> prevAvg.containsKey(e.name())).map(e -> {
            double p = prevAvg.get(e.name()).stream().mapToDouble(x -> x).average().orElse(0);
            return new ExerciseDelta(e.name(), e.avgE1rm(), r1(p), pct(e.avgE1rm(), p));
        }).sorted(Comparator.comparing(ExerciseDelta::changePct).reversed()).collect(Collectors.toList());
        return new Comparison(prev.size(), d, ex);
    }

    private static List<String> highlights(Metrics m, List<ExerciseStats> es, Comparison c) {
        List<String> h = new ArrayList<>();
        h.add(String.format(Locale.ROOT, "30 sessions over %.1f weeks (%.1f per week, %.0f%% of plan).", m.weeks(), m.sessionsPerWeek(), m.adherencePct()));
        es.stream().filter(e -> e.sessions() >= 2).max(Comparator.comparing(ExerciseStats::changePct))
                .ifPresent(e -> h.add(String.format(Locale.ROOT, "Biggest gain: %s, estimated 1RM %+.1f%% (%.1f to %.1f kg).", e.name(), e.changePct(), e.firstE1rm(), e.lastE1rm())));
        es.stream().filter(e -> e.sessions() >= 3 && e.changePct() <= 0).forEach(e ->
                h.add("Stalled: " + e.name() + ". If it stalls again, add one set or take a lighter week before swapping the exercise."));
        h.add(String.format(Locale.ROOT, "%d personal records set in this block.", m.personalRecords()));
        if (m.cardioMinPerWeek() < 150)
            h.add(String.format(Locale.ROOT, "Cardio averaged %.0f min/week; the health guideline is at least 150 min/week of moderate activity.", m.cardioMinPerWeek()));
        if (c != null) {
            c.metrics().stream().filter(x -> x.metric().startsWith("Volume")).findFirst().ifPresent(x ->
                    h.add(String.format(Locale.ROOT, "Volume per session is %+.1f%% vs your previous average.", x.changePct())));
            long up = c.exercises().stream().filter(x -> x.changePct() > 0).count();
            if (!c.exercises().isEmpty())
                h.add(String.format(Locale.ROOT, "%d of %d lifts are stronger than your previous average.", up, c.exercises().size()));
        }
        return h;
    }

    private static Delta delta(String name, double cur, double prev) {
        return new Delta(name, r2(cur), r2(prev), pct(cur, prev));
    }

    private static double pct(double cur, double base) {
        return base == 0 ? 0 : r1(100 * (cur - base) / base);
    }

    private static double r1(double v) { return Math.round(v * 10) / 10.0; }

    private static double r2(double v) { return Math.round(v * 100) / 100.0; }
}
