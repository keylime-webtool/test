@FR-018 @FR-020 @FR-021 @agents @detail
Feature: Agent detail deep-dive
  As a security operator
  I want a six-tab deep-dive per agent
  So that I can investigate attestation evidence

  Background:
    Given the user is authenticated as "operator"
    And the backend is running with Mockoon mocks

  Scenario: Agent detail shows identity and status
    Given the user views agent detail for "d432fbb3-d2f1-4a97-9ef7-75bd81c00000"
    Then the agent status MUST be "Get Quote"

  Scenario: Agent detail offers the six backend tabs
    Given the user views agent detail for "d432fbb3-d2f1-4a97-9ef7-75bd81c00000"
    Then the agent detail MUST offer the "TPM Policy" tab
    And the agent detail MUST offer the "IMA Log" tab
    And the agent detail MUST offer the "Boot Log" tab
    And the agent detail MUST offer the "Certificates" tab
    And the agent detail MUST offer the "Timeline" tab
    And the agent detail MUST offer the "Raw Data" tab

  Scenario: Selecting the TPM Policy tab activates it
    Given the user views agent detail for "d432fbb3-d2f1-4a97-9ef7-75bd81c00000"
    When the user selects the "TPM Policy" tab
    Then the "TPM Policy" tab content MUST be visible

  Scenario: Selecting the Raw Data tab activates it
    Given the user views agent detail for "d432fbb3-d2f1-4a97-9ef7-75bd81c00000"
    When the user selects the "Raw Data" tab
    Then the "Raw Data" tab content MUST be visible
