package ie.practice.applications;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;

/** Calls the schools service to check a school exists before accepting an application. */
@Component
public class SchoolsClient {

    private final RestTemplate restTemplate;
    private final String baseUrl;

    public SchoolsClient(RestTemplate restTemplate, @Value("${schools.base-url}") String baseUrl) {
        this.restTemplate = restTemplate;
        this.baseUrl = baseUrl;
    }

    public boolean schoolExists(String schoolId) {
        try {
            restTemplate.getForEntity(baseUrl + "/schools/{id}", String.class, schoolId);
            return true;
        } catch (HttpClientErrorException.NotFound e) {
            return false;
        }
    }
}
