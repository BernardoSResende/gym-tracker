package app.gym.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "training_session")
public class TrainingSession {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    public LocalDate performedOn;
    @ManyToOne(fetch = FetchType.EAGER) @JoinColumn(name = "template_id") public WorkoutTemplate template;
    public Integer durationMin;
    public BigDecimal bodyweightKg;
    public String notes;
    public LocalDateTime createdAt = LocalDateTime.now();
    @OneToMany(mappedBy = "session", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id")
    public List<SetEntry> sets = new ArrayList<>();
    @OneToMany(mappedBy = "session", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id")
    public List<CardioEntry> cardio = new ArrayList<>();
}
