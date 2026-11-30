package ie.practice.applications;

import javax.validation.constraints.Email;
import javax.validation.constraints.NotBlank;

public record ApplicationRequest(
        @NotBlank String parentName,
        @NotBlank @Email String email,
        @NotBlank String childName,
        @NotBlank String schoolId) {
}
