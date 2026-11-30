package ie.practice.applications;

import java.net.URI;
import java.util.Map;
import javax.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/applications")
public class ApplicationController {

    private final TransportApplicationRepository repository;
    private final SchoolsClient schoolsClient;

    public ApplicationController(TransportApplicationRepository repository, SchoolsClient schoolsClient) {
        this.repository = repository;
        this.schoolsClient = schoolsClient;
    }

    @PostMapping
    public ResponseEntity<?> submit(@Valid @RequestBody ApplicationRequest request) {
        if (!schoolsClient.schoolExists(request.schoolId())) {
            return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY)
                    .body(Map.of("error", "Unknown school: " + request.schoolId()));
        }
        TransportApplication saved = repository.save(new TransportApplication(
                request.parentName(), request.email(), request.childName(), request.schoolId()));
        return ResponseEntity.created(URI.create("/applications/" + saved.getId())).body(saved);
    }

    @GetMapping("/{id}")
    public ResponseEntity<TransportApplication> get(@PathVariable Long id) {
        return repository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
