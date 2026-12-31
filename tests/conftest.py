import os
import tempfile
from pathlib import Path
import pytest

workspace=tempfile.TemporaryDirectory()
os.environ["DATABASE_URL"]="sqlite:///"+(Path(workspace.name)/"test.db").as_posix()
os.environ["APP_ENV"]="test"
from scripts.prepare import prepare
from backend.main import app
from fastapi.testclient import TestClient

@pytest.fixture(scope="session",autouse=True)
def initialize():
    prepare()
    yield
    from backend.db import engine
    engine.dispose()
@pytest.fixture
def client():
    with TestClient(app) as client:
        yield client
@pytest.fixture
def guest(client):
    assert client.post("/api/auth/guest").status_code==200
    return client


