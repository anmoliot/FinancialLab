"""Rebuild the bundled fictional datasets without network access."""
import csv
import json
import math
import random
from datetime import date, timedelta
from pathlib import Path

DATA = Path(__file__).resolve().parents[1] / "data"
TRADES = [
    ("Founders subscribe for shares in cash","Cash","Share capital",200000,"Financing"),
    ("Draw a term loan","Cash","Bank loan",80000,"Financing"),
    ("Buy equipment for cash","Equipment","Cash",60000,"Investing"),
    ("Buy inventory on supplier credit","Inventory","Payables",35000,"Operating"),
    ("Invoice a client for services","Receivables","Service revenue",45000,"Operating"),
    ("Receive cash for services","Cash","Service revenue",25000,"Operating"),
    ("Pay office rent","Rent expense","Cash",8000,"Operating"),
    ("Collect an invoice","Cash","Receivables",30000,"Operating"),
    ("Pay a supplier","Payables","Cash",20000,"Operating"),
    ("Issue inventory to fulfil a contract","Cost of sales","Inventory",14000,"Operating"),
    ("Pay salaries","Salary expense","Cash",12000,"Operating"),
    ("Recognise depreciation","Depreciation expense","Accumulated depreciation",3000,"Operating"),
    ("Repay loan principal","Bank loan","Cash",10000,"Financing"),
    ("Invoice a second client","Receivables","Service revenue",18000,"Operating"),
    ("Collect part of the second invoice","Cash","Receivables",10000,"Operating")]
