from io import BytesIO
import pytest
from openpyxl import load_workbook
from backend.finance import pv,npv,irr,wacc,valuation,sizing
from backend.career import SQL_TASKS
from backend.sql_worker import execute
from backend import db
from sqlalchemy import select

def test_pv_npv_irr_wacc():
    assert pv(121,.1,2)==pytest.approx(100)
    assert npv(.1,[-100,110])==pytest.approx(0)
    assert irr([-100,0,121])==pytest.approx(.1)
    assert wacc(60,40,.12,.06,.25)==pytest.approx(.09)
def test_model(guest):
    a=guest.get("/api/tools/defaults").json()["valuation"]
    a.update(revenue=100,growth=0,margin=20,tax=0,depreciation=0,capex=0,working_capital=0,wacc=10,terminal_growth=0,debt=20,cash=8,shares=4)
    r=guest.post("/api/tools/valuation",json=a).json()
    assert r["metrics"]==pytest.approx(dict(terminal=200,enterprise=200,equity=188,price=47))
    table=r["tables"]["Sensitivity · INR per share"]
    assert table[0]["Growth 0%"]>table[2]["Growth 0%"]
    assert guest.post("/api/tools/valuation",json=dict(a,wacc=0)).status_code==422
def test_market(guest):
    a=guest.get("/api/tools/defaults").json()["research"]
    r=guest.post("/api/tools/research",json=a).json()
    assert r["metrics"]=={"TAM":96000000,"SAM":48000000,"SOM":4800000}
    assert r["tables"]["Penetration scenarios"][2]["SOM"]==7200000
    assert len(guest.get("/api/datasets/competitor_data").json()["rows"])==3
def test_excel(guest):
    data=guest.get("/api/tools/workbook").content
    wb=load_workbook(BytesIO(data))
    for i,row in enumerate(guest.get("/api/ratios").json()[4::5],2):
        for j,k in enumerate(["Gross margin (%)","Current ratio"],2):
            wb["Answers"].cell(i,j,row["ratios"][k])
    buf=BytesIO()
    wb.save(buf)
    assert guest.post("/api/tools/workbook",files={"file":("filled.xlsx",buf.getvalue())}).json()["score"]==100
    assert guest.post("/api/tools/workbook",files={"file":("invalid.xlsx",b"oops")}).status_code==422
def test_sql_equivalence(guest):
    for i,(_,_,q) in enumerate(SQL_TASKS):
        r=guest.post("/api/sql/run",json=dict(query=q+" ",challenge=i,grade=True))
        assert r.status_code==200 and r.json()["correct"]
@pytest.mark.parametrize("query",["select * from users","pragma database_list","delete from transactions","select from"])
def test_sql_errors(guest,query):
    assert guest.post("/api/sql/run",json={"query":query}).status_code==422
def test_sql_budget(guest):
    r=guest.post("/api/sql/run",json={"query":"select count(*) from transactions a, transactions b, transactions c"})
    assert r.status_code==422 and "tim" in r.json()["detail"].lower()
def test_assessment(guest):
    track=guest.get("/api/assessments").json()[0]
    a=guest.post("/api/assessments/"+track["id"]+"/start").json()
    with db.engine.connect() as c:
        answers={ident:{k:str(v) for k,v in c.execute(select(db.exercises.c.expected_answer).where(db.exercises.c.id==ident)).scalar().items()} for ident in a["questions"]}
    path="/api/assessments/"+a["id"]+"/finish"
    assert guest.post(path,json={"answers":answers}).json()["score"]==100
    assert guest.post(path,json={"answers":{}}).json()["score"]==100
    assert guest.get("/api/assessment-history").json()[0]["score"]==100
def test_analytics(guest):
    r=guest.get("/api/tools/analytics?ticker=ABCT").json()
    assert r["Observations"]==520 and r["Maximum drawdown (%)"]<0

