@FR-102 @direct
Feature: Direct Mode activation via the environment segmented control
  As a security administrator
  I want to activate Direct Mode from the environment control
  So that the browser can talk straight to Keylime without the backend

  Direct Mode is backend-less (FR-102): the profile runs without the
  webtool backend, so this feature MUST NOT declare backend
  dependencies. The segmented control renders entirely browser-side.

  Background:
    Given Direct Mode is active

  Scenario: Direct is one of the three environment segments
    Given the user is on the "Settings"
    Then the environment segmented control MUST offer "Mock"
    And the environment segmented control MUST offer "Production"
    And the environment segmented control MUST offer "Direct"
