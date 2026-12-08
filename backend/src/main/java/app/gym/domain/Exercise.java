package app.gym.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "exercise")
public class Exercise {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    public String name;
    public String muscleGroup;
    public String equipment;
    public String kind = "STRENGTH";
    public int repMin = 8;
    public int repMax = 12;
    public BigDecimal loadIncrementKg = new BigDecimal("2.5");
    public String notes;
    public boolean active = true;
}
