from alembic import context
from backend.db import engine, meta

with engine.connect() as conn:
    context.configure(connection=conn,target_metadata=meta,render_as_batch=engine.dialect.name=="sqlite")
    with context.begin_transaction():
        context.run_migrations()
