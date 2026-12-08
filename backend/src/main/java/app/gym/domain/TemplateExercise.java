package app.gym.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "template_exercise")
public class TemplateExercise {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @ManyToOne(fetch = FetchType.EAGER) @JoinColumn(name = "template_id") public WorkoutTemplate template;
    @ManyToOne(fetch = FetchType.EAGER) @JoinColumn(name = "exercise_id") public Exercise exercise;
    public int orderIndex;
    public int sets;
    public int repMin;
    public int repMax;
    public int targetRir;
    public int restSeconds;
}
