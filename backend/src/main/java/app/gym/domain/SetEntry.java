package app.gym.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "set_entry")
// All to-one associations are EAGER: entities use public fields, which Hibernate lazy proxies would leave null.
public class SetEntry {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @ManyToOne(fetch = FetchType.EAGER) @JoinColumn(name = "session_id") public TrainingSession session;
    @ManyToOne(fetch = FetchType.EAGER) @JoinColumn(name = "exercise_id") public Exercise exercise;
    public int setNumber;
    public int reps;
    public BigDecimal loadKg;
    public Integer rir;
    public boolean warmup;

    /** Epley estimated 1RM; reps in reserve are added to the reps actually done. */
    public double e1rm() {
        double load = loadKg.doubleValue();
        int effective = reps + (rir == null ? 0 : Math.max(0, rir));
        return effective <= 1 ? load : load * (1 + effective / 30.0);
    }

    public double volume() {
        return reps * loadKg.doubleValue();
    }
}
