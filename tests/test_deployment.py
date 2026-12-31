"""Opt-in deployment acceptance. Run with FINLAB_COMPOSE_TEST=1 on a Docker host."""
import os
import secrets
import subprocess
import time
from urllib.request import urlopen
import pytest

@pytest.mark.skipif(os.getenv("FINLAB_COMPOSE_TEST")!="1",reason="Requires Docker Compose and available local port 8000")
def test_compose_postgres():
    project="finlab-test-"+secrets.token_hex(4)
    args=["docker","compose","-p",project]
    env=dict(os.environ,POSTGRES_PASSWORD=secrets.token_urlsafe(30),APP_ENV="development")
    try:
        subprocess.run(args+["up","--build","--wait","--wait-timeout","180"],check=True,env=env,timeout=900)
        with urlopen("http://127.0.0.1:8000/api/health",timeout=3) as response:
            assert response.status==200
        revision=subprocess.check_output(args+["exec","-T","db","psql","-U","finlab","-d","finlab","-Atc","select version_num from alembic_version"],env=env,text=True)
        assert revision.strip()=="002_evidence"
    finally:
        subprocess.run(args+["down","-v"],env=env,check=True)

