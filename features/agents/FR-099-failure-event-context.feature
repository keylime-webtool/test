@FR-099 @agents @notifications
Feature: Agent detail last failure event context
  As a security operator
  I want severity_level and last_event_id surfaced on failed agents
  So that I can trace the failing Keylime event

  Background:
    Given the user is authenticated as "operator"
    And the backend is running with Mockoon mocks

  Scenario: Failed agents expose the failure event section
    Given the user views agent detail for "a1b2c3d4-0000-1111-2222-333344445555"
    Then the agent detail MUST show the failure event section

  Scenario: Agent detail surfaces recent notifications
    Given the user views agent detail for "a1b2c3d4-0000-1111-2222-333344445555"
    Then the agent detail MUST show the recent notifications section
