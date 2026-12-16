@FR-033 @policies
Feature: Unified policy list view
  As a security operator
  I want IMA and Measured Boot policies in one list with a kind discriminator
  So that I can manage all attestation policies in one place

  Background:
    Given the user is authenticated as "operator"
    And the backend is running with Mockoon mocks

  Scenario: Policy list displays mock policies
    Given the user is on the "Policies"
    Then the policy list MUST display at least 1 policies

  Scenario: Policy table exposes management columns
    Given the user is on the "Policies"
    Then the policy table MUST have column "Name"
    And the policy table MUST have column "Type"
    And the policy table MUST have column "Checksum"
    And the policy table MUST have column "Last Updated"

  Scenario: IMA policies carry the IMA kind discriminator
    Given the user is on the "Policies"
    Then the policy "production-v1" MUST be listed with kind "IMA"

  Scenario: Policy search narrows the list
    Given the user is on the "Policies"
    When the user searches for policy "production-v1"
    Then the policy "production-v1" MUST be listed with kind "IMA"

  Scenario: Viewers do not get policy management buttons
    Given the user is authenticated as "viewer"
    And the user is on the "Policies"
    Then the "New Policy" button MUST NOT be rendered
    And the "Import" button MUST NOT be rendered

  Scenario: Operators get policy management buttons
    Given the user is on the "Policies"
    Then the "New Policy" button MUST be visible
    And the "Import" button MUST be visible
