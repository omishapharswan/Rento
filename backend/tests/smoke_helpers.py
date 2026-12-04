import uuid

PASSWORD = "SmokeTest123"


def new_email(role):
    return f"smoke.{role}.{uuid.uuid4().hex[:8]}@rento-demo.com"


def expect(response, *codes):
    assert response.status_code in codes, (
        f"{response.request.method} {response.request.url.path} -> "
        f"{response.status_code}: {response.text[:500]}"
    )
    return response


def expect_refused(response):
    assert 400 <= response.status_code < 500 and response.status_code != 422, (
        f"{response.request.url.path} -> {response.status_code}: {response.text[:500]}"
    )


def register_and_login(client, role):
    email = new_email(role)
    expect(client.post("/auth/register", json={
        "full_name": f"Smoke {role}", "email": email,
        "password": PASSWORD, "role": role}), 200, 201)
    token = expect(client.post("/auth/login", data={
        "username": email, "password": PASSWORD}), 200).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}
