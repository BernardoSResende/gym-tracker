package app.gym.domain;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "workout_template")
public class WorkoutTemplate {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @ManyToOne(fetch = FetchType.EAGER) @JoinColumn(name = "program_id") public Program program;
    public String code;
    public String name;
    public int orderIndex;
    @OneToMany(mappedBy = "template", fetch = FetchType.EAGER)
    @OrderBy("orderIndex")
    public List<TemplateExercise> exercises = new ArrayList<>();
}
