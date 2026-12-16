@FR-108 @direct
Feature: Direct Mode reachability and stale-data marking
  As a security operator
  I want unreachable Verifier/Registrar services surfaced with stale-data marking
  So that I never mistake stale fleet data for live data

  Background:
    Given Direct Mode is active

  Scenario: An unreachable Verifier shows the connectivity banner
    Given the Verifier service is unreachable
    And the user is on the "Dashboard"
    Then the Direct Mode connectivity banner MUST be visible
    And the banner MUST mention the unreachable "Keylime Verifier"

  Scenario: Stale fleet data is marked with its last-success timestamp
    Given the user is on the "Agents"
    Then the agent "d432fbb3-d2f1-4a97-9ef7-75bd81c00000" MUST be listed in Direct Mode
    Given the Verifier service is unreachable
    Then the Direct Mode connectivity banner MUST be visible
    And the banner MUST mark the data as stale

  Scenario: An unreachable Registrar shows the connectivity banner
    Given the Registrar service is unreachable
    And the user is on the "Dashboard"
    Then the Direct Mode connectivity banner MUST be visible
    And the banner MUST mention the unreachable "Keylime Registrar"
