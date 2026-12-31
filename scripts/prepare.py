from alembic import command
from alembic.config import Config
from backend.db import ROOT
from backend.seed import seed

def prepare():
    command.upgrade(Config(str(ROOT / "alembic.ini")), "head")
    seed()

if __name__ == "__main__":
    prepare()

