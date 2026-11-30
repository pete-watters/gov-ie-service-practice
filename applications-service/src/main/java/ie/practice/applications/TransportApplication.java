package ie.practice.applications;

import java.time.Instant;
import javax.persistence.Entity;
import javax.persistence.EnumType;
import javax.persistence.Enumerated;
import javax.persistence.GeneratedValue;
import javax.persistence.Id;

@Entity
public class TransportApplication {

    @Id
    @GeneratedValue
    private Long id;

    private String parentName;
    private String email;
    private String childName;
    private String schoolId;

    @Enumerated(EnumType.STRING)
    private ApplicationStatus status;

    private Instant submittedAt;

    protected TransportApplication() {
    }

    public TransportApplication(String parentName, String email, String childName, String schoolId) {
        this.parentName = parentName;
        this.email = email;
        this.childName = childName;
        this.schoolId = schoolId;
        this.status = ApplicationStatus.SUBMITTED;
        this.submittedAt = Instant.now();
    }

    public Long getId() { return id; }
    public String getParentName() { return parentName; }
    public String getEmail() { return email; }
    public String getChildName() { return childName; }
    public String getSchoolId() { return schoolId; }
    public ApplicationStatus getStatus() { return status; }
    public Instant getSubmittedAt() { return submittedAt; }
}
