package ie.practice.schools;

import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Repository;

@Repository
public class SchoolRepository {

    private static final List<School> SCHOOLS = List.of(
            new School("s-001", "Scoil Bhríde", "Dublin"),
            new School("s-002", "St. Joseph's National School", "Dublin"),
            new School("s-003", "Gaelscoil na Mara", "Galway"),
            new School("s-004", "Holy Family Primary School", "Cork"));

    public List<School> findAll() {
        return SCHOOLS;
    }

    public List<School> findByCounty(String county) {
        return SCHOOLS.stream()
                .filter(school -> school.county().equalsIgnoreCase(county))
                .toList();
    }

    public Optional<School> findById(String id) {
        return SCHOOLS.stream().filter(school -> school.id().equals(id)).findFirst();
    }
}
