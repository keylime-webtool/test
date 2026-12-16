@FR-102 @direct
Feature: Direct Mode activation via the environment segmented control
  As a security administrator
  I want to activate Direct Mode from the environment control
  So that the browser can talk straight to Keylime without the backend

  Background:
    Given the user is authenticated as "operator"
    And the backend is running with Mockoon mocks

  Scenario: Direct is one of the three environment segments
    Given the user is on the "Settings"
    Then the environment segmented control MUST offer "Mock"
    And the environment segmented control MUST offer "Production"
    And the environment segmented control MUST offer "Direct"
