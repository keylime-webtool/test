@FR-083 @agents @raw-data
Feature: Raw Data source selector and copy-to-clipboard
  As a security operator
  I want to copy raw agent data to the clipboard
  So that I can share evidence out of band

  Raw agent data (/api/agents/{id}/raw*) is admin-only (SR-003), so the
  copy button — disabled until raw data loads — requires the admin role.

  Background:
    Given the user is authenticated as "admin"
    And the backend is running with Mockoon mocks

  Scenario: The copy button is available in the Raw Data toolbar
    Given the user views agent detail for "d432fbb3-d2f1-4a97-9ef7-75bd81c00000"
    Then the raw data copy button MUST be available

  Scenario: Copying raw data confirms on screen
    Given the user views agent detail for "d432fbb3-d2f1-4a97-9ef7-75bd81c00000"
    And the raw data copy button MUST be available
    When the user copies the raw data
    Then the copy confirmation MUST be displayed
