@FR-013 @agents @pagination
Feature: Agent list pagination
  As a security operator
  I want paginated agent lists
  So that large fleets remain navigable

  Pagination (page, page_size, total_items, total_pages) is a backend
  contract validated in features/api/api-agents.feature. The UI renders
  the Previous/Next controls only when the fleet spans multiple pages.

  Background:
    Given the user is authenticated as "operator"
    And the backend is running with Mockoon mocks

  Scenario: A single-page fleet omits the pagination controls
    Given the user is on the "Agents"
    Then the agent list MUST display at least 1 agents
    And the pagination controls MUST NOT be rendered
