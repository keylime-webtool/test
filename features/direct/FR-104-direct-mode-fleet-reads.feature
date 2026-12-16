@FR-104 @direct
Feature: Direct Mode fleet and agent reads
  As a security operator
  I want the fleet and agent detail read straight from the Verifier/Registrar
  So that I monitor Keylime without the webtool backend

  Background:
    Given Direct Mode is active

  Scenario: The agent list renders the Verifier fleet
    Given the user is on the "Agents"
    Then the Direct Mode fleet MUST contain at least 5 agents
    And the agent "d432fbb3-d2f1-4a97-9ef7-75bd81c00000" MUST be listed in Direct Mode

  Scenario: Agent detail reads Verifier quote data
    Given the user views agent detail for "d432fbb3-d2f1-4a97-9ef7-75bd81c00000"
    Then the agent detail MUST show the Registrar Identity tab in Direct Mode

  Scenario: Failed agents expose the failure event context
    Given the user views agent detail for "a1b2c3d4-0000-1111-2222-333344445555"
    Then the agent detail MUST show the last failure event context
