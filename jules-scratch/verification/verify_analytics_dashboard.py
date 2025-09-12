from playwright.sync_api import Page, expect

def test_analytics_dashboard(page: Page):
    """
    This test verifies that the analytics dashboard page loads and displays the main components.
    """
    # 1. Arrange: Go to the analytics page.
    # This assumes the user is already logged in with the correct role.
    page.goto("http://localhost:3000/analytics")

    # 2. Assert: Check for the presence of the main components.
    # Check for the main heading.
    expect(page.get_by_role("heading", name="Analytics Dashboard")).to_be_visible()

    # Check for the three main stat cards.
    expect(page.get_by_role("heading", name="Total Revenue")).to_be_visible()
    expect(page.get_by_role("heading", name="Total Bookings")).to_be_visible()
    expect(page.get_by_role("heading", name="Avg. Revenue/Booking")).to_be_visible()

    # Check for the revenue trend chart.
    expect(page.get_by_role("heading", name="Revenue Trend")).to_be_visible()

    # Check for the recent bookings table.
    expect(page.get_by_role("heading", name="Recent Bookings")).to_be_visible()

    # 3. Screenshot: Capture the final result for visual verification.
    page.screenshot(path="jules-scratch/verification/analytics-dashboard.png")
