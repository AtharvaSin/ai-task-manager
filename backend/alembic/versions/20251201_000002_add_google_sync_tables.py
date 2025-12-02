"""add_google_sync_tables

Revision ID: add_google_sync_001
Revises: add_ai_models_001
Create Date: 2025-12-01

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'add_google_sync_001'
down_revision: Union[str, None] = 'add_ai_models_001'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Create enums for sync tables
    syncentitytype_enum = sa.Enum('meeting', 'task', name='syncentitytype')
    syncdirection_enum = sa.Enum('local_to_google', 'google_to_local', 'bidirectional', name='syncdirection')
    syncstatus_enum = sa.Enum('synced', 'pending', 'conflict', 'error', name='syncstatus')
    conflictresolution_enum = sa.Enum('newest_wins', 'local_wins', 'google_wins', 'manual', name='conflictresolution')

    # Create google_credentials table
    op.create_table('google_credentials',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.String(length=255), nullable=False),
        sa.Column('access_token', sa.Text(), nullable=False),
        sa.Column('refresh_token', sa.Text(), nullable=True),
        sa.Column('token_uri', sa.String(length=255), nullable=False, server_default='https://oauth2.googleapis.com/token'),
        sa.Column('token_expiry', sa.DateTime(timezone=True), nullable=True),
        sa.Column('scopes', sa.Text(), nullable=False),
        sa.Column('google_email', sa.String(length=255), nullable=True),
        sa.Column('google_user_id', sa.String(length=255), nullable=True),
        sa.Column('sync_calendar_enabled', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('sync_tasks_enabled', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('selected_calendar_id', sa.String(length=255), nullable=True, server_default='primary'),
        sa.Column('selected_tasklist_id', sa.String(length=255), nullable=True, server_default='@default'),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('last_token_refresh', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('user_id')
    )
    op.create_index(op.f('ix_google_credentials_id'), 'google_credentials', ['id'], unique=False)
    op.create_index(op.f('ix_google_credentials_user_id'), 'google_credentials', ['user_id'], unique=True)

    # Create sync_states table
    op.create_table('sync_states',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.String(length=255), nullable=False),
        sa.Column('entity_type', syncentitytype_enum, nullable=False),
        sa.Column('local_id', sa.Integer(), nullable=False),
        sa.Column('google_id', sa.String(length=255), nullable=False),
        sa.Column('google_etag', sa.String(length=255), nullable=True),
        sa.Column('google_updated', sa.DateTime(timezone=True), nullable=True),
        sa.Column('local_updated', sa.DateTime(timezone=True), nullable=True),
        sa.Column('sync_status', syncstatus_enum, nullable=False, server_default='synced'),
        sa.Column('sync_direction', syncdirection_enum, nullable=False, server_default='bidirectional'),
        sa.Column('last_synced', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('conflict_data', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_sync_states_id'), 'sync_states', ['id'], unique=False)
    op.create_index(op.f('ix_sync_states_user_id'), 'sync_states', ['user_id'], unique=False)
    op.create_index(op.f('ix_sync_states_local_id'), 'sync_states', ['local_id'], unique=False)
    op.create_index(op.f('ix_sync_states_google_id'), 'sync_states', ['google_id'], unique=False)

    # Create sync_logs table
    op.create_table('sync_logs',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.String(length=255), nullable=False),
        sa.Column('sync_type', syncentitytype_enum, nullable=False),
        sa.Column('direction', syncdirection_enum, nullable=False),
        sa.Column('started_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('completed_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('items_created_local', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('items_created_google', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('items_updated_local', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('items_updated_google', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('items_deleted_local', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('items_deleted_google', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('conflicts_detected', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('conflicts_resolved', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('errors_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('success', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('error_message', sa.Text(), nullable=True),
        sa.Column('details', sa.JSON(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_sync_logs_id'), 'sync_logs', ['id'], unique=False)
    op.create_index(op.f('ix_sync_logs_user_id'), 'sync_logs', ['user_id'], unique=False)


def downgrade() -> None:
    # Drop tables
    op.drop_index(op.f('ix_sync_logs_user_id'), table_name='sync_logs')
    op.drop_index(op.f('ix_sync_logs_id'), table_name='sync_logs')
    op.drop_table('sync_logs')

    op.drop_index(op.f('ix_sync_states_google_id'), table_name='sync_states')
    op.drop_index(op.f('ix_sync_states_local_id'), table_name='sync_states')
    op.drop_index(op.f('ix_sync_states_user_id'), table_name='sync_states')
    op.drop_index(op.f('ix_sync_states_id'), table_name='sync_states')
    op.drop_table('sync_states')

    op.drop_index(op.f('ix_google_credentials_user_id'), table_name='google_credentials')
    op.drop_index(op.f('ix_google_credentials_id'), table_name='google_credentials')
    op.drop_table('google_credentials')

    # Drop enums
    sa.Enum(name='conflictresolution').drop(op.get_bind(), checkfirst=True)
    sa.Enum(name='syncstatus').drop(op.get_bind(), checkfirst=True)
    sa.Enum(name='syncdirection').drop(op.get_bind(), checkfirst=True)
    sa.Enum(name='syncentitytype').drop(op.get_bind(), checkfirst=True)
