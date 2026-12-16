@FR-009 @notifications
Feature: In-app notification system
  As a security operator
  I want an in-app notification bell with unread count
  So that I notice critical events while working

  Background:
    Given the backend is running with Mockoon mocks

  Scenario: The notification bell is visible to anonymous users
    Given the user is anonymous
    And the user is on the "Dashboard"
    Then the notification bell MUST be visible

  Scenario: The notification bell is visible to authenticated users
    Given the user is authenticated as "operator"
    And the user is on the "Dashboard"
    Then the notification bell MUST be visible

  Scenario: The notification list opens on demand
    Given the user is authenticated as "operator"
    And the user is on the "Dashboard"
    When the user opens the notification list
    Then the notification list MUST be visible
