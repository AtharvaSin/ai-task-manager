"""add_manual_mood_to_journals

Revision ID: add_manual_mood_001
Revises: add_google_sync_001
Create Date: 2025-12-01

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'add_manual_mood_001'
down_revision: Union[str, None] = 'add_google_sync_001'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Add manual mood columns to journals table
    op.add_column('journals',
        sa.Column('manual_mood_emoji', sa.String(10), nullable=True))
    op.add_column('journals',
        sa.Column('manual_mood_score', sa.Float(), nullable=True))

    # Create index on manual_mood_score for efficient trend queries
    op.create_index('ix_journals_manual_mood_score', 'journals', ['manual_mood_score'])


def downgrade() -> None:
    op.drop_index('ix_journals_manual_mood_score', table_name='journals')
    op.drop_column('journals', 'manual_mood_score')
    op.drop_column('journals', 'manual_mood_emoji')
