package app.gym.service;

import app.gym.domain.SetEntry;
import app.gym.domain.TemplateExercise;
import app.gym.repo.SetEntryRepository;
import app.gym.web.Dto.SetDto;
import app.gym.web.Dto.Suggestion;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;
import org.springframework.stereotype.Service;

/**
 * Double progression with reps-in-reserve:
 * - Work inside the rep range at the target RIR.
 * - When every working set reaches the top of the range, add the exercise's load increment next time.
 * - Otherwise keep the load and try to add reps.
 * - If the bottom of the range is missed in two sessions in a row, drop the load ~10%.
 */
@Service
public class ProgressionService {
    private final SetEntryRepository sets;

    public ProgressionService(SetEntryRepository sets) {
        this.sets = sets;
    }

    public record Plan(Suggestion suggestion, List<SetDto> lastSets) {}

    public Plan suggest(TemplateExercise te) {
        List<List<SetEntry>> bySession = groupBySession(sets.findWorkingSetsForExercise(te.exercise.id));
        if (bySession.isEmpty()) {
            return new Plan(new Suggestion(null, te.repMin, "START",
                    "First time: pick a load you can lift for " + te.repMax + " clean reps, stop " + te.targetRir
                            + "-" + (te.targetRir + 1) + " reps before failure, and log it."), List.of());
        }
        List<SetEntry> last = bySession.get(bySession.size() - 1);
        List<SetDto> lastDtos = last.stream().map(SetDto::of).toList();
        BigDecimal topLoad = last.stream().map(s -> s.loadKg).max(Comparator.naturalOrder()).orElse(BigDecimal.ZERO);
        List<SetEntry> atTop = last.stream().filter(s -> s.loadKg.compareTo(topLoad) == 0).toList();
        BigDecimal inc = te.exercise.loadIncrementKg;

        boolean allHitTop = !atTop.isEmpty() && atTop.stream().allMatch(s -> s.reps >= te.repMax);
        boolean missedBottom = atTop.stream().anyMatch(s -> s.reps < te.repMin);
        boolean missedBottomBefore = false;
        if (bySession.size() >= 2) {
            var prev = bySession.get(bySession.size() - 2);
            BigDecimal prevTop = prev.stream().map(s -> s.loadKg).max(Comparator.naturalOrder()).orElse(BigDecimal.ZERO);
            missedBottomBefore = prevTop.compareTo(topLoad) == 0
                    && prev.stream().filter(s -> s.loadKg.compareTo(prevTop) == 0).anyMatch(s -> s.reps < te.repMin);
        }

        if (allHitTop) {
            return new Plan(new Suggestion(topLoad.add(inc), te.repMin, "INCREASE",
                    "All sets reached " + te.repMax + " reps last time. Add " + strip(inc) + " kg and start again at "
                            + te.repMin + "+ reps."), lastDtos);
        }
        if (missedBottom && missedBottomBefore) {
            BigDecimal reduced = roundTo(topLoad.multiply(new BigDecimal("0.9")), inc);
            return new Plan(new Suggestion(reduced, te.repMax - 2, "DELOAD",
                    "Below " + te.repMin + " reps two sessions in a row. Drop ~10% and build back up."), lastDtos);
        }
        int bestReps = atTop.stream().mapToInt(s -> s.reps).min().orElse(te.repMin);
        int target = Math.min(te.repMax, Math.max(te.repMin, bestReps + 1));
        return new Plan(new Suggestion(topLoad, target, "REPS",
                "Same load. Beat last time: aim for " + target + " reps on your weakest set, keeping "
                        + te.targetRir + " reps in reserve."), lastDtos);
    }

    static List<List<SetEntry>> groupBySession(List<SetEntry> chronological) {
        Map<Long, List<SetEntry>> map = new LinkedHashMap<>();
        for (SetEntry s : chronological) map.computeIfAbsent(s.session.id, k -> new ArrayList<>()).add(s);
        return new ArrayList<>(map.values());
    }

    private static BigDecimal roundTo(BigDecimal value, BigDecimal step) {
        if (step.signum() == 0) return value.setScale(1, RoundingMode.HALF_UP);
        return value.divide(step, 0, RoundingMode.DOWN).multiply(step);
    }

    private static String strip(BigDecimal b) {
        return b.stripTrailingZeros().toPlainString();
    }
}
