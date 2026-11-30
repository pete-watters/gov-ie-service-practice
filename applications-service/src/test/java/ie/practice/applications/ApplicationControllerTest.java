package ie.practice.applications;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class ApplicationControllerTest {

    private static final String VALID_BODY = """
            {"parentName":"Aoife Byrne","email":"aoife@example.ie","childName":"Cian Byrne","schoolId":"s-001"}
            """;

    @Autowired
    private MockMvc mvc;

    @MockBean
    private SchoolsClient schoolsClient;

    @Test
    void acceptsAValidApplicationAndReturnsItsStatus() throws Exception {
        when(schoolsClient.schoolExists(anyString())).thenReturn(true);

        String location = mvc.perform(post("/applications")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_BODY))
                .andExpect(status().isCreated())
                .andExpect(header().exists("Location"))
                .andReturn().getResponse().getHeader("Location");

        mvc.perform(get(location))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SUBMITTED"));
    }

    @Test
    void rejectsAnInvalidEmail() throws Exception {
        mvc.perform(post("/applications")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_BODY.replace("aoife@example.ie", "not-an-email")))
                .andExpect(status().isBadRequest());
    }

    @Test
    void rejectsAnUnknownSchool() throws Exception {
        when(schoolsClient.schoolExists(anyString())).thenReturn(false);

        mvc.perform(post("/applications")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_BODY))
                .andExpect(status().isUnprocessableEntity());
    }
}
