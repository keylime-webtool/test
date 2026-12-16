@api @NFR-021 @FR-090 @FR-100
Feature: WebSocket Events API Validation
  As a test engineer
  I want to validate the WebSocket events channel
  So that real-time delivery contracts are verified

  Background:
    Given the backend is running with Mockoon mocks

  Scenario: Authenticated clients can connect
    Given a WebSocket connection is established
    Then the WebSocket connection MUST be open

  Scenario: Unauthenticated upgrades are rejected
    Given an unauthenticated WebSocket connection is attempted
    Then the unauthenticated WebSocket connection MUST be rejected

  Scenario: Clients can subscribe to the notifications channel
    Given a WebSocket connection is established to the "notifications" channel
    When the client subscribes to the "alerts" channel
    Then the WebSocket connection MUST be open

  Scenario: Unknown channels are answered with an error reply
    Given a WebSocket connection is established
    When the client subscribes to an unknown channel
    Then the WebSocket MUST receive an error reply within 5 seconds

  Scenario: Ingested notifications are delivered on the notifications channel
    Given a WebSocket connection is established to the "notifications" channel
    When a revocation notification is ingested
    Then the WebSocket MUST receive a "notification.created" event within 15 seconds
