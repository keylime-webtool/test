@FR-014 @FR-015 @agents @filtering
Feature: Agent list filtering
  As a security operator
  I want to filter the agent list by state and attestation mode
  So that I can focus on relevant fleet segments

  Background:
    Given the user is authenticated as "operator"
    And the backend is running with Mockoon mocks

  Scenario: State filter narrows the agent list
    Given the user is on the "Agents"
    When the user filters the agent list by state "FAILED"
    Then the agent list MUST display at least 1 agents
    And the agent row for "a1b2c3d4-0000-1111-2222-333344445555" MUST show state "Failed"

  Scenario: Mode filter narrows the agent list
    Given the user is on the "Agents"
    When the user filters the agent list by mode "Push"
    Then the agent list MUST display at least 1 agents

  Scenario: Deep-link state filters are honoured
    Given the user navigates directly to "/agents?state=TIMEOUT"
    Then the agent list MUST display at least 1 agents
    And the agent row for "d1e2f3a4-b5c6-7890-1234-567890abcdef" MUST show state "Timeout"

  Scenario: Resetting filters restores the full list
    Given the user is on the "Agents"
    When the user filters the agent list by state "FAILED"
    And the user resets the agent filters
    Then the agent list MUST display at least 1 agents
