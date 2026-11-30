package ie.practice.schools;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(SchoolController.class)
@Import(SchoolRepository.class)
class SchoolControllerTest {

    @Autowired
    private MockMvc mvc;

    @Test
    void listsSchoolsInACounty() throws Exception {
        mvc.perform(get("/schools").param("county", "dublin"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));
    }

    @Test
    void returnsNotFoundForAnUnknownSchool() throws Exception {
        mvc.perform(get("/schools/nope")).andExpect(status().isNotFound());
    }
}
