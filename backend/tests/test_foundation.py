from fastapi.testclient import TestClient

from app.main import app


def test_health_check_reports_database_readiness():
    with TestClient(app) as client:
        response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok", "database": "ok"}
    assert response.headers.get("x-request-id")


def test_validation_errors_do_not_echo_submitted_values():
    with TestClient(app) as client:
        response = client.post("/api/auth/token", json={"unexpected": "sensitive-value"})

    assert response.status_code == 422
    assert response.json()["detail"] == "Request validation failed"
    assert "sensitive-value" not in response.text
    assert response.json()["request_id"]


def test_cors_allows_deployed_frontend_origin_with_credentials():
    with TestClient(app) as client:
        response = client.options(
            "/api/auth/session",
            headers={
                "Origin": "https://luus-frontend.vercel.app",
                "Access-Control-Request-Method": "POST",
            },
        )

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == "https://luus-frontend.vercel.app"
    assert response.headers["access-control-allow-credentials"] == "true"
