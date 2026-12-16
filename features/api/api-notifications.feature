@api @FR-009 @FR-096 @FR-097 @FR-098 @FR-099 @SR-031
Feature: Keylime Notification Ingestion API Validation
  As a test engineer
  I want to validate the revocation notification receiver
  So that Keylime events flow into dashboard alerts (FR-096/FR-097)

  The backend MUST run with NOTIFICATIONS_ALLOW_UNSIGNED=true in the
  test environment (documented in the README); production deployments
  enforce SR-031 RSA signature verification. The envelope structure is
  `{"msg": "<stringified json>", "signature": "<base64>"}` — with
  allow_unsigned an empty signature is accepted and stored with
  signature_valid=false.

  Background:
    Given the backend is running with Mockoon mocks

  Scenario: Malformed webhook payloads are rejected
    When the client sends POST "/api/integrations/notifications/revocation" with JSON body:
      """json
      {"not": "a valid envelope"}
      """
    Then the response status MUST be 400

  Scenario: Valid revocation envelopes are accepted asynchronously
    When the client sends POST "/api/integrations/notifications/revocation" with JSON body:
      """json
      {"msg": "{\"type\": \"revocation\", \"agent_id\": \"a1b2c3d4-0000-1111-2222-333344445555\", \"event_id\": \"qoute_validation.quote_validation\", \"severity_label\": \"critical\"}", "signature": ""}
      """
    Then the response status MUST be 202

  Scenario: Ingested notifications are persisted and listed
    When the client sends POST "/api/integrations/notifications/revocation" with JSON body:
      """json
      {"msg": "{\"type\": \"revocation\", \"agent_id\": \"a1b2c3d4-0000-1111-2222-333344445555\", \"event_id\": \"qoute_validation.quote_validation\", \"severity_label\": \"critical\"}", "signature": ""}
      """
    Then the response status MUST be 202
    When the client sends GET "/api/alerts/notifications"
    Then the response status MUST be 200
    And the response data "items" MUST have at least 1 entry
    And the response data "items[0]" MUST contain "agent_id"
    And the response data "items[0]" MUST contain "severity"
    And the response data "items[0]" MUST contain "received_at"

  Scenario: Keylime severity labels map to dashboard severities
    When the client sends POST "/api/integrations/notifications/revocation" with JSON body:
      """json
      {"msg": "{\"type\": \"comm_error\", \"agent_id\": \"b2c3d4e5-a1b0-8765-4321-fedcba987654\", \"event_id\": \"comm.error\", \"severity_label\": \"error\"}", "signature": ""}
      """
    Then the response status MUST be 202
    When the client sends GET "/api/alerts/notifications?severity=warning"
    Then the response status MUST be 200
    And the response body MUST contain text "b2c3d4e5"

  Scenario: Notifications can be filtered by agent
    When the client sends POST "/api/integrations/notifications/revocation" with JSON body:
      """json
      {"msg": "{\"type\": \"revocation\", \"agent_id\": \"a1b2c3d4-0000-1111-2222-333344445555\", \"event_id\": \"qoute_validation.quote_validation\", \"severity_label\": \"critical\"}", "signature": ""}
      """
    Then the response status MUST be 202
    When the client sends GET "/api/alerts/notifications?agent_id=a1b2c3d4-0000-1111-2222-333344445555"
    Then the response status MUST be 200
    And the response data "items" MUST have at least 1 entry
    And the response data "items[0].agent_id" MUST be "a1b2c3d4-0000-1111-2222-333344445555"

  Scenario: Marking a notification as read requires operator role
    When the client sends POST "/api/integrations/notifications/revocation" with JSON body:
      """json
      {"msg": "{\"type\": \"revocation\", \"agent_id\": \"a1b2c3d4-0000-1111-2222-333344445555\", \"event_id\": \"qoute_validation.quote_validation\", \"severity_label\": \"critical\"}", "signature": ""}
      """
    Then the response status MUST be 202
    When the client sends GET "/api/alerts/notifications"
    And the client stores the response data "items[0].id" as "notificationId"
    When the client sends PUT "/api/alerts/notifications/{notificationId}/read" authenticated as "viewer"
    Then the response status MUST be 403
    When the client sends PUT "/api/alerts/notifications/{notificationId}/read" authenticated as "operator"
    Then the response status MUST be 200

  Scenario: Revocation events surface in the fleet KPIs
    When the client sends POST "/api/integrations/notifications/revocation" with JSON body:
      """json
      {"msg": "{\"type\": \"revocation\", \"agent_id\": \"a1b2c3d4-0000-1111-2222-333344445555\", \"event_id\": \"qoute_validation.quote_validation\", \"severity_label\": \"critical\"}", "signature": ""}
      """
    Then the response status MUST be 202
    When the client sends GET "/api/kpis"
    Then the response data MUST contain "revocation_events_24h"
    And the response data "revocation_events_24h" MUST be at least 1