CATALOG = {}
def write(name, title, fields, rows, units, modules, assumptions, meanings=None):
    rows = list(rows)
    with (DATA / (name+".csv")).open("w",newline="",encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(fields.split())
        writer.writerows(rows)
    CATALOG[name] = dict(title=title,rows=len(rows),units=units,modules=modules,synthetic=True,
                         nulls="No missing values.",assumptions=assumptions,
                         columns={k:(meanings or {}).get(k,k.replace("_"," ").capitalize()) for k in fields.split()})

def generate():
    DATA.mkdir(exist_ok=True)
    rng = random.Random(157)
    firms = ["ABC Technologies","Meridian Retail","Kaveri Systems"]
    fin = []
    for i,name in enumerate(firms):
        for y in range(5):
            rev = round((180+65*i)*(1.12+i*.025)**y,2)
            cogs,opex,dep = [round(rev*k,2) for k in (.48+i*.045,.22-i*.012,.04)]
            interest = round(rev*.025,2)
            tax = round((rev-cogs-opex-dep-interest)*.25,2)
            income = round(rev-cogs-opex-dep-interest-tax,2)
            assets = round(rev*1.45,2)
            liabilities = round(assets*.4,2)
            fin.append([i+1,name,2020+y,rev,cogs,opex,dep,interest,tax,income,assets,liabilities,round(assets-liabilities,2),
                        *[round(rev*k,2) for k in (.55,.26,.15,.18,.12,.12,.06,.38,2.9,.51,.21-i*.035)]])
    write("company_financials","Company financial statements","company_id company_name financial_year revenue cost_of_goods_sold operating_expenses depreciation interest_expense tax_expense net_income total_assets total_liabilities total_equity current_assets current_liabilities inventory receivables payables cash capital_expenditure debt market_cap purchases operating_cash_flow",fin,"INR crore",["statements","fundamental","excel","power-bi","cases"],"Three fictional companies, FY2020–2024. Turnover and return ratios use closing balances.")
    stocks = []
    for i,ticker in enumerate(["ABCT","MRET","KAVS"]):
        price = 80+60*i
        dt = date(2023,1,2)
        for _ in range(520):
            while dt.weekday()>4:
                dt += timedelta(days=1)
            op = price
            price = round(op*math.exp(rng.gauss(.0004,.012)),2)
            stocks.append([dt,ticker,op,round(max(op,price)*1.005,2),round(min(op,price)*.995,2),price,rng.randint(5000,150000),price])
            dt+=timedelta(days=1)
    write("stock_prices","Daily equity prices","date ticker open high low close volume adjusted_close",stocks,"INR per share; volume in shares",["markets","python","economics"],"520 weekdays per stock. Seeded log returns and no corporate actions.")
    write("transactions","Customer transactions","transaction_id customer_id transaction_date transaction_type category amount payment_method region status",
          ((f"T{i:05}",f"C{rng.randint(1,800):04}",date(2023,1,1)+timedelta(days=rng.randint(0,729)),"Sale" if i%15 else "Refund",rng.choice(["Software","Services","Hardware"]),round(rng.uniform(150,12000),2),rng.choice(["UPI","Card","Bank transfer"]),rng.choice(["North","South","East","West"]),"Settled" if i%19 else "Pending") for i in range(1,10001)),"INR per transaction",["sql","excel"],"Amounts are unsigned. Subtract settled refunds for net receipts.")
    bank = []
    for i in range(1,1001):
        income = round(rng.lognormvariate(10.75,.5))
        loan = rng.choice([0,2,6,12])*income
        bank.append([i,rng.choice(["Savings","Current"]),round(income*rng.uniform(.5,5)),min(850,max(350,round(rng.gauss(685,60)))),income,loan,round(rng.uniform(8,15),2) if loan else 0,round(loan*rng.random()),rng.choice(["Pune","Bengaluru","Delhi"]),rng.choice(["Retail","SME"])])
    write("bank_customers","Bank customer balances","customer_id account_type balance credit_score monthly_income loan_amount interest_rate outstanding_balance branch customer_segment",bank,"INR; interest rate in annual %",["sql","economics"],"Lognormal incomes, bounded credit scores, no outstanding balance above original principal.")
    write("market_research","Consumer spending survey","respondent_id age_group location income_group product_category purchase_frequency monthly_spend preferred_brand satisfaction_score acquisition_channel",
          ((i,rng.choice(["18–24","25–34","35–49","50+"]),rng.choice(["Delhi","Pune","Mumbai","Chennai"]),rng.choice(["Low","Middle","High"]),"Payments",rng.randint(1,20),rng.randint(250,6500),rng.choice(["Aster","Orbit","Mint"]),rng.randint(1,5),rng.choice(["Referral","Search","Partner"])) for i in range(1,2001)),"INR per month; frequency per month; satisfaction 1–5",["research","interviews"],"Unweighted fictional urban survey. It cannot establish national demand.")
    write("competitor_data","Fintech competitor panel","company_name industry revenue market_share pricing customer_count growth_rate geographic_presence product_category",
          [["Aster","Fintech",120,40,149,670000,12,"Nationwide","Payments"],["Orbit","Fintech",105,35,129,630000,18,"Tier 1 cities","Payments"],["Mint","Fintech",75,25,99,510000,22,"Tier 2 cities","Payments"]],"Revenue in INR crore; monthly price in INR; shares and growth in %",["research","fundamental"],"Shares reflect the three-company panel only.")
    write("dcf_company","ABC valuation history","financial_year revenue ebit depreciation capital_expenditure working_capital tax_rate debt cash shares_outstanding",[[r[2],r[3],round(r[3]-sum(r[4:7]),2),r[6],r[19],round(r[3]*.14,2),25,r[20],r[18],10] for r in fin[:5]],"INR crore; shares in crore; tax in %",["valuation"],"Historical statements. Editable forecast assumptions are stored separately.")
    (DATA/"forecast_assumptions.json").write_text(json.dumps(dict(revenue=fin[4][3],growth=8,margin=24,tax=25,depreciation=10,capex=16,working_capital=4,wacc=11,terminal_growth=4,debt=fin[4][20],cash=fin[4][18],shares=10),indent=2))
    entries = []
    for i,(description,dr,cr,amount,group) in enumerate(TRADES,1):
        for account,debit,credit in [(dr,amount,0),(cr,0,amount)]:
            entries.append([i,date(2024,4,i),description,account,debit,credit,f"ABC-{i:03}",group])
    write("accounting_transactions","ABC transaction ledger","transaction_id date description account debit credit reference classification",entries,"INR",["accounting"],"15 balanced journal entries in April. Opening balances are zero. No income tax in this case.")
    (DATA/"dictionary.json").write_text(json.dumps(CATALOG,indent=2,ensure_ascii=False),encoding="utf-8")

if __name__=="__main__":
    generate()

