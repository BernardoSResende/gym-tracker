package app.gym.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "cardio_entry")
public class CardioEntry {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @ManyToOne(fetch = FetchType.EAGER) @JoinColumn(name = "session_id") public TrainingSession session;
    public String activity;
    public int durationMin;
    public BigDecimal distanceKm;
    public Integer avgHr;
    public String intensity = "MODERATE";
}
