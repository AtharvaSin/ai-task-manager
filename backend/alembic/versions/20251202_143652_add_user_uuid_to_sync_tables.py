"""add_user_uuid_to_sync_tables

Add user_uuid foreign key to sync_states and sync_logs tables for
type consistency with other models. This creates a migration path
from string user_id to UUID user_uuid.

Revision ID: add_user_uuid_sync
Revises: 14bc2257d6ee
Create Date: 2025-12-02

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision: str = 'add_user_uuid_sync'
down_revision: Union[str, None] = '14bc2257d6ee'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Add user_uuid column to sync_states
    op.add_column('sync_states', sa.Column('user_uuid', postgresql.UUID(as_uuid=True), nullable=True))
    op.create_index(op.f('ix_sync_states_user_uuid'), 'sync_states', ['user_uuid'], unique=False)
    op.create_foreign_key(
        'fk_sync_states_user_uuid',
        'sync_states', 'users',
        ['user_uuid'], ['id'],
        ondelete='CASCADE'
    )

    # Add composite index for common query pattern
    op.create_index(
        'ix_sync_states_user_entity',
        'sync_states',
        ['user_uuid', 'entity_type'],
        unique=False
    )

    # Add user_uuid column to sync_logs
    op.add_column('sync_logs', sa.Column('user_uuid', postgresql.UUID(as_uuid=True), nullable=True))
    op.create_index(op.f('ix_sync_logs_user_uuid'), 'sync_logs', ['user_uuid'], unique=False)
    op.create_foreign_key(
        'fk_sync_logs_user_uuid',
        'sync_logs', 'users',
        ['user_uuid'], ['id'],
        ondelete='CASCADE'
    )


def downgrade() -> None:
    # Remove from sync_logs
    op.drop_constraint('fk_sync_logs_user_uuid', 'sync_logs', type_='foreignkey')
    op.drop_index(op.f('ix_sync_logs_user_uuid'), table_name='sync_logs')
    op.drop_column('sync_logs', 'user_uuid')

    # Remove from sync_states
    op.drop_index('ix_sync_states_user_entity', table_name='sync_states')
    op.drop_constraint('fk_sync_states_user_uuid', 'sync_states', type_='foreignkey')
    op.drop_index(op.f('ix_sync_states_user_uuid'), table_name='sync_states')
    op.drop_column('sync_states', 'user_uuid')
