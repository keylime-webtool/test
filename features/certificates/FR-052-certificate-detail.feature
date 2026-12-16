@FR-052 @certificates @detail
Feature: Certificate detail inspection
  As a security operator
  I want to inspect a certificate and export it
  So that I can verify its chain and share it

  Background:
    Given the user is authenticated as "operator"
    And the backend is running with Mockoon mocks

  Scenario: Certificate detail is reachable from the list
    Given the user is on the "Certificates"
    When the user opens the first certificate detail
    Then the certificate detail MUST be displayed
    And the certificate download buttons MUST be visible
