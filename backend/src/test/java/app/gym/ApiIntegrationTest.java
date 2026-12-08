package app.gym;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ApiIntegrationTest {
    @Autowired MockMvc mvc;

    private org.springframework.test.web.servlet.request.RequestPostProcessor auth() {
        String token = java.util.Base64.getEncoder().encodeToString("bernardo:change-me".getBytes());
        return r -> { r.addHeader("Authorization", "Basic " + token); return r; };
    }

    private String session(LocalDate date, long templateId, long exerciseId, double load, int reps) {
        return """
            {"performedOn":"%s","templateId":%d,"durationMin":70,
             "sets":[{"exerciseId":%d,"reps":%d,"loadKg":%s,"rir":2,"warmup":false},
                     {"exerciseId":%d,"reps":%d,"loadKg":%s,"rir":2,"warmup":false}],
             "cardio":[{"activity":"Stationary Bike","durationMin":20,"intensity":"MODERATE"}]}
            """.formatted(date, templateId, exerciseId, reps, load, exerciseId, reps, load);
    }

    @Test
    void requiresAuth() throws Exception {
        mvc.perform(get("/api/exercises")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/health")).andExpect(status().isOk());
    }

    @Test
    void fullFlow() throws Exception {
        mvc.perform(get("/api/programs").with(auth())).andExpect(status().isOk())
           .andExpect(jsonPath("$[0].active").value(true))
           .andExpect(jsonPath("$[0].templates.length()").value(4));

        mvc.perform(get("/api/workouts/plan").with(auth())).andExpect(status().isOk())
           .andExpect(jsonPath("$.template.code").value("UA"))
           .andExpect(jsonPath("$.exercises[0].suggestion.action").value("START"));

        // chest press is exercise 1 (seed order), template UA id 1
        LocalDate d = LocalDate.of(2026, 1, 5);
        for (int i = 0; i < 61; i++) {
            double load = 40 + 2.5 * (i / 4);
            int reps = i == 60 ? 10 : 6 + (i % 4);
            mvc.perform(post("/api/sessions").with(auth()).contentType(MediaType.APPLICATION_JSON)
                    .content(session(d.plusDays(i * 2L), 1, 1, load, reps)))
               .andExpect(status().isOk());
        }

        mvc.perform(get("/api/reports").with(auth())).andExpect(status().isOk())
           .andExpect(jsonPath("$.totalSessions").value(61))
           .andExpect(jsonPath("$.unlocked.length()").value(2))
           .andExpect(jsonPath("$.sessionsIntoNextBlock").value(1));

        mvc.perform(get("/api/reports/1").with(auth())).andExpect(status().isOk())
           .andExpect(jsonPath("$.comparison").doesNotExist())
           .andExpect(jsonPath("$.metrics.cardioMinutes").value(600));

        mvc.perform(get("/api/reports/2").with(auth())).andExpect(status().isOk())
           .andExpect(jsonPath("$.comparison.previousBlocks").value(1))
           .andExpect(jsonPath("$.comparison.exercises[0].changePct").isNumber());

        mvc.perform(get("/api/reports/3").with(auth())).andExpect(status().isNotFound());

        // last session for exercise 1 was 10 reps (top of 6-10) -> increase
        mvc.perform(get("/api/workouts/plan?templateId=1").with(auth())).andExpect(status().isOk())
           .andExpect(jsonPath("$.exercises[0].suggestion.action").value("INCREASE"));

        mvc.perform(get("/api/exercises/1/history").with(auth())).andExpect(status().isOk())
           .andExpect(jsonPath("$.length()").value(61));
        mvc.perform(get("/api/dashboard").with(auth())).andExpect(status().isOk())
           .andExpect(jsonPath("$.nextTemplate").value("Lower A"));
    }
}
