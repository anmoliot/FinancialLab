from alembic import op
import sqlalchemy as sa
revision="002_evidence"
down_revision="001_lab"
def upgrade():
    op.create_table("project_files",sa.Column("id",sa.String(36),primary_key=True),sa.Column("project_id",sa.String(36),sa.ForeignKey("user_projects.id"),nullable=False,index=True),sa.Column("name",sa.String(180),nullable=False),sa.Column("content_type",sa.String(60),nullable=False),sa.Column("payload",sa.LargeBinary(),nullable=False),sa.Column("created_at",sa.DateTime(),nullable=False))
def downgrade():
    op.drop_table("project_files")

