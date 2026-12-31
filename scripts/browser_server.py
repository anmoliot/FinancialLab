import os
from tempfile import TemporaryDirectory
from pathlib import Path

if __name__=="__main__":
    with TemporaryDirectory() as temp:
        os.environ["DATABASE_URL"]="sqlite:///"+(Path(temp)/"browser.db").as_posix()
        from scripts.prepare import prepare
        import uvicorn
        prepare()
        uvicorn.run("backend.main:app",host="127.0.0.1",port=8179)

