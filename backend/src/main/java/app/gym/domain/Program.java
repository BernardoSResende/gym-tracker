package app.gym.domain;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "program")
public class Program {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    public String name;
    public java.math.BigDecimal targetPerWeek;
    public String description;
    public boolean active;
    @OneToMany(mappedBy = "program", fetch = FetchType.EAGER)
    @OrderBy("orderIndex")
    public List<WorkoutTemplate> templates = new ArrayList<>();
}
