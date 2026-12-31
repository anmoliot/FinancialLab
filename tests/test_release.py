import httpx
from fastapi.testclient import TestClient
from backend.main import app
from backend import feedback
def test_file_ownership(guest):
    p=guest.post("/api/projects",json={"title":"BI dashboard","category":"Financial dashboard"}).json()
    url="/api/projects/"+p["id"]+"/files"
    f=guest.post(url,files={"file":("export.csv",b"Year,Revenue\n2024,200\n")}).json()
    assert guest.get(url).json()[0]["name"]=="export.csv"
    assert guest.get(url+"/"+f["id"]).content.startswith(b"Year")
    assert guest.post(url,files={"file":("fake.png",b"not an image")}).status_code==422
    with TestClient(app) as c:
        c.post("/api/auth/guest")
        assert c.get(url+"/"+f["id"]).status_code==404
def test_optional_feedback(guest,monkeypatch):
    monkeypatch.delenv("AI_API_KEY",raising=False)
    p=guest.post("/api/projects",json={"title":"Research thesis","category":"Equity research","sections":{"Thesis":"Review recurring cash."}}).json()
    path="/api/feedback/"+p["id"]
    assert guest.post(path).status_code==503
    for k in ["AI_API_KEY","AI_MODEL","AI_BASE_URL"]:
        monkeypatch.setenv(k,"test")
    def failure(*args):
        raise httpx.ReadTimeout("provider unavailable")
    monkeypatch.setattr(feedback.CompatibleAPI,"evaluate",failure)
    assert guest.post(path).status_code==503
    assert guest.get("/api/projects/"+p["id"]).json()["data"]["sections"]["Thesis"]=="Review recurring cash."
def test_migration_and_health(guest):
    from backend.db import engine
    from sqlalchemy import text
    with engine.connect() as conn:
        assert conn.scalar(text("select version_num from alembic_version"))=="002_evidence"
    assert guest.get("/api/health").json()=={"status":"ok"}

