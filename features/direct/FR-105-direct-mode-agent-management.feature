@FR-105 @direct
Feature: Direct Mode agent management operations
  As a security operator
  I want to add, reactivate and delete agents against the Verifier/Registrar
  So that I can manage the fleet without the webtool backend

  Background:
    Given Direct Mode is active

  Scenario: The Add Agent form is available in Direct Mode
    Given the user is on the "Agents"
    When the user opens the Add Agent form in Direct Mode
    Then the "Add Agent to Verifier" button MUST be visible

  Scenario: A new agent appears in the fleet after enrollment
    Given the user is on the "Agents"
    When the user opens the Add Agent form in Direct Mode
    And the user adds agent "11111111-2222-3333-4444-555555555555" in Direct Mode
    Then the agent "11111111-2222-3333-4444-555555555555" MUST be listed in Direct Mode

  Scenario: Reactivating an agent issues the Verifier operation
    Given the user views agent detail for "d432fbb3-d2f1-4a97-9ef7-75bd81c00000"
    When the user reactivates agent "d432fbb3-d2f1-4a97-9ef7-75bd81c00000" on the Verifier in Direct Mode
    Then the Direct Mode action MUST report success

  Scenario: Deleting an agent requires confirmation and removes it
    Given the user is on the "Agents"
    When the user deletes agent "c5d6e7f8-a9b0-4321-8765-abcdef012345" from the Verifier in Direct Mode
    Then the agent "c5d6e7f8-a9b0-4321-8765-abcdef012345" MUST NOT be listed
