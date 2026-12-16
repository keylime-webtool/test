@api @FR-050 @FR-051 @FR-052
Feature: Certificate API Endpoint Validation
  As a test engineer
  I want to validate the certificate API responses
  So that unified certificate view contracts are verified

  Background:
    Given the backend is running with Mockoon mocks

  Scenario: Certificate list returns paginated results
    When the client sends GET "/api/certificates"
    Then the response status MUST be 200
    And the response MUST match the standard envelope
    And the response data MUST match the standard pagination envelope
    And the response data "items" MUST have at least 1 entry

  Scenario: Certificate entries carry X.509 fields
    When the client sends GET "/api/certificates"
    Then the response data "items[0]" MUST contain "type"
    And the response data "items[0]" MUST contain "subject_dn"
    And the response data "items[0]" MUST contain "issuer_dn"
    And the response data "items[0]" MUST contain "not_after"
    And the response data "items[0]" MUST contain "status"
    And the response data "items[0]" MUST contain "expiry_category"

  Scenario: Certificate type filter narrows results
    When the client sends GET "/api/certificates?type=ek"
    Then the response status MUST be 200
    And the response data "items[0].type" MUST be "ek"

  Scenario: Expiry summary returns tiered counters
    When the client sends GET "/api/certificates/expiry-summary"
    Then the response status MUST be 200
    And the response data MUST contain "expired"
    And the response data MUST contain "expiring_30d"
    And the response data MUST contain "expiring_90d"
    And the response data MUST contain "valid"
    And the response data MUST contain "total"

  Scenario: Certificate detail is retrievable by UUID
    When the client sends GET "/api/certificates"
    And the client stores the response data "items[0].id" as "certId"
    When the client sends GET "/api/certificates/{certId}"
    Then the response status MUST be 200
    And the response data MUST contain "subject_dn"
    And the response data MUST contain "serial_number"

  Scenario: PEM download requires admin role
    When the client sends GET "/api/certificates"
    And the client stores the response data "items[0].id" as "certId"
    When the client sends GET "/api/certificates/{certId}/download/pem" authenticated as "viewer"
    Then the response status MUST be 403

  Scenario: Admin can download PEM and DER
    When the client sends GET "/api/certificates"
    And the client stores the response data "items[0].id" as "certId"
    When the client sends GET "/api/certificates/{certId}/download/pem" authenticated as "admin"
    Then the response status MUST be 200
    And the response body MUST not be empty
    When the client sends GET "/api/certificates/{certId}/download/der" authenticated as "admin"
    Then the response status MUST be 200
    And the response body MUST not be empty
