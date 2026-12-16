@FR-103 @FR-106 @direct
Feature: Direct Mode persistence and capability gating
  As a security administrator
  I want Direct Mode to persist browser-side and gate backend-only views
  So that the topology is explicit and backend queries never fire

  Background:
    Given Direct Mode is active

  Scenario: The persistent Direct Mode indicator is displayed
    Given the user is on the "Dashboard"
    Then the Direct Mode indicator MUST be visible

  Scenario: The login route redirects away in Direct Mode
    Given the user is on the login page
    Then the login view MUST redirect away in Direct Mode

  Scenario: Backend-dependent views render the gating placeholder
    Given the user is on the "Policies"
    Then the view MUST be gated in Direct Mode

  Scenario: Alerts are gated in Direct Mode
    Given the user is on the "Alerts"
    Then the view MUST be gated in Direct Mode

  Scenario: Attestation analytics are gated in Direct Mode
    Given the user is on the "Attestations"
    Then the view MUST be gated in Direct Mode

  Scenario: Certificates are gated in Direct Mode
    Given the user is on the "Certificates"
    Then the view MUST be gated in Direct Mode

  Scenario: Performance monitoring is gated in Direct Mode
    Given the user is on the "Performance"
    Then the view MUST be gated in Direct Mode

  Scenario: The audit log is gated in Direct Mode
    Given the user is on the "Audit Log"
    Then the view MUST be gated in Direct Mode
