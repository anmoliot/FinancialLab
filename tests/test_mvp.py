from uuid import uuid4
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select
from backend import db
from backend.main import app
from backend.finance import ledger, depreciation, ratios, growth, numeric
from backend.library import dictionary,rows
from backend.seed import uid

def test_account_lifecycle(client):
    email="student@example.org"
    password="Aa1!"+uuid4().hex
    original=client.post("/api/auth/guest").json()["id"]
    r=client.post("/api/auth/register",json={"email":email,"name":"Analyst","password":password})
    assert r.status_code==200 and r.json()["id"]==original
    assert client.get("/api/auth/me").json()["email"]==email
    client.post("/api/auth/logout")
    assert client.get("/api/progress").status_code==401
    assert client.post("/api/auth/login",json={"email":email,"password":uuid4().hex}).status_code==401
    assert client.post("/api/auth/login",json={"email":email,"password":password}).json()["id"]==original

def test_navigation_and_catalog(guest):
    c=guest.get("/api/catalog").json()
    assert len(c["modules"])==13
    assert "expected_answer" not in str(c)
    assert guest.get("/api/progress").json()["completed"]==0

def test_private_portfolio(guest):
    p=guest.post("/api/projects",json={"title":"ABC research","category":"Research","sections":{"Thesis":"Evidence from FY2024"}}).json()
    assert guest.get("/api/projects/"+p["id"]+"/pdf").content.startswith(b"%PDF")
    with TestClient(app) as other:
        other.post("/api/auth/guest")
        assert other.get("/api/projects").json()==[]
        for suffix in ["","/pdf"]:
            assert other.get("/api/projects/"+p["id"]+suffix).status_code==404
        assert other.put("/api/projects/"+p["id"],json={"title":"Foreign","category":"Research"}).status_code==404

def test_journal_grading_and_progress(guest):
    ident=uid("ex/accounting/Record the opening investment")
    a=dict(activity="Financing",debit="Cash",credit="Share capital",dr="₹2,00,000",cr="200000")
    data=dict(answer=a,seconds=90,request_key=str(uuid4()))
    res=guest.post(f"/api/exercises/{ident}/attempt",json=data).json()
    assert res["score"]==100
    assert guest.post(f"/api/exercises/{ident}/attempt",json=data).json()["id"]==res["id"]
    a["debit"]="Payables"
    data["request_key"]=str(uuid4())
    wrong=guest.post(f"/api/exercises/{ident}/attempt",json=data).json()
    assert wrong["score"]==80 and wrong["explanation"]
    p=guest.get("/api/progress").json()
    assert (p["attempts"],p["completed"],p["seconds"],p["accuracy"])==(2,1,180,90)
    assert p["topics"][0]["score"]>35
    with TestClient(app) as other:
        other.post("/api/auth/guest")
        assert other.get("/api/progress").json()["attempts"]==0

def test_statements():
    s=ledger(rows("accounting_transactions"))
    for i in range(0,30,2):
        a,b=rows("accounting_transactions")[i:i+2]
        assert float(a["debit"])==float(b["credit"])
    assert s["debits"]==s["credits"] and s["profit"]==51000
    assert s["assets"]==s["liabilities"]+s["equity"]
    assert s["cash"]==sum(s["flows"].values())==235000
    assert depreciation(60000,6000,6)==9000

@pytest.mark.parametrize("label,expected",[("Gross margin (%)",52),("Net margin (%)",17.625),("Current ratio",.55/.26),("ROE (%)",31.73/156.6*100),("Debt-to-equity",68.4/156.6)])
def test_ratio(label,expected):
    r=rows("company_financials")[0]
    assert ratios(r)[label]==pytest.approx(expected,abs=.01)
def test_zero_and_growth():
    row=dict(rows("company_financials")[0],current_liabilities=0,revenue=0)
    assert ratios(row)["Current ratio"] is None and ratios(row)["Gross margin (%)"] is None
    assert growth(110,100)==10 and growth(90,0) is None

@pytest.mark.parametrize("value,unit,expected",[("₹1,20,000","INR",120000),("(125.50)","INR",-125.5),("4%","%",4),("4%","decimal",.04)])
def test_units(value,unit,expected):
    assert numeric(value,unit)==expected

def test_tolerance_and_hints(guest):
    ident=uid("ex/accounting/Allocate equipment cost")
    c=guest.get("/api/catalog").json()
    ex=next(e for e in c["exercises"] if e["id"]==ident)
    assert "9,000" not in ex["question_data"]["hint"]
    for n,score in [(9000.011,100),(9000.02,0)]:
        assert guest.post(f"/api/exercises/{ident}/attempt",json={"answer":{"expense":str(n)},"request_key":str(uuid4())}).json()["score"]==score

def test_data_integrity():
    for name,meta in dictionary().items():
        data=rows(name)
        assert len(data)==meta["rows"] and set(data[0])==set(meta["columns"])
        assert all(all(v!="" for v in row.values()) for row in data)
    assert len(rows("transactions"))>=10000 and len(rows("market_research"))>=2000
    for r in rows("company_financials"):
        assert float(r["total_assets"])==pytest.approx(float(r["total_liabilities"])+float(r["total_equity"]))
    for r in rows("stock_prices"):
        assert float(r["low"])<=min(float(r["open"]),float(r["close"]))<=max(float(r["open"]),float(r["close"]))<=float(r["high"])

def test_origin(client):
    assert client.post("/api/auth/guest",headers={"origin":"https://unrelated.invalid"}).status_code==403


